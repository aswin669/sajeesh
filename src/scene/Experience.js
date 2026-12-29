import * as THREE from "three";
import { gsap, isTouch, reducedMotion, lenis } from "../lib/motion.js";
import { shapes, batLook, BAT_WIDTH, faceLook, faceCount, FACE_UNIT } from "./shapes.js";
import { vertexShader, fragmentShader, SPLASHES, SPLASH_LIFE } from "./shaders.js";

const COLOR = new THREE.Color("#d9d4c8");
const ACCENT = new THREE.Color("#e4ff3a");
// the bat on the About page and the portrait on the Contact page; shown as written, since this canvas has no linear → sRGB step
const WARM = new THREE.Color("#fff6e2").convertLinearToSRGB(), TINT = new THREE.Color("#ffc21a").convertLinearToSRGB();
const TAU = Math.PI * 2;
const isImage = (name) => name === "about" || name === "contact"; // flat pictures: they face the viewer

// per-scene framing: group position, tilt and scale
const framing = {
  home: { x: 0, y: 0, z: 0, rx: 0.15, s: 1 },
  work: { x: 0, y: -0.2, z: 0, rx: 0.55, s: 1 },
  project: { x: 1.8, y: 0, z: -1, rx: 0.1, s: 1 },
  about: { x: 0, y: 0.56, z: 0, rx: 0.04, s: 1 } /* adjusted for narrow screens, see frame() */,
  contact: { x: 0, y: 0, z: 0, rx: 0, s: 1 } /* placed by frame() */,
  lost: { x: 0, y: 0, z: 0, rx: 0, s: 1 },
};

export class Experience {
  constructor(canvas) {
    this.base = isTouch ? 9000 : 18000; // points in every scene
    this.count = Math.max(this.base, faceCount()); // the portrait needs more; the others hide the rest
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
    this.lastSplash = { x: 99, y: 99, time: 0, slot: 0 };

    this.bind();
    this.resize();
    gsap.ticker.add(this.tick);
  }

  buildPoints() {
    const n = this.count;
    const geo = new THREE.BufferGeometry();
    const start = this.positions("home");
    const bat = new Float32Array(n * 3), extra = new Float32Array(n).fill(1, this.base);
    bat.set(batLook(this.base));
    const rand = new Float32Array(n * 4);
    for (let i = 0; i < rand.length; i++) rand[i] = Math.random();
    geo.setAttribute("position", new THREE.BufferAttribute(start.slice(), 3));
    geo.setAttribute("aFrom", new THREE.BufferAttribute(start.slice(), 3));
    geo.setAttribute("aTo", new THREE.BufferAttribute(start, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    geo.setAttribute("aBat", new THREE.BufferAttribute(bat, 3));
    geo.setAttribute("aFace", new THREE.BufferAttribute(faceLook(n), 3));
    geo.setAttribute("aExtra", new THREE.BufferAttribute(extra, 1));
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
      uWarm: { value: WARM },
      uTint: { value: TINT },
      uSplash: { value: Array.from({ length: SPLASHES }, () => new THREE.Vector4()) },
      uDim: { value: 1 }, // the bat fades back once the opening section has scrolled away
      uBat: { value: 0 }, // 1 while the bat or the portrait is shown
      uFace: { value: 0 }, // 1 while the portrait is shown
      uFaceSize: { value: 1 },
    };
    this.material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.group.add(this.points);
    this.rand = rand;
  }

  // A scene's point positions. Points the scene does not use wait, hidden, on top of the ones it does.
  positions(name) {
    if (name === "contact") return shapes.contact(this.count);
    const out = new Float32Array(this.count * 3), used = shapes[name](this.base);
    for (let i = 0; i < out.length; i += used.length) out.set(used.subarray(0, out.length - i), i);
    return out;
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
    geo.attributes.aTo.array.set(this.positions(name));
    geo.attributes.aFrom.needsUpdate = geo.attributes.aTo.needsUpdate = true;
    this.uniforms.uMorph.value = 0;
    gsap.to(this.uniforms.uMorph, { value: 1, duration: reducedMotion ? 0.01 : 2.4, ease: "power2.inOut", overwrite: true });
    for (const [u, on] of [["uBat", isImage(name)], ["uFace", name === "contact"]]) {
      gsap.to(this.uniforms[u], { value: on ? 1 : 0, duration: reducedMotion ? 0.01 : 2.4, ease: "power2.inOut", overwrite: true });
    }
    const f = this.frame(name);
    gsap.to(this.group.position, { x: f.x, y: f.y, z: f.z, duration: 2.2, ease: "expo", overwrite: true });
    gsap.to(this.group.scale, { x: f.s, y: f.s, z: f.s, duration: 2.2, ease: "expo", overwrite: true });
    this.baseTilt = f.rx;
  }

  // Where a scene's shape sits. The bat stays centred and scales to the window, clear of the opening headline:
  // above it on larger screens, below it on phones. On desktop it leaves room for the name and portrait at the left.
  frame(name) {
    const f = framing[name], w = window.innerWidth;
    if (name === "contact") return this.framePortrait(f);
    if (name !== "about") return { ...f, x: w < 800 ? 0 : f.x };
    const view = 2 * (w < 800 ? 12 : 9) * Math.tan(THREE.MathUtils.degToRad(20)) * (w / window.innerHeight);
    const s = Math.min(f.s, (view * (w > 1024 ? 0.5 : 0.92)) / BAT_WIDTH);
    return { ...f, s, y: w < 800 ? -1.95 : w > 1024 ? f.y : 1.3 };
  }

  // The portrait fills the empty right side on desktop, and sits above the headline on smaller screens.
  framePortrait(f) {
    const w = window.innerWidth, h = window.innerHeight, wide = w > 1024;
    const k = wide ? Math.min(h / 1100, w * 0.00055) : Math.min(w / 1000, (h * 0.46) / 1000); // screen px per image px
    const cam = w < 800 ? 12 : 9, unit = (2 * cam * Math.tan(THREE.MathUtils.degToRad(20))) / h; // world units per screen px
    const cx = wide ? w * 0.785 : w / 2, cy = wide ? h - 540 * k : 150 + 460 * k;
    this.uniforms.uFaceSize.value = k * cam;
    return { ...f, x: (cx - w / 2) * unit, y: (h / 2 - cy) * unit, s: (k * unit) / FACE_UNIT };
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
    this.onDown = (e) => {
      // a click or tap makes a bigger splash
      this.raycaster.setFromCamera(new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2), this.camera);
      const at = this.raycaster.ray.intersectPlane(this.plane, new THREE.Vector3());
      if (at) this.splash(at, 1.5);
      if (!e.target.closest("a, button, input, textarea, [data-nodrag]")) this.spin.dragging = true;
    };
    this.onUp = () => (this.spin.dragging = false);
    this.onLeave = () => this.pointer.set(10, 10);
    this.onResize = () => this.resize();
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerdown", this.onDown);
    window.addEventListener("pointerup", this.onUp);
    document.documentElement.addEventListener("pointerleave", this.onLeave);
    window.addEventListener("resize", this.onResize);
    // the scrollbar comes and goes with the page, so keep track of the width it takes
    this.gutter = 0;
    this.pageWidth = new ResizeObserver(() => (this.gutter = window.innerWidth - document.documentElement.clientWidth));
    this.pageWidth.observe(document.documentElement);
  }

