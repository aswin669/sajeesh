import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { particleVertex, particleFragment, portraitVertex, portraitFragment, textFragment, GrainShader, CombineShader } from "./portraitShaders.js";

const FOV = 30;
const CAM_DIST = 5;
const OVERSCAN = 1.07; // room for parallax without showing the frame edge

/** Rough device tier from cores, memory, screen size and pointer type. */
function deviceTier() {
  const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  if (touch || cores <= 4 || mem <= 2) return "low";
  if (cores >= 8 && mem >= 8 && window.innerWidth >= 1280) return "high";
  return "mid";
}
const TIERS = {
  high: { count: 100000, bloom: true, dpr: 2 },
  mid: { count: 65000, bloom: true, dpr: 1.5 },
  low: { count: 30000, bloom: false, dpr: 1.5 },
};

function gauss() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Brightness map of the photo (downscaled + blurred), used to shape the cloud around the figure. */
function glowMap(img, W = 192) {
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.filter = "blur(5px)";
  ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  const g = new Float32Array(W * H);
  let max = 0;
  for (let i = 0; i < g.length; i++) { g[i] = d[i * 4] / 255; max = Math.max(max, g[i]); }
  for (let i = 0; i < g.length; i++) g[i] /= max || 1;
  return { g, W, H, at: (u, v) => g[Math.min(H - 1, (v * H) | 0) * W + Math.min(W - 1, (u * W) | 0)] };
}

export class PortraitScene {
  constructor(canvas, img, config, { reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.config = config;
    this.reducedMotion = reducedMotion;
    this.tier = TIERS[deviceTier()];
    this.aspect = img.naturalWidth / img.naturalHeight;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.tier.dpr));
    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
    this.camera.position.set(0, 0, CAM_DIST);
    this.scene = new THREE.Scene();

    this.buildPortrait(img);
    this.buildParticles(img);
    this.buildComposer();
    this.textLines = [];

    // interaction state (portrait units)
    this.pointerNdc = new THREE.Vector2();
    this.pointerActive = false;
    this.mouse = new THREE.Vector2(9, 9);
    this.mouseTarget = new THREE.Vector2(9, 9);
    this.parallax = new THREE.Vector2();
    this.scroll = 0;
    this.scrollTarget = 0;
    this.raycaster = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.hit = new THREE.Vector3();
    this.holding = false;
    this.inhale = 0;
    this.exhaleFrom = 0;
    this.exhaleAt = -100;

