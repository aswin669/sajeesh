import { snoise } from "./shaders.js";

// ── particles ─────────────────────────────────────────────────────────────
// Positions are in "portrait units": the photo is A wide × 1 tall, centred on 0,
// x right, y up. z is depth in the same units. uScale maps them to world units.
export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uMotion;
uniform float uScale;
uniform float uReveal;
uniform float uScroll;
uniform float uSize;
uniform float uPixelRatio;
uniform float uCamDist;
uniform vec2  uMouse;
uniform float uMouseStrength;
uniform vec2  uBurstPos;
uniform float uBurstTime;
uniform vec2  uHead;
uniform float uInhale;         // 0–1 while the visitor holds
uniform float uExhale;         // outward pulse after they let go
uniform vec4  uMask[3];       // xy centre, zw radii (portrait units)
uniform float uMaskStrength[3];

attribute vec4 aRand;
attribute float aType;         // 0 aura · 1 wings · 2 halo · 3 deep dust

varying float vAlpha;
varying float vSilver;

${snoise}

void main(){
  vec3 p = position;
  float t = uTime * uMotion;
  float alpha = 1.0;

  // breathing: the whole cloud slowly expands and contracts around the chest
  float breath = sin(t * 0.42 + aRand.x * 0.6);
  vec2 chest = vec2(0.0, -0.05);
  p.xy = chest + (p.xy - chest) * (1.0 + breath * 0.012 * (0.6 + aRand.y));
  p.z *= 1.0 + breath * 0.08;

  // organic drift from a slowly evolving noise field (no circular motion)
  vec3 q = p * 2.4 + vec3(0.0, t * 0.05, t * 0.08);
  vec3 flow = vec3(snoise(q), snoise(q + 17.13), snoise(q + 41.71));
  float amp = mix(0.004, 0.026, aRand.z) * (aType == 1.0 ? 1.7 : 1.0) * (aType == 3.0 ? 2.5 : 1.0);
  p += flow * amp;

  // wings stream outward, fading in at the shoulder and dissolving at the tip
  if (aType == 1.0) {
    float life = fract(t * (0.006 + aRand.w * 0.01) + aRand.x);
    p.x += sign(p.x) * life * 0.09;
    p.y += (snoise(vec3(p.x * 3.0, aRand.y * 5.0, t * 0.05))) * life * 0.03;
    alpha *= sin(life * 3.14159);
  }

  // deep dust travels toward or away from the camera and wraps around
  if (aType == 3.0) {
    float dir = aRand.y > 0.5 ? 1.0 : -1.0;
    p.z = mod(p.z + 1.6 + t * dir * (0.02 + aRand.z * 0.05), 2.8) - 1.6;
    alpha *= smoothstep(-1.6, -1.1, p.z) * smoothstep(1.2, 0.7, p.z);
  }

  // scatter & reform: some particles occasionally drift loose and return
  float cyc = fract(t * (0.03 + aRand.y * 0.04) + aRand.w * 7.0);
  float loose = pow(max(0.0, sin(cyc * 6.28318)), 6.0) * step(0.55, aRand.x);
  p += normalize(flow + 0.0001) * loose * 0.07;

  // occasional burst: particles near uBurstPos blow outward, dissolve, then reform
  float age = uTime - uBurstTime;
  if (age > 0.0 && age < 11.0) {
    vec2 d = p.xy - uBurstPos;
    float inB = smoothstep(0.24, 0.0, length(d)) * step(aType, 2.0);
    float out_ = (1.0 - exp(-age * 0.8)) * (1.0 - smoothstep(6.5, 11.0, age));
    p.xy += normalize(d + 0.0001) * inB * out_ * (0.18 + aRand.z * 0.4);
    p.z  += inB * out_ * (aRand.y - 0.5) * 0.7;
    float fade = 1.0 - smoothstep(0.6, 5.0, age) * (1.0 - smoothstep(7.0, 11.0, age));
    alpha *= mix(1.0, fade, inB);
    alpha += inB * exp(-age * 2.5) * 1.2;
  }

  // hold to breathe in: the cloud draws toward the head; release breathes it back out
  vec2 toHead = p.xy - uHead;
  p.xy = uHead + toHead * (1.0 - uInhale * (0.3 + aRand.y * 0.3));
  p.z *= 1.0 - uInhale * 0.6;
  p.xy += normalize(toHead + 0.0001) * uExhale * (0.1 + aRand.z * 0.3);
  p.z  += (aRand.w - 0.5) * uExhale * 0.9;
  alpha *= 1.0 + uInhale * 0.9;

  // scroll disperses, the intro gathers
  vec3 spread = (aRand.xyz - 0.5) * vec3(1.8, 1.3, 2.6) * (0.5 + aRand.w);
  float disperse = uScroll + (1.0 - uReveal) * 1.4;
  p += spread * disperse;
  alpha *= 1.0 - uScroll * 0.6;

  // cursor / touch pushes particles aside; they settle back when it leaves
  vec2 md = p.xy - uMouse;
  float f = smoothstep(0.2, 0.0, length(md)) * uMouseStrength;
  p.xy += normalize(md + 0.0001) * f * 0.08;
  p.z  += f * 0.06;

  // keep the face, hair and hands clean
  for (int i = 0; i < 3; i++) {
    float m = smoothstep(1.0, 0.45, length((p.xy - uMask[i].xy) / uMask[i].zw));
    alpha *= 1.0 - m * uMaskStrength[i] * smoothstep(-0.6, 0.0, p.z + 0.4);
  }

  vec4 mv = modelViewMatrix * vec4(p * uScale, 1.0);
  gl_Position = projectionMatrix * mv;

  // depth of field: points off the focal plane grow softer and dimmer
  float depth = -mv.z;
  float dof = abs(depth - uCamDist) / (uCamDist * 0.45);
  float size = uSize * (0.35 + pow(aRand.y, 3.0) * 1.8) * (1.0 + dof * 2.2);
  gl_PointSize = min(size * uPixelRatio * (uCamDist / depth), 48.0 * uPixelRatio);
  alpha /= 1.0 + dof * 2.6;
  alpha *= smoothstep(0.4, 1.6, depth);

  // sparkle flicker
  float tw = sin(uTime * (1.2 + aRand.y * 4.0) + aRand.x * 60.0) * 0.5 + 0.5;
  float sparkle = pow(tw, 14.0) * step(0.55, aRand.w) * 1.6;

  vAlpha = alpha * (0.22 + aRand.z * 0.5 + sparkle) * (aType == 3.0 ? 0.42 : aType == 1.0 ? 1.4 : aType == 2.0 ? 1.2 : 1.0);
  vSilver = aRand.w;
}
`;

export const particleFragment = /* glsl */ `
varying float vAlpha;
varying float vSilver;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d2 = dot(c, c);
  float a = (exp(-d2 * 42.0) + exp(-d2 * 9.0) * 0.18) * vAlpha;
  if (a < 0.002) discard;
  vec3 col = mix(vec3(0.74, 0.76, 0.80), vec3(1.0), vSilver);
  gl_FragColor = vec4(col * a, a);
}
`;

// ── portrait plane ────────────────────────────────────────────────────────
export const portraitVertex = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const portraitFragment = /* glsl */ `
uniform sampler2D uMap;
uniform float uReveal;
uniform float uScroll;
uniform float uAspect;
uniform float uLevel;
uniform vec2 uFocus;
varying vec2 vUv;
void main(){
  float l = texture2D(uMap, vUv).r;
  l = clamp((l - 0.004) / 0.996, 0.0, 1.0);    // crush the photo's near-black to true black
  l = pow(l, 1.05);                              // a touch more contrast

  // feather the frame edges into the black
  float edge = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x)
             * smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.93, vUv.y);

  // intro: emerge outward from the face
  float r = length((vUv - uFocus) * vec2(uAspect, 1.0));
  float reveal = smoothstep(uReveal * 1.6, uReveal * 1.6 - 0.45, r);

  float fade = (1.0 - uScroll * 0.88) * uLevel;
  gl_FragColor = vec4(vec3(l * edge * reveal * fade), 1.0);
}
`;

// ── headline lines, drawn from canvas textures as planes in the scene ────
export const textFragment = /* glsl */ `
uniform sampler2D uMap;
uniform float uProgress;   // 0 hidden below its mask → 1 in place
uniform float uOpacity;
uniform vec4 uRect;        // this letter's slice of the line texture: x, y, width, height in uv
varying vec2 vUv;
void main(){
  vec2 uv = uRect.xy + vUv * uRect.zw;
  uv.y += (1.0 - uProgress) * 1.05;      // slide up into place, clipped like a mask
  if (uv.y > 1.0) discard;
  float a = texture2D(uMap, uv).a * uOpacity;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vec3(0.97, 0.96, 0.93) * a, a);
}
`;

// ── adds the bloomed particle layer onto the clean portrait ──────────────
export const CombineShader = {
  uniforms: { tDiffuse: { value: null }, tParticles: { value: null } },
  vertexShader: portraitVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tParticles;
    varying vec2 vUv;
    void main(){
      gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb + texture2D(tParticles, vUv).rgb, 1.0);
    }
  `,
};

// ── film grain (applied after tone/colour output) ────────────────────────
export const GrainShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAmount: { value: 0.055 } },
  vertexShader: portraitVertex,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uAmount;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      float n = hash(vUv * vec2(1931.0, 1087.0) + fract(uTime * 7.31) * 113.0) - 0.5;
      // grain only where there is image, so the background stays pure black
      c.rgb += n * uAmount * smoothstep(0.0, 0.12, lum);
      // gentle lens vignette
      c.rgb *= mix(1.0, smoothstep(1.15, 0.3, length(vUv - 0.5) * 1.35), 0.45);
      gl_FragColor = vec4(max(c.rgb, 0.0), 1.0);
    }
  `,
};
