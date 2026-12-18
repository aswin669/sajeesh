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

export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uReveal;
uniform float uSize;
uniform float uPixelRatio;
uniform float uMouseStrength;
uniform vec3 uMouse;
attribute vec3 aFrom;
attribute vec3 aTo;
attribute vec4 aRand;
varying float vAlpha;
varying float vAccent;

${snoise}

float easeInOut(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) / 2.0; }

void main(){
  // staggered morph between two shapes, with a scatter at mid-flight
  float delay = aRand.x * 0.4;
  float t = easeInOut(clamp((uMorph - delay) / 0.6, 0.0, 1.0));
  vec3 p = mix(aFrom, aTo, t);
  p += (aRand.yzw - 0.5) * sin(t * 3.14159) * 1.4;

  // breathing drift
  float n = snoise(p * 0.55 + uTime * 0.12);
  p += normalize(p + 0.0001) * n * 0.09;
  p.y += sin(uTime * 0.6 + aRand.x * 6.28) * 0.015;

  // reveal: grow out of the centre
  p *= mix(0.02, 1.0, smoothstep(aRand.y * 0.5, aRand.y * 0.5 + 0.5, uReveal));

  vec4 world = modelMatrix * vec4(p, 1.0);

  // push points away from the cursor
  vec3 d = world.xyz - uMouse;
  float f = smoothstep(1.3, 0.0, length(d)) * uMouseStrength;
  world.xyz += normalize(d + 0.0001) * f * 0.55;

  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio * (0.45 + aRand.z * 0.9) * (1.0 + f * 1.4) / -mv.z;

  vAlpha = (0.35 + aRand.w * 0.65) * smoothstep(0.0, 0.25, uReveal);
  vAccent = max(step(0.985, aRand.z), f);
}
`;

export const fragmentShader = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uAccent;
varying float vAlpha;
varying float vAccent;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.1, d) * vAlpha;
  gl_FragColor = vec4(mix(uColor, uAccent, vAccent), a);
}
`;