    this.timer = new THREE.Timer();
    this.frames = []; // frame times for adaptive quality
    this.running = false;
    this.resize();
    this.bind();
  }

  // ── build ────────────────────────────────────────────────────────────────
  buildPortrait(img) {
    const tex = new THREE.Texture(img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.needsUpdate = true;
    this.texture = tex;

    const { head } = this.config;
    this.portraitUniforms = {
      uMap: { value: tex },
      uReveal: { value: 0 },
      uScroll: { value: 0 },
      uAspect: { value: this.aspect },
      uFocus: { value: new THREE.Vector2(head.x, 1 - head.y - 0.12) },
      uLevel: { value: this.config.portraitLevel ?? 1 },
    };
    this.portrait = new THREE.Mesh(
      new THREE.PlaneGeometry(this.aspect, 1),
      new THREE.ShaderMaterial({ vertexShader: portraitVertex, fragmentShader: portraitFragment, uniforms: this.portraitUniforms, depthWrite: false })
    );
    this.scene.add(this.portrait);
  }

  buildParticles(img) {
    const A = this.aspect, n = this.tier.count;
    const map = glowMap(img);
    const toX = (u) => (u - 0.5) * A, toY = (v) => 0.5 - v;
    const hx = toX(this.config.head.x), hy = toY(this.config.head.y);
    const masks = this.config.masks.map(([u, v, ru, rv, s]) => ({ x: toX(u), y: toY(v), rx: ru * A, ry: rv, s }));
    const maskAt = (x, y) => masks.reduce((m, k) => Math.max(m, k.s * Math.max(0, 1 - Math.hypot((x - k.x) / k.rx, (y - k.y) / k.ry))), 0);

    const pos = new Float32Array(n * 3), rand = new Float32Array(n * 4), type = new Float32Array(n);
    const share = [0.32, 0.37, 0.14, 0.17]; // aura, wings, halo, deep
    let i = 0;
    const push = (x, y, z, k) => { pos.set([x, y, z], i * 3); type[i] = k; i++; };

    // aura: rejection-sample the brightness map, weighted toward the head and shoulders
    const auraN = Math.round(n * share[0]);
    for (let guard = 0; i < auraN && guard < auraN * 60; guard++) {
      const u = Math.random(), v = Math.random();
      const x = toX(u), y = toY(v);
      const near = Math.exp(-((x - hx) ** 2) / 0.09 - ((y - hy + 0.12) ** 2) / 0.12);
      let w = Math.pow(map.at(u, v), 0.75) * (0.3 + 1.7 * near) * (1 - maskAt(x, y) * 0.8);
      if (v > 0.93) w *= 0.3;
      if (Math.random() < w * 0.9) {
        const loose = 1 - map.at(u, v);
        push(x + gauss() * 0.006, y + gauss() * 0.006, gauss() * (0.05 + loose * 0.18), 0);
      }
    }

    // wings: flowing streams out of the shoulders, thickening as they travel
    const wingsEnd = i + Math.round(n * share[1]);
    while (i < wingsEnd) {
      const s = Math.random() < 0.5 ? -1 : 1;
      const t = Math.pow(Math.random(), 0.85);
      const x = hx + s * (0.12 + t * 1.0) + gauss() * 0.02;
      const curve = s < 0 ? Math.sin(t * 2.4 + 1.2) * 0.1 * t + t * 0.06 : Math.sin(t * 2.8 + 0.3) * 0.08 * t - t * t * 0.08;
      const y = -0.02 + curve + gauss() * (0.012 + t * 0.1);
      push(x, y, gauss() * (0.04 + t * 0.32), 1);
    }

    // halo: a loose shell around the head
    const haloEnd = i + Math.round(n * share[2]);
    while (i < haloEnd) {
      const a = Math.random() * Math.PI * 2, r = 0.15 + Math.pow(Math.random(), 2.2) * 0.3;
      push(hx + Math.cos(a) * r * 1.15, hy + Math.sin(a) * r, gauss() * 0.14, 2);
    }

    // deep dust: a volume that drifts toward and away from the camera
    while (i < n) push((Math.random() - 0.5) * A * 1.5, (Math.random() - 0.5) * 1.3, Math.random() * 2.8 - 1.6, 3);

    for (let k = 0; k < rand.length; k++) rand[k] = Math.random();

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    geo.setAttribute("aType", new THREE.BufferAttribute(type, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);

    this.uniforms = {
      uTime: { value: 0 },
      uMotion: { value: this.reducedMotion ? 0.12 : 1 },
      uScale: { value: 1 },
      uReveal: { value: 0 },
      uScroll: { value: 0 },
      uSize: { value: 2.2 },
      uPixelRatio: { value: this.renderer.getPixelRatio() },
      uCamDist: { value: CAM_DIST },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uMouseStrength: { value: 0 },
      uBurstPos: { value: new THREE.Vector2(hx, hy) },
      uBurstTime: { value: -100 },
      uHead: { value: new THREE.Vector2(hx, hy) },
      uInhale: { value: 0 },
      uExhale: { value: 0 },
      uMask: { value: masks.map((m) => new THREE.Vector4(m.x, m.y, m.rx, m.ry)) },
      uMaskStrength: { value: masks.map((m) => m.s) },
    };
    this.points = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        vertexShader: particleVertex, fragmentShader: particleFragment, uniforms: this.uniforms,
        transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      })
    );
    this.particleScene = new THREE.Scene();
    this.particleScene.add(this.points);
    this.headPos = { x: hx, y: hy };
  }

  // Selective bloom: particles render and bloom in their own buffer, the portrait renders clean,
  // then the two are added together. This keeps the face sharp while the dust glows.
  buildComposer() {
    const size = new THREE.Vector2(window.innerWidth, window.innerHeight);

    this.particleComposer = new EffectComposer(this.renderer);
    this.particleComposer.renderToScreen = false;
    this.particleComposer.addPass(new RenderPass(this.particleScene, this.camera));
    this.bloom = new UnrealBloomPass(size, 0.34, 0.45, 0.22);
    this.bloom.enabled = this.tier.bloom;
    this.particleComposer.addPass(this.bloom);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.combine = new ShaderPass(CombineShader);
    this.composer.addPass(this.combine);
    this.composer.addPass(new OutputPass());
    this.grain = new ShaderPass(GrainShader);
    this.composer.addPass(this.grain);
  }

  // ── lifecycle ────────────────────────────────────────────────────────────
  bind() {
    this.onPointer = (e) => {
      this.pointerNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      this.pointerActive = true;
    };
    this.onPointerEnd = (e) => {
      if (e.pointerType !== "mouse") this.pointerActive = false;
      if (this.holding) { this.holding = false; this.exhaleFrom = this.inhale; this.exhaleAt = this.timer.getElapsed(); }
    };
    this.onHold = (e) => { if (!e.target.closest?.("a, button, input, textarea")) this.holding = true; };
    this.onLeave = () => (this.pointerActive = false);
    this.onResize = () => this.resize();
    this.onVisibility = () => (document.hidden ? this.stop() : this.start());
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onHold, { passive: true });
    window.addEventListener("pointerup", this.onPointerEnd);
    window.addEventListener("pointercancel", this.onPointerEnd);
    document.documentElement.addEventListener("pointerleave", this.onLeave);
    window.addEventListener("resize", this.onResize);
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    this.particleComposer?.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // cover-fit the portrait to the viewport at z = 0
    const viewH = 2 * CAM_DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const viewW = viewH * (w / h);
    const scale = (w / h > this.aspect ? viewW / this.aspect : viewH) * OVERSCAN;
    this.portrait.scale.setScalar(scale);
    this.uniforms.uScale.value = scale;
    this.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    this.uniforms.uSize.value = (w < 700 ? 2.6 : 2.2) * (h / 900) ** 0.5;
    if (this.textLines?.length) this.layoutText();
  }

  // ── headline: DOM lines → canvas textures → planes at staggered depths ─────
  // The DOM text stays for layout, selection and screen readers (made transparent via html.scene-text);
  // each line is redrawn into the scene so it can sit in depth, tilt with the pointer and glow with the dust.
  // Each line is one canvas texture, cut into one small plane per letter (all sharing that texture),
  // so letters can scatter away from the cursor while the line as a whole floats.
  setTextElements(els) {
    this.disposeText();
    this.letterGeo ??= new THREE.PlaneGeometry(1, 1);
    const depths = [0.38, -0.22, 0.14], tilts = [-0.05, 0.04, -0.025];
    this.textLines = [...els].map((el, i) => {
      const canvas = document.createElement("canvas");
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      const uniforms = { uMap: { value: texture }, uProgress: { value: 0 }, uOpacity: { value: 1 } };
      const mesh = new THREE.Group(); // the line: floats and tilts; letters move inside it
      this.scene.add(mesh); // the clean (non-bloom) layer: glow is drawn into the texture instead
      return { el, canvas, texture, uniforms, mesh, letters: [], depth: depths[i % 3], tilt: tilts[i % 3], index: i };
    });
    this.layoutText();
  }

  disposeText() {
    for (const l of this.textLines) {
      this.scene.remove(l.mesh);
      l.letters.forEach((c) => c.mesh.material.dispose());
      l.texture.dispose();
    }
  }

  // one plane per letter, each showing its own slice (cell) of the line texture
  buildLetters(line, cells, texW, texH, upp) {
    line.letters.forEach((c) => { line.mesh.remove(c.mesh); c.mesh.material.dispose(); });
    line.letters = cells.map(([x0, x1]) => {
      const uniforms = {
        uMap: line.uniforms.uMap, uProgress: line.uniforms.uProgress, uOpacity: line.uniforms.uOpacity, // shared with the line
        uRect: { value: new THREE.Vector4(x0 / texW, 0, (x1 - x0) / texW, 1) },
      };
      const mesh = new THREE.Mesh(this.letterGeo, new THREE.ShaderMaterial({
        vertexShader: portraitVertex, fragmentShader: textFragment, uniforms,
        transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      mesh.renderOrder = 2;
      const rest = new THREE.Vector3(((x0 + x1) / 2 - texW / 2) * upp, 0, 0);
      mesh.position.copy(rest);
      mesh.scale.set((x1 - x0) * upp, texH * upp, 1);
      line.mesh.add(mesh);
      return {
        mesh, rest,
        off: new THREE.Vector3(), vel: new THREE.Vector3(), // scatter offset and its velocity
        spin: 0, spinVel: 0,
        sign: Math.random() < 0.5 ? -1 : 1, // which way it tumbles
        world: new THREE.Vector3(),
      };
    });
  }

  layoutText() {
    const W = window.innerWidth, H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio, 2) * 1.25;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    for (const line of this.textLines) {
      const { el, canvas, texture, mesh, depth } = line;
      // measure from the (untransformed) mask so DOM animations on the line don't shift it
      const mr = el.parentElement.getBoundingClientRect();
      const r = { left: mr.left + el.offsetLeft, top: mr.top + el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
      if (!r.width) { mesh.visible = false; continue; }
      mesh.visible = true;
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const pad = Math.ceil(size * 0.5);
      const text = cs.textTransform === "uppercase" ? el.textContent.toUpperCase() : el.textContent;

      canvas.width = Math.ceil((r.width + pad * 2) * dpr);
      canvas.height = Math.ceil((r.height + pad * 2) * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      if ("letterSpacing" in ctx) ctx.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "alphabetic";
      const m = ctx.measureText(text);
      const asc = m.fontBoundingBoxAscent ?? size * 0.8, desc = m.fontBoundingBoxDescent ?? size * 0.2;
      const baseline = pad + (r.height - (asc + desc)) / 2 + asc;
      // soft halo: a wide faint glow, a tighter one, then the crisp letters
      ctx.shadowColor = "#fff";
      ctx.globalAlpha = 0.75; ctx.shadowBlur = size * 0.5 * dpr; ctx.fillText(text, pad, baseline);
      ctx.globalAlpha = 0.75; ctx.shadowBlur = size * 0.22 * dpr; ctx.fillText(text, pad, baseline);
      ctx.globalAlpha = 0.9; ctx.shadowBlur = size * 0.06 * dpr; ctx.fillText(text, pad, baseline);
      ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.shadowColor = "transparent"; ctx.fillText(text, pad, baseline);
      texture.needsUpdate = true;

      // letter cells (CSS px in the canvas): each runs from where its letter starts to where the next one
      // starts, so neighbouring cells meet without overlap; the first and last reach the canvas edges.
      // Spaces get no cell of their own: they join the letter before them.
      const texW = r.width + pad * 2, texH = r.height + pad * 2;
      const chars = [...text], starts = [];
      for (let i = 0; i < chars.length; i++) {
        if (chars[i] !== " ") starts.push(pad + ctx.measureText(chars.slice(0, i).join("")).width);
      }
      const cells = starts.map((s, i) => [i === 0 ? 0 : s, i === starts.length - 1 ? texW : starts[i + 1]]);

      // place the line where the DOM line is, as seen from the resting camera, at its own depth
      const upp = (2 * (CAM_DIST - depth) * tan) / H; // world units per CSS pixel at that depth
      mesh.position.set((r.left + r.width / 2 - W / 2) * upp, -(r.top + r.height / 2 - H / 2) * upp, depth);
      this.buildLetters(line, cells, texW, texH, upp);
      line.base = mesh.position.clone(); // resting spot the float drifts around
      line.lift = r.height * upp; // one line height in world units
    }
  }

  // Letters near the cursor are pushed away from it (outward, toward the camera, with a little spin),
  // and a spring pulls them back, so they wobble home once the cursor leaves.
  scatterLetters(line, dt, amount) {
    const W = window.innerWidth, H = window.innerHeight;
    const radius = Math.max(110, Math.min(W, H) * 0.2); // reach of the cursor, CSS px
    const active = this.pointerActive && amount > 0;
    const px = (this.pointerNdc.x * W) / 2, py = (this.pointerNdc.y * H) / 2; // cursor, px from centre, y up
    const push = line.lift * 0.9; // how far a letter right under the cursor is thrown
    const k = 70, damp = 9; // spring stiffness and damping
    line.mesh.updateMatrixWorld();
    for (const c of line.letters) {
      let tx = 0, ty = 0, tz = 0, ts = 0;
      if (active) {
        // where the letter sits on screen, at rest
        c.world.copy(c.rest).applyMatrix4(line.mesh.matrixWorld).project(this.camera);
        const dx = (c.world.x * W) / 2 - px, dy = (c.world.y * H) / 2 - py;
        const d = Math.hypot(dx, dy);
        if (d < radius) {
          const f = (1 - d / radius) ** 2;
          const nx = d ? dx / d : 0, ny = d ? dy / d : 1;
          tx = nx * f * push;
          ty = ny * f * push;
          tz = f * 0.35;
          ts = c.sign * f * 0.7;
        }
      }
      // spring toward the target offset (semi-implicit Euler)
      c.vel.x += ((tx - c.off.x) * k - c.vel.x * damp) * dt;
      c.vel.y += ((ty - c.off.y) * k - c.vel.y * damp) * dt;
      c.vel.z += ((tz - c.off.z) * k - c.vel.z * damp) * dt;
      c.off.addScaledVector(c.vel, dt);
      c.spinVel += ((ts - c.spin) * k - c.spinVel * damp) * dt;
      c.spin += c.spinVel * dt;
      c.mesh.position.copy(c.rest).add(c.off);
      c.mesh.rotation.z = c.spin;
      c.mesh.rotation.y = c.spin * 0.6;
    }
  }

  /** Bring the portrait and particles in. */
  reveal() {
    this.revealStart = this.timer.getElapsed();
    this.revealDur = this.reducedMotion ? 0.01 : 3.6;
    this.textRevealAt = this.revealStart + (this.reducedMotion ? 0 : 0.5);
    if (!this.reducedMotion) this.scheduleBurst(6);
  }

  scheduleBurst(delay = 9 + Math.random() * 6) {
    clearTimeout(this.burstTimer);
    this.burstTimer = setTimeout(() => {
      const { x, y } = this.headPos;
      this.uniforms.uBurstPos.value.set(x + (Math.random() - 0.5) * 0.9, y - 0.05 - Math.random() * 0.45);
      this.uniforms.uBurstTime.value = this.uniforms.uTime.value;
      this.scheduleBurst();
    }, delay * 1000);
  }

  setScroll(v) { this.scrollTarget = Math.min(1, Math.max(0, v)); }

  start() {
    if (this.running || document.hidden) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this.update();
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  update() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);
    const time = this.timer.getElapsed();
    const u = this.uniforms;
    u.uTime.value = time;
    this.grain.uniforms.uTime.value = time;

    // intro reveal (expo-out)
    if (this.revealStart !== undefined) {
      const k = Math.min(1, (time - this.revealStart) / this.revealDur);
      const e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
      u.uReveal.value = e;
      this.portraitUniforms.uReveal.value = e;
    }

    // scroll: eased
    this.scroll += (this.scrollTarget - this.scroll) * Math.min(1, dt * 4);
    u.uScroll.value = this.scroll;
    this.portraitUniforms.uScroll.value = this.scroll;

    // pointer → portrait units on the z=0 plane; strength eases in/out so particles return smoothly
    if (this.pointerActive) {
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);
      if (this.raycaster.ray.intersectPlane(this.plane, this.hit)) this.mouseTarget.set(this.hit.x / u.uScale.value, this.hit.y / u.uScale.value);
    }
    this.mouse.lerp(this.mouseTarget, Math.min(1, dt * 6));
    u.uMouse.value.copy(this.mouse);
    u.uMouseStrength.value += ((this.pointerActive ? 1 : 0) - u.uMouseStrength.value) * Math.min(1, dt * 2.5);

    // parallax: the camera drifts with the pointer, so near and far particles separate
    const px = this.pointerActive ? this.pointerNdc.x : 0, py = this.pointerActive ? this.pointerNdc.y : 0;
    const pk = this.reducedMotion ? 0.3 : 1;
    this.parallax.x += (px - this.parallax.x) * Math.min(1, dt * 1.8);
    this.parallax.y += (py - this.parallax.y) * Math.min(1, dt * 1.8);
    this.camera.position.x = this.parallax.x * 0.16 * pk;
    this.camera.position.y = this.parallax.y * 0.1 * pk;
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld(); // current view, for projecting letters to the screen below

    // breathing in while held, out on release
    this.inhale += ((this.holding ? 1 : 0) - this.inhale) * Math.min(1, dt * (this.holding ? 0.8 : 3));
    const age = time - this.exhaleAt;
    u.uInhale.value = this.inhale;
    u.uExhale.value = this.exhaleFrom * (1 - Math.exp(-age * 5)) * Math.exp(-age * 0.8);

    // headline: staggered slide-up, then each line floats on its own slow rhythm
    // (bob, drift in depth, gentle rock) on top of a slight tilt toward the pointer
    const fl = this.reducedMotion ? 0 : 1;
    // the text's own, slower copy of the pointer, so lines drift after the cursor softly
    this.textFollow ??= new THREE.Vector2();
    this.textFollow.x += (this.parallax.x - this.textFollow.x) * Math.min(1, dt * 0.9);
    this.textFollow.y += (this.parallax.y - this.textFollow.y) * Math.min(1, dt * 0.9);
    const tf = this.textFollow;
    for (const line of this.textLines) {
      if (this.textRevealAt !== undefined) {
        const k = Math.min(1, Math.max(0, (time - this.textRevealAt - line.index * 0.12) / (this.reducedMotion ? 0.01 : 1.5)));
        line.uniforms.uProgress.value = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
      }
      line.uniforms.uOpacity.value = (1 - this.scroll) * (1 + this.inhale * 0.25);
      const ph = line.index * 1.7; // phase offset so lines move out of step
      // follow the cursor: nearer lines (larger depth) shift further, so the lines separate in 3D
      const near = 1 + line.depth * 1.5;
      if (line.base) {
        line.mesh.position.set(
          line.base.x + Math.sin(time * 0.35 + ph) * line.lift * 0.06 * fl + tf.x * line.lift * 0.2 * near * pk,
          line.base.y + Math.sin(time * 0.6 + ph) * line.lift * 0.12 * fl + tf.y * line.lift * 0.12 * near * pk,
          line.base.z + Math.sin(time * 0.45 + ph * 1.3) * 0.08 * fl,
        );
      }
      // lean toward the cursor
      line.mesh.rotation.y = line.tilt + tf.x * 0.16 * pk + Math.sin(time * 0.4 + ph) * 0.06 * fl;
      line.mesh.rotation.x = -tf.y * 0.12 * pk + Math.sin(time * 0.5 + ph * 0.8) * 0.08 * fl;
      line.mesh.rotation.z = Math.sin(time * 0.3 + ph) * 0.012 * fl;
      // letters stay in place within their line (scatterLetters is switched off)
    }

    // portrait breathes with the cloud
    const breath = 1 + Math.sin(time * 0.42 * u.uMotion.value) * 0.0035;
    this.portrait.scale.setScalar(u.uScale.value * breath);

    this.particleComposer.render(dt);
    this.combine.uniforms.tParticles.value = this.particleComposer.readBuffer.texture;
    this.composer.render(dt);
    this.adapt(dt);
  }

  // If the first seconds run slow, thin the cloud and drop bloom/resolution.
  adapt(dt) {
    if (this.adapted) return;
    this.frames.push(dt);
    if (this.frames.length < 120) return;
    const avg = this.frames.slice(30).reduce((a, b) => a + b, 0) / (this.frames.length - 30);
    if (avg > 1 / 45) {
      const geo = this.points.geometry;
      geo.setDrawRange(0, Math.floor(geo.attributes.position.count * 0.55));
      this.bloom.enabled = false;
      this.renderer.setPixelRatio(1);
      this.resize();
    }
    this.adapted = true;
  }

  dispose() {
    this.stop();
    clearTimeout(this.burstTimer);
    window.removeEventListener("pointermove", this.onPointer);
    window.removeEventListener("pointerdown", this.onPointer);
    window.removeEventListener("pointerdown", this.onHold);
    window.removeEventListener("pointerup", this.onPointerEnd);
    window.removeEventListener("pointercancel", this.onPointerEnd);
    document.documentElement.removeEventListener("pointerleave", this.onLeave);
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.disposeText();
    this.letterGeo?.dispose();
    this.points.geometry.dispose();
    this.points.material.dispose();
    this.portrait.geometry.dispose();
    this.portrait.material.dispose();
    this.texture.dispose();
    this.particleComposer.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
