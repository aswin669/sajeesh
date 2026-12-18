// Procedural point clouds, one per scene. Each returns a Float32Array of count*3 positions.
// Swap any of these for points sampled from your own .glb / .ply scan later.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const TAU = Math.PI * 2;

function onSphere(r, rand) {
  const u = rand() * 2 - 1, a = rand() * TAU, s = Math.sqrt(1 - u * u);
  return [Math.cos(a) * s * r, u * r, Math.sin(a) * s * r];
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

  // a torus knot
  about(n) {
    const out = new Float32Array(n * 3), rand = rng(4), P = 2, Q = 3;
    for (let i = 0; i < n; i++) {
      const t = rand() * TAU, r = Math.cos(Q * t) + 2.1;
      const cx = r * Math.cos(P * t) * 0.72, cy = r * Math.sin(P * t) * 0.72, cz = -Math.sin(Q * t) * 0.72;
      const [ox, oy, oz] = onSphere(0.16 + rand() * 0.14, rand);
      out.set([cx + ox, cy + oy, cz + oz], i * 3);
    }
    return out;
  },

  // a portal ring
  contact(n) {
    const out = new Float32Array(n * 3), rand = rng(5);
    for (let i = 0; i < n; i++) {
      const a = rand() * TAU, spread = Math.pow(rand(), 3) * 0.9 * (rand() < 0.5 ? -1 : 1);
      const r = 2 + spread, depth = (rand() - 0.5) * 0.25 * (1 + Math.abs(spread) * 2);
      out.set([Math.cos(a) * r, Math.sin(a) * r, depth], i * 3);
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
