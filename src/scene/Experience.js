import * as THREE from "three";
import { gsap, isTouch, reducedMotion, lenis } from "../lib/motion.js";
import { shapes } from "./shapes.js";
import { vertexShader, fragmentShader } from "./shaders.js";

const COLOR = new THREE.Color("#d9d4c8");
const ACCENT = new THREE.Color("#e4ff3a");

// per-scene framing: group position, tilt and scale
const framing = {
  home: { x: 0, y: 0, z: 0, rx: 0.15, s: 1 },
  work: { x: 0, y: -0.2, z: 0, rx: 0.55, s: 1 },
  project: { x: 1.8, y: 0, z: -1, rx: 0.1, s: 1 },
  about: { x: 1.4, y: 0, z: -0.5, rx: 0.3, s: 0.9 },
  contact: { x: 0, y: 0, z: 0, rx: 0, s: 1 },
  lost: { x: 0, y: 0, z: 0, rx: 0, s: 1 },
};

export class Experience {
  constructor(canvas) {
    this.count = isTouch ? 9000 : 18000;
    this.scene = "home";
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 0, 9);
    this.world = new THREE.Scene();
    this.group = new THREE.Group();
    this.world.add(this.group);

    this.buildPoints();
    this.pointer = new THREE.Vector2(10, 10);
    this.parallax = new THREE.Vector2();
    this.spin = { x: 0, y: 0, vx: 0, vy: 0, dragging: false };
    this.raycaster = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.mouseWorld = new THREE.Vector3(99, 99, 99);

    this.bind();
    this.resize();
    gsap.ticker.add(this.tick);
  }

  buildPoints() {
    const n = this.count;
    const geo = new THREE.BufferGeometry();
    const start = shapes.home(n);
    const rand = new Float32Array(n * 4);
    for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
    geo.setAttribute("position", new THREE.BufferAttribute(start.slice(), 3));
    geo.setAttribute("aFrom", new THREE.BufferAttribute(start.slice(), 3));
    geo.setAttribute("aTo", new THREE.BufferAttribute(start, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);

    this.uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 1 },
      uReveal: { value: 0 },
      uSize: { value: isTouch ? 34 : 28 },
      uPixelRatio: { value: this.renderer.getPixelRatio() },
      uMouse: { value: new THREE.Vector3(99, 99, 99) },
      uMouseStrength: { value: isTouch ? 0 : 1 },
      uColor: { value: COLOR },
      uAccent: { value: ACCENT },
    };
    this.material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.group.add(this.points);
    this.rand = rand;
  }

  // Positions the shader is currently showing (mirrors the vertex shader's morph), used as the next morph's start.
  currentPositions() {
    const geo = this.points.geometry;
    const from = geo.attributes.aFrom.array, to = geo.attributes.aTo.array, r = this.rand;
    const m = this.uniforms.uMorph.value, out = new Float32Array(from.length);
    for (let i = 0; i < this.count; i++) {
      let t = Math.min(1, Math.max(0, (m - r[i * 4] * 0.4) / 0.6));
      t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const s = Math.sin(t * Math.PI) * 1.4;
      for (let k = 0; k < 3; k++) {
        const j = i * 3 + k;
        out[j] = from[j] + (to[j] - from[j]) * t + (r[i * 4 + 1 + k] - 0.5) * s;
      }
    }
    return out;
  }

  setScene(name) {
    if (!shapes[name] || name === this.scene) return;
    this.scene = name;
    const geo = this.points.geometry;
    geo.attributes.aFrom.array.set(this.currentPositions());
    geo.attributes.aTo.array.set(shapes[name](this.count));
    geo.attributes.aFrom.needsUpdate = geo.attributes.aTo.needsUpdate = true;
    this.uniforms.uMorph.value = 0;
    gsap.to(this.uniforms.uMorph, { value: 1, duration: reducedMotion ? 0.01 : 2.4, ease: "power2.inOut", overwrite: true });
    const f = framing[name];
    gsap.to(this.group.position, { x: window.innerWidth < 800 ? 0 : f.x, y: f.y, z: f.z, duration: 2.2, ease: "expo", overwrite: true });
    gsap.to(this.group.scale, { x: f.s, y: f.s, z: f.s, duration: 2.2, ease: "expo", overwrite: true });
    this.baseTilt = f.rx;
  }

  reveal() {
    gsap.to(this.uniforms.uReveal, { value: 1, duration: reducedMotion ? 0.01 : 3.2, ease: "expo" });
  }

  bind() {
    this.onMove = (e) => {
      this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      if (this.spin.dragging) {
        this.spin.vy += e.movementX * 0.0009;
        this.spin.vx += e.movementY * 0.0006;
      }
    };
    this.onDown = (e) => { if (!e.target.closest("a, button, input, textarea, [data-nodrag]")) this.spin.dragging = true; };
    this.onUp = () => (this.spin.dragging = false);
    this.onLeave = () => this.pointer.set(10, 10);
    this.onResize = () => this.resize();
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointerup", this.onUp);
    document.documentElement.addEventListener("pointerleave", this.onLeave);
    window.addEventListener("resize", this.onResize);
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = w < 800 ? 12 : 9;
    this.camera.updateProjectionMatrix();
  }

  active = true;

  tick = (time, delta) => {
    if (document.hidden || !this.active) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.uniforms.uTime.value = time;

    // pointer → world position on the z=0 plane
    this.raycaster.setFromCamera(this.pointer, this.camera);
    if (this.raycaster.ray.intersectPlane(this.plane, this.mouseWorld)) {
      this.uniforms.uMouse.value.lerp(this.mouseWorld, 0.12);
    }

    // idle spin + drag inertia
    const s = this.spin;
    s.vy *= 0.94; s.vx *= 0.94;
    s.y += s.vy + (reducedMotion ? 0 : dt * 0.06);
    s.x = THREE.MathUtils.clamp(s.x + s.vx, -0.6, 0.6) * 0.995;
    const scroll = lenis.progress || 0;
    this.group.rotation.y = s.y + scroll * 1.2;
    this.group.rotation.x = (this.baseTilt ?? 0.15) + s.x + scroll * 0.25;

    // camera parallax
    const px = this.pointer.x > 5 ? 0 : this.pointer.x, py = this.pointer.y > 5 ? 0 : this.pointer.y;
    this.parallax.lerp({ x: px, y: py }, 0.04);
    this.camera.position.x = this.parallax.x * 0.45;
    this.camera.position.y = this.parallax.y * 0.3;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.world, this.camera);
  };

  dispose() {
    gsap.ticker.remove(this.tick);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerdown", this.onDown);
    window.removeEventListener("pointerup", this.onUp);
    document.documentElement.removeEventListener("pointerleave", this.onLeave);
    window.removeEventListener("resize", this.onResize);
    this.points.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }
}