  // Throws up droplets where the pointer is; only the bat and the portrait react.
  splash(at, strength) {
    if (reducedMotion || !isImage(this.scene)) return;
    const last = this.lastSplash;
    this.uniforms.uSplash.value[last.slot].set(at.x, at.y, 0, strength);
    last.slot = (last.slot + 1) % SPLASHES;
    last.x = at.x; last.y = at.y; last.time = this.uniforms.uTime.value;
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = w < 800 ? 12 : 9;
    this.camera.updateProjectionMatrix();
    if (isImage(this.scene)) {
      const f = this.frame(this.scene);
      gsap.killTweensOf([this.group.position, this.group.scale]);
      this.group.position.set(f.x, f.y, f.z);
      this.group.scale.setScalar(f.s);
    }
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
      // a moving mouse leaves a trail of splashes; a resting one lets the picture settle
      const last = this.lastSplash, moved = Math.hypot(this.mouseWorld.x - last.x, this.mouseWorld.y - last.y);
      if (!isTouch && this.pointer.x < 5 && moved > 0.28 && time - last.time > 0.08) this.splash(this.mouseWorld, 0.8);
    }

    for (const s of this.uniforms.uSplash.value) if (s.w && (s.z += dt) > SPLASH_LIFE) s.w = 0;

    // idle spin + drag inertia
    const s = this.spin;
    s.vy *= 0.94; s.vx *= 0.94;
    const bat = this.uniforms.uBat.value;
    s.y += s.vy + (reducedMotion ? 0 : dt * 0.06 * (1 - bat));
    // pictures are flat: they always ease back to face the viewer, and sway instead of spinning
    if (isImage(this.scene)) s.y += (Math.round(s.y / TAU) * TAU - s.y) * Math.min(1, dt * 1.6);
    const sway = reducedMotion ? 0 : Math.sin(time * 0.45) * (0.1 + 0.06 * this.uniforms.uFace.value) * bat;
    s.x = THREE.MathUtils.clamp(s.x + s.vx, -0.6, 0.6) * 0.995;
    const scroll = lenis.progress || 0;
    this.uniforms.uDim.value = 1 - (this.scene === "contact" && window.innerWidth > 1024 ? 0.45 : 0.68) * THREE.MathUtils.smoothstep(window.scrollY / window.innerHeight, 0.08, 0.45);
    this.group.rotation.y = s.y + sway + scroll * 1.2 * (1 - bat);
    this.group.rotation.x = (this.baseTilt ?? 0.15) + s.x + scroll * 0.25 * (1 - bat);

    // centre the bat on the page itself, which is narrower than the window by the scrollbar
    const perPx = (2 * this.camera.position.z * Math.tan(THREE.MathUtils.degToRad(20))) / window.innerHeight;
    const shift = this.scene === "about" ? (-this.gutter / 2) * perPx / this.group.scale.x : 0;
    this.points.position.x += (shift - this.points.position.x) * Math.min(1, dt * 4);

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
    this.pageWidth.disconnect();
    this.points.geometry.dispose();
    this.material.dispose();
    this.renderer.dispose();
  }
}
