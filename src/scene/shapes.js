// Procedural point clouds, one per scene. Each returns a Float32Array of count*3 positions.
// Swap any of these for points sampled from your own .glb / .ply scan later.

import { BAT_DOTS } from "./batDots.js";
import { FACE_DOTS } from "./faceDots.js";

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const TAU = Math.PI * 2;

function onSphere(r, rand) {
  const u = rand() * 2 - 1, a = rand() * TAU, s = Math.sqrt(1 - u * u);
  return [Math.cos(a) * s * r, u * r, Math.sin(a) * s * r];
}

export const BAT_WIDTH = 6.2; // wing tip to wing tip, world units

let batData;
function batDots() {
  if (batData) return batData;
  const raw = atob(BAT_DOTS), n = raw.length / 4, k = BAT_WIDTH / 1210; // the wings span 1210px of the image
  const at = (i) => raw.charCodeAt(i);
  batData = Array.from({ length: n }, (_, i) => {
    const j = i * 4, a = at(j), b = at(j + 1), c = at(j + 2), d = at(j + 3);
    return { x: (((a << 4) | (b >> 4)) - 833) * k, y: (480 - (((b & 15) << 8) | c)) * k, bright: (d >> 4) / 15, tint: (d & 15) / 15 };
  });
  return batData;
}

// Per-point look while the bat is shown: brightness, tint, drift (0 = part of the emblem, 1 = loose dust).
// Points beyond the image's own dots become faint dust scattered around them.
export function batLook(n) {
  const out = new Float32Array(n * 3), dots = batDots(), rand = rng(8);
  for (let i = 0; i < n; i++) {
    const d = dots[i % dots.length], extra = i >= dots.length;
    out.set([extra ? 0.12 + d.bright * 0.3 : d.bright, d.tint, extra && rand() < 0.3 ? 1 : 0], i * 3);
  }
  return out;
}

export const FACE_UNIT = 0.006; // world units per pixel of the portrait image
const FACE_DUST = 1400; // loose sparks on top of the portrait's own dots

let faceData;
function faceDots() {
  if (faceData) return faceData;
  const raw = atob(FACE_DOTS), at = (i) => raw.charCodeAt(i);
  faceData = Array.from({ length: raw.length / 4 }, (_, i) => {
    const j = i * 4, a = at(j), b = at(j + 1), c = at(j + 2), d = at(j + 3);
    const x = ((a << 4) | (b >> 4)) / 2, y = (((b & 15) << 8) | c) / 2;
    // the head bulges towards the viewer, so it turns like a solid shape
    const head = Math.max(0, 1 - ((x - 590) / 290) ** 2 - ((y - 390) / 330) ** 2);
    return { x: (x - 580) * FACE_UNIT, y: (560 - y) * FACE_UNIT, z: Math.sqrt(head) * 0.45, bright: (d >> 4) / 15, tint: (d & 15) / 15 };
  });
  return faceData;
}
export const faceCount = () => faceDots().length + FACE_DUST;

// The dot each point stands for. Spare points are loose sparks that lift off the golden outline.
let faceOrder;
function faceDot(i) {
  const dots = faceDots();
  faceOrder ??= dots.filter((d) => d.tint > 0.45 && d.bright > 0.5);
  return i < dots.length ? dots[i] : faceOrder[(i * 7) % faceOrder.length];
}

export function faceLook(n) {
  const out = new Float32Array(n * 3), own = faceDots().length;
  for (let i = 0; i < n; i++) {
    const d = faceDot(i);
    out.set([d.bright, d.tint, i < own ? 0 : 1], i * 3);
  }
  return out;
}

export const shapes = {
  // a dense orb wrapped by a tilted ring of dust
  home(n) {
    const out = new Float32Array(n * 3), rand = rng(1);
    for (let i = 0; i < n; i++) {
      let p;
      if (i < n * 0.68) {
        const r = 1.45 + (rand() - 0.5) * 0.08 + Math.pow(rand(), 6) * 0.5;
        p = onSphere(r, rand);
      } else {
        const a = rand() * TAU, r = 2.1 + Math.pow(rand(), 1.6) * 1.4, h = (rand() - 0.5) * 0.06;
        const x = Math.cos(a) * r, z = Math.sin(a) * r, tilt = 0.42;
        p = [x, h * Math.cos(tilt) - z * Math.sin(tilt), h * Math.sin(tilt) + z * Math.cos(tilt)];
      }
      out.set(p, i * 3);
    }
    return out;
  },

  // a rolling field of waves
  work(n) {
    const out = new Float32Array(n * 3), rand = rng(2);
    const cols = Math.ceil(Math.sqrt(n * 1.8)), rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const cx = (i % cols) / cols, cz = Math.floor(i / cols) / rows;
      const x = (cx - 0.5) * 9 + (rand() - 0.5) * 0.03, z = (cz - 0.5) * 5.5;
      const y = Math.sin(x * 0.9 + z * 0.6) * 0.35 + Math.sin(x * 2.1 - z * 1.3) * 0.12 - 0.6;
      out.set([x, y, z], i * 3);
    }
    return out;
  },

  // a slow vortex column
  project(n) {
    const out = new Float32Array(n * 3), rand = rng(3);
    for (let i = 0; i < n; i++) {
      const h = rand(), a = h * TAU * 5 + rand() * 0.9, r = 0.5 + h * 1.6 + (rand() - 0.5) * 0.35;
      out.set([Math.cos(a) * r, (h - 0.5) * 5, Math.sin(a) * r], i * 3);
    }
    return out;
  },

  // the bat emblem, dot for dot from the reference image, with a little depth
  about(n) {
    const out = new Float32Array(n * 3), rand = rng(4), dots = batDots();
    for (let i = 0; i < n; i++) {
      const d = dots[i % dots.length], j = i < dots.length ? 0 : 0.09;
      out.set([d.x + (rand() - 0.5) * j, d.y + (rand() - 0.5) * j, (rand() - 0.5) * 0.3], i * 3);
    }
    return out;
  },

  // the portrait, dot for dot from the reference image
  contact(n) {
    const out = new Float32Array(n * 3), rand = rng(5);
    for (let i = 0; i < n; i++) {
      const d = faceDot(i);
      out.set([d.x, d.y, d.z + (rand() - 0.5) * 0.04], i * 3);
    }
    return out;
  },

  // scattered static
  lost(n) {
    const out = new Float32Array(n * 3), rand = rng(6);
    for (let i = 0; i < n; i++) out.set([(rand() - 0.5) * 9, (rand() - 0.5) * 5.5, (rand() - 0.5) * 4], i * 3);
    return out;
  },
};
