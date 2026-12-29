// 3D simplex noise: Ashima Arts / Stefan Gustavson (MIT).
export const snoise = /* glsl */ `
vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

export const SPLASHES = 20; // how many can be in the air at once
export const SPLASH_LIFE = 1.4; // seconds until every droplet is back

export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uReveal;
uniform float uSize;
uniform float uPixelRatio;
uniform float uMouseStrength;
uniform vec3 uMouse;
uniform float uBat; // 1 while an image (bat or portrait) is shown
uniform float uFace; // 1 while that image is the portrait
uniform float uFaceSize;
uniform vec4 uSplash[${SPLASHES}]; // x, y, age in seconds, strength (0 = unused)
uniform float uDim;
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec4 aRand;
attribute vec3 aBat; // brightness, tint, drift
attribute vec3 aFace; // the same, for the portrait
attribute float aExtra; // 1 = only used by the portrait
varying float vAlpha;
varying float vAccent;
varying float vTint;

${snoise}

// How far a point is thrown by the splashes: out from each centre in uneven droplets,
// up and then down like water, and back into the picture.
vec3 splash(vec3 at){
  vec3 sum = vec3(0.0);
  for (int i = 0; i < ${SPLASHES}; i++) {
    vec4 s = uSplash[i];
    if (s.w <= 0.0) continue;
    vec2 away = at.xy - s.xy;
    float dist = length(away), reach = 0.4 + 0.45 * s.w;
    if (dist > reach) continue;
    // the burst travels outwards, so points further away jump a moment later
    float life = ${SPLASH_LIFE.toFixed(2)} * (0.6 + 0.3 * aRand.y);
    float x = clamp((s.z - dist * 0.16) / life, 0.0, 1.0);
    float out_ = (1.0 - exp(-x * 11.0)) * (1.0 - x) * (1.0 - x);
    float fall = x * x * (1.0 - x) * (1.0 - x) * 9.0;
    // about half the points only ripple, the rest fly, a few of them far: the picture stays visible underneath
    float power = (0.07 + 2.3 * pow(smoothstep(0.4, 1.0, aRand.w), 2.0)) * smoothstep(reach, reach * 0.25, dist) * s.w;
    vec2 dir = normalize(away + (aRand.yz - 0.5) * 1.1 + 0.0001);
    sum += vec3(dir * out_ + vec2(0.0, out_ * 0.5 - fall * 0.45), out_ * (aRand.z - 0.2) * 1.2) * power;
  }
  float len = length(sum);
  return len > 0.0 ? sum / len * min(len, 1.7) : sum;
}

float easeInOut(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) / 2.0; }

void main(){
  vec3 look = mix(aBat, aFace, uFace);

  // staggered morph between two shapes, with a scatter at mid-flight
  float delay = aRand.x * 0.4;
  float t = easeInOut(clamp((uMorph - delay) / 0.6, 0.0, 1.0));
  vec3 p = mix(aFrom, aTo, t);
  p += (aRand.yzw - 0.5) * sin(t * 3.14159) * 1.4;

  // breathing drift
  float n = snoise(p * 0.55 + uTime * 0.12);
  p += normalize(p + 0.0001) * n * mix(0.09, mix(0.03, 0.018, uFace), uBat);
  p.y += sin(uTime * 0.6 + aRand.x * 6.28) * 0.015;

  // bat: loose dust lifts off the edges, fades and starts again
  float life = fract(uTime * (0.04 + aRand.z * 0.05) + aRand.x);
  float loose = look.z * uBat;
  p += (vec3(aRand.yz - 0.5, aRand.w - 0.5) * vec3(1.5, 1.1, 0.8) + vec3(0.0, 0.25, 0.0)) * life * loose;

  // reveal: grow out of the centre
  p *= mix(0.02, 1.0, smoothstep(aRand.y * 0.5, aRand.y * 0.5 + 0.5, uReveal));

  vec4 world = modelMatrix * vec4(p, 1.0);

  // push points away from the cursor
  vec3 d = world.xyz - uMouse;
  float f = smoothstep(1.3, 0.0, length(d)) * uMouseStrength * (1.0 - uBat);
  world.xyz += normalize(d + 0.0001) * f * 0.55;

  // pictures splash instead
  float wet = 0.0;
  if (uBat > 0.01) {
    vec3 thrown = splash(world.xyz) * uBat;
    world.xyz += thrown;
    wet = smoothstep(0.12, 0.6, length(thrown));
  }

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  // bat points are drawn larger, because the fragment shader keeps the core small and spends the rest on glow
  float size = mix(0.45 + aRand.z * 0.9, (0.85 + look.x * 1.75) * length(modelMatrix[0].xyz), uBat);
  // the portrait's dots scale with the picture, so its tones hold at any window size
  size = mix(uSize * size, uFaceSize * (4.7 + look.x * 3.1 + look.z * 4.0), uFace);
  gl_PointSize = uPixelRatio * size * (1.0 + f * 1.4) / -mv.z;

  float twinkle = 0.78 + 0.22 * sin(uTime * (0.8 + aRand.y * 2.4) + aRand.w * 6.28);
  float bat = (mix(0.25, 0.12, uFace) + look.x * mix(0.6, 0.85, uFace)) * twinkle * uDim * mix(1.0, sin(life * 3.14159) * 1.6, loose);
  vAlpha = mix(0.35 + aRand.w * 0.65, bat, uBat) * smoothstep(0.0, 0.25, uReveal) * mix(1.0, uFace, aExtra);
  if (aExtra > 0.5 && uFace < 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vAccent = max(step(0.985, aRand.z), f) * (1.0 - uBat);
  // tinted dots and loose dust go fully golden yellow, the bright ones stay white
  vTint = clamp(smoothstep(0.2, 0.6, look.y) + look.z + wet * 0.8, 0.0, 1.0);
}
`;

export const fragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec3 uWarm;
uniform vec3 uTint;
uniform float uBat;
varying float vAlpha;
varying float vAccent;
varying float vTint;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float dotA = smoothstep(0.5, 0.1, d);
  float halo = 1.0 - d * 2.0;
  float batA = smoothstep(0.24, 0.1, d) + halo * halo * 0.2;
  vec3 plain = mix(uColor, uAccent, vAccent);
  vec3 bat = mix(uWarm, uTint, vTint);
  gl_FragColor = vec4(mix(plain, bat, uBat), mix(dotA, batA, uBat) * vAlpha);
}
`;
