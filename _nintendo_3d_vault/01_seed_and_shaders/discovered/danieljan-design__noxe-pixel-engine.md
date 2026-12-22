# danieljan-design/noxe-pixel-engine

- **来源类型**: 扩展检索 (diorama_miniature)
- **仓库 URL**: https://github.com/danieljan-design/noxe-pixel-engine
- **在线 Demo**: https://pixel.noxestudio.com/
- **Stars**: 73
- **最近更新**: 2026-11-08T20:03:07Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 卡通色阶/Toon 着色；风格化水面/岸边白沫；箱庭微缩景观构图
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 4 (美学评分 4 (>=2))
- **仓库描述**: Real-time 3D dioramas rendered as pixel art in the browser, with time of day, weather, procedural sound and 60 fps MP4 export. three.js, no build step.
- **Topics**: isometric, javascript, pixel-art, procedural-generation, threejs, webaudio, webcodecs, webgl
- **技术特征标签**: `HemisphereLight` `DirectionalLight` `ShaderMaterial` `MeshToonMaterial` `onBeforeCompile` `OrthographicCamera` `foam/water/wave` `shadowMap`
- **提取色值常量**: `#EEF2F8` `#8FB4E8` `#FFFFFF` `#000000` `#58C7C4` `#1F548F` `#E9F7FF` `#FFBF6A` `#8FB8FF` `#2A3247`

## 自动技术要点摘要

- 光源配置：检测到 HemisphereLight + DirectionalLight
- 相机与后处理：OrthographicCamera
- 着色器与材质：ShaderMaterial, MeshToonMaterial, onBeforeCompile, foam/water/wave
- 阴影与色调映射：shadowMap
- 色板常量示例：#EEF2F8, #8FB4E8, #FFFFFF, #000000, #58C7C4, #1F548F

## README 摘要

Real-time 3D dioramas rendered as pixel art in the browser. Change the time of day and the weather, press a scene's own buttons, and export the result as a 60 fps MP4 with sound. **Try the live demo**. Best in Chrome or Edge on a computer. Link straight to a scene with `?scene...

## 核心源码片段（共提取 6 个文件）

### 1. `engine/materials.js`

- **原文件链接**: [engine/materials.js](https://github.com/danieljan-design/noxe-pixel-engine/blob/main/engine/materials.js) | **筛选评分**: 5 | **显示行数**: 220/376（已截断）

```js
import * as THREE from 'three';

// Uniforms shared by every engine material. The Environment and the engine write them each frame,
// so time of day, wind, rain, snow, lamps and reflections reach every surface at once.
export const shared = {
  uTime: { value: 0 },
  uWind: { value: new THREE.Vector3(0.85, 0, 0.53) },
  uWindStrength: { value: 0.3 },
  uSnow: { value: 0 },
  uWet: { value: 0 },
  uRain: { value: 0 },
  uCloudShadow: { value: 0 },
  uCloudOffset: { value: new THREE.Vector2() },
  uCloudScale: { value: 0.085 },
  uLamps: { value: 0 },
  uDaylight: { value: 1 },
  uGlint: { value: new THREE.Color(0, 0, 0) },
  uSnowColor: { value: new THREE.Color('#eef2f8') },
  uTexture: { value: 1 },
  // planar reflections (engine.mirror)
  uMirror: { value: null },
  uMirrorMatrix: { value: new THREE.Matrix4() },
  uMirrorOn: { value: 0 },
  uSkyRefl: { value: new THREE.Color('#8fb4e8') },
  // the mirror pass cuts everything under the water line with these (a uniform, so no shader switching)
  uClipOn: { value: 0 },
  uClipY: { value: 0 },
};

function gradient(values) {
  const data = new Uint8Array(values.length * 4);
  values.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(data, values.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

// Toon light ramps, read by N·L from -1 (first value) to 1 (last value). Stepped = pixel-art banding.
export const RAMPS = {
  soft: gradient([0, 0, 0, 150, 205, 255]),
  hard: gradient([0, 0, 0, 190, 255, 255]),
  foliage: gradient([0, 0, 0, 135, 196, 255]),
  flat: gradient([0, 0, 0, 220, 240, 255]),
};

const VERT_HEAD = /* glsl */`
uniform float uTime;
uniform vec3 uWind;
uniform float uWindStrength;
uniform float uWindAmt;
varying vec3 vNxWorld;
varying vec3 vNxWorldNormal;
#ifdef NX_WATER
attribute float aDepth;
varying float vNxDepth;
#endif
`;

const VERT_NORMAL = /* glsl */`
{
  vec3 nxN = objectNormal;
  #ifdef USE_INSTANCING
    nxN = mat3(instanceMatrix) * nxN;
  #endif
  vNxWorldNormal = normalize(mat3(modelMatrix) * nxN);
}
`;

// Replaces three's project_vertex so wind and water motion happen in (unrotated) model space.
const VERT_PROJECT = /* glsl */`
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_BATCHING
  mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
#ifdef NX_WIND
{
  vec3 nxRoot = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  #ifdef USE_INSTANCING
    nxRoot = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
  #endif
  float nxPhase = dot(nxRoot.xz, vec2(0.71, 0.53));
  float nxGust = 0.55 + 0.45 * sin(uTime * 0.9 + nxPhase * 0.35);
  float nxWave = sin(uTime * 2.3 + nxPhase) * 0.6 + sin(uTime * 4.1 + nxPhase * 1.9) * 0.25;
  float nxBend = uWindAmt * max(position.y, 0.0) * (0.25 + uWindStrength * 1.4) * (nxGust + nxWave * 0.5);
  mvPosition.xz += normalize(uWind.xz + 1e-4) * nxBend;
}
#endif
#ifdef NX_WATER
  mvPosition.y += (sin(uTime * 1.1 + mvPosition.x * 0.9 + mvPosition.z * 0.5) + sin(uTime * 1.7 - mvPosition.z * 1.3)) * 0.0175;
  vNxDepth = aDepth;
#endif
vNxWorld = (modelMatrix * mvPosition).xyz;
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

const FRAG_HEAD = /* glsl */`
uniform float uTime;
uniform float uSnow;
uniform float uWet;
uniform float uRain;
uniform float uCloudShadow;
uniform vec2 uCloudOffset;
uniform float uCloudScale;
uniform float uLamps;
uniform vec3 uGlint;
uniform vec3 uSnowColor;
uniform float uTexture;
uniform float uNoiseAmt;
uniform float uNoiseScale;
uniform float uSnowAffect;
uniform float uWetAffect;
uniform float uGlow;
uniform float uClipOn;
uniform float uClipY;
varying vec3 vNxWorld;
varying vec3 vNxWorldNormal;
layout(location = 1) out highp vec4 gNormal;
#ifdef NX_WATER
uniform vec3 uShallow;
uniform vec3 uDeep;
uniform vec3 uFoam;
uniform float uDeepAt;
varying float vNxDepth;
#endif
#ifdef NX_MIRROR
uniform sampler2D uMirror;
uniform mat4 uMirrorMatrix;
uniform float uMirrorOn;
uniform vec3 uSkyRefl;
uniform float uReflect;
uniform float uReflectWet;
uniform float uPuddles;
#endif
#ifdef NX_WINDOWS
uniform vec2 uWinSize;
uniform vec2 uWinOffset;
uniform vec2 uWinFrac;
uniform float uWinBase;
uniform float uWinTop;
uniform float uWinLit;
uniform vec3 uWinWarm;
uniform vec3 uWinCool;
uniform vec3 uWinGlass;
float nxWinOn = 0.0;
vec3 nxWinCol = vec3(0.0);
#endif
float nxHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nxNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(nxHash(i), nxHash(i + vec3(1, 0, 0)), f.x), mix(nxHash(i + vec3(0, 1, 0)), nxHash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(nxHash(i + vec3(0, 0, 1)), nxHash(i + vec3(1, 0, 1)), f.x), mix(nxHash(i + vec3(0, 1, 1)), nxHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float nxFbm(vec2 p) { return nxNoise(vec3(p, 1.7)) * 0.55 + nxNoise(vec3(p * 2.1, 4.3)) * 0.3 + nxNoise(vec3(p * 4.3, 9.1)) * 0.15; }
`;

const FRAG_SURFACE = /* glsl */`
if (uClipOn > 0.5 && vNxWorld.y < uClipY) discard;
{
  float nxA = nxNoise(vNxWorld * uNoiseScale);
  float nxB = nxNoise(vNxWorld * uNoiseScale * 2.9 + 7.3);
  diffuseColor.rgb *= 1.0 + ((nxA * 0.6 + nxB * 0.4) - 0.5) * uNoiseAmt * uTexture;
#ifdef NX_WATER
  float nxD = clamp(vNxDepth / uDeepAt, 0.0, 1.0);
  vec3 nxW = mix(uShallow, uDeep, smoothstep(0.0, 1.0, nxD));
  float nxWave = nxNoise(vec3(vNxWorld.xz * vec2(0.8, 1.6) + vec2(uTime * 0.18, uTime * 0.05), uTime * 0.12));
  nxW *= 1.0 + step(0.66, nxWave) * 0.16 - step(nxWave, 0.3) * 0.08;
  float nxShore = 0.16 + 0.06 * sin(uTime * 1.4 + vNxWorld.x * 2.1 + vNxWorld.z * 1.3);
  float nxFoam = 1.0 - smoothstep(nxShore * 0.45, nxShore, vNxDepth);
  vec2 nxCell = floor(vNxWorld.xz * 1.6);
  vec2 nxLocal = fract(vNxWorld.xz * 1.6) - 0.5;
  float nxSeed = nxHash(vec3(nxCell, 3.1));
  float nxT = fract(uTime * 0.9 + nxSeed);
  vec2 nxC = (vec2(nxHash(vec3(nxCell, 5.0)), nxHash(vec3(nxCell, 8.0))) - 0.5) * 0.4;
  float nxR = abs(length(nxLocal - nxC) - nxT * 0.4);
  float nxRing = (1.0 - smoothstep(0.0, 0.05, nxR)) * (1.0 - nxT) * step(nxSeed, uRain * 1.2) * uRain;
  nxW = mix(nxW, uFoam, clamp(nxFoam * 0.9 + nxRing * 0.7, 0.0, 1.0));
  diffuseColor.rgb = nxW;
  diffuseColor.a *= mix(0.7, 0.94, smoothstep(0.0, 0.7, vNxDepth));
#endif
#ifdef NX_WINDOWS
  {
    vec3 wn = vNxWorldNormal;
    if (abs(wn.y) < 0.4 && vNxWorld.y > uWinBase && vNxWorld.y < uWinTop) {
      float hc = abs(wn.x) > abs(wn.z) ? vNxWorld.z - uWinOffset.y : vNxWorld.x - uWinOffset.x;
      vec2 g = vec2(hc, vNxWorld.y - uWinBase) / uWinSize;
      vec2 cell = floor(g);
      vec2 f = fract(g) - 0.5;
      if (abs(f.x) < uWinFrac.x * 0.5 && abs(f.y) < uWinFrac.y * 0.5) {
        float face = floor(dot(wn, vec3(1.0, 0.0, 2.0)) + 0.5);
        float id = nxHash(vec3(cell, face + 17.0));
        float id2 = nxHash(vec3(cell.yx, face + 31.0));
        diffuseColor.rgb = uWinGlass;
        nxWinOn = step(id, uWinLit) * smoothstep(id * 0.95, id * 0.95 + 0.05, uLamps * uWinLit + 0.001);
        nxWinCol = id2 < 0.16 ? uWinCool * (0.7 + 0.3 * sin(uTime * (6.0 + id * 9.0) + id * 40.0)) : uWinWarm * (0.8 + 0.35 * id2);
      }
    }
  }
#endif
  float nxWet = uWet * uWetAffect;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * diffuseColor.rgb * 1.5, nxWet * 0.3);
  diffuseColor.rgb *= 1.0 - 0.25 * nxWet;
  float nxUp = clamp(vNxWorldNormal.y, 0.0, 1.0) * (0.45 + 0.55 * nxA);
  float nxCover = uSnow * uSnowAffect;
  float nxSnowMask = smoothstep(1.0 - nxCover, 1.05 - nxCover, nxUp);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSnowColor * (0.93 + 0.1 * nxB), nxSnowMask);
}
`;

const FRAG_EMISSIVE = /* glsl */`
#ifdef NX_LAMP
  totalEmissiveRadiance *= uLamps;
#endif
#ifdef NX_WINDOWS
  totalEmissiveRadiance += nxWinCol * nxWinOn;
```

### 2. `engine/shaders.js`

- **原文件链接**: [engine/shaders.js](https://github.com/danieljan-design/noxe-pixel-engine/blob/main/engine/shaders.js) | **筛选评分**: 5 | **显示行数**: 220/242（已截断）

```js
// Post passes. Everything runs at the low "pixel" resolution, then gets blown up with nearest sampling.

export const FULLSCREEN_VERT = /* glsl */`
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

// 2x downsample of the HDR scene, keeping only what is brighter than the threshold (lamps, fireflies).
export const BRIGHT_FRAG = /* glsl */`
uniform sampler2D tColor;
uniform vec2 uSrc;
uniform float uThreshold;
void main() {
  ivec2 m = ivec2(uSrc) - 1;
  ivec2 p = ivec2(gl_FragCoord.xy) * 2;
  vec3 c = texelFetch(tColor, min(p, m), 0).rgb
         + texelFetch(tColor, min(p + ivec2(1, 0), m), 0).rgb
         + texelFetch(tColor, min(p + ivec2(0, 1), m), 0).rgb
         + texelFetch(tColor, min(p + ivec2(1, 1), m), 0).rgb;
  c *= 0.25;
  float l = max(c.r, max(c.g, c.b));
  c *= max(l - uThreshold, 0.0) / max(l, 1e-4);
  gl_FragColor = vec4(c, 1.0);
}
`;

export const BLUR_FRAG = /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uDir;
uniform vec2 uSize;
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 px = uDir / uSize;
  vec3 c = texture(tSrc, uv).rgb * 0.2270270270;
  c += texture(tSrc, uv + px * 1.3846153846).rgb * 0.3162162162;
  c += texture(tSrc, uv - px * 1.3846153846).rgb * 0.3162162162;
  c += texture(tSrc, uv + px * 3.2307692308).rgb * 0.0702702703;
  c += texture(tSrc, uv - px * 3.2307692308).rgb * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}
`;

export const DOWN_FRAG = /* glsl */`
uniform sampler2D tSrc;
uniform vec2 uSize;
void main() { gl_FragColor = vec4(texture(tSrc, gl_FragCoord.xy / uSize).rgb, 1.0); }
`;

// The pixel-art pass: sky, outlines (depth) and edge highlights (normals), glow, fog,
// tone and grade, then colour quantising with an ordered dither.
export const COMPOSITE_FRAG = /* glsl */`
uniform sampler2D tColor;
uniform sampler2D tNormal;
uniform sampler2D tDepth;
uniform sampler2D tBloomA;
uniform sampler2D tBloomB;
uniform vec2 uRes;
uniform float uDepthRange;
uniform float uOutline;
uniform float uHighlight;
uniform float uEdge;
uniform float uBloom;
uniform vec3 uSkyTop;
uniform vec3 uSkyBottom;
uniform float uStars;
uniform float uTime;
uniform float uFog;
uniform vec3 uFogColor;
uniform float uFlash;
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform vec3 uTint;
uniform float uVignette;
uniform int uMode;
uniform float uLevels;
uniform float uDither;
uniform vec3 uPalLab[48];
uniform vec3 uPalRgb[48];
uniform int uPalSize;
uniform float uMilky;
uniform float uAurora;
uniform float uMoon;
uniform vec2 uMoonPos;

float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n2(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y);
}

float depthAt(ivec2 p) { return texelFetch(tDepth, clamp(p, ivec2(0), ivec2(uRes) - 1), 0).r; }
vec4 normalAt(ivec2 p) {
  vec4 n = texelFetch(tNormal, clamp(p, ivec2(0), ivec2(uRes) - 1), 0);
  return vec4(n.xyz * 2.0 - 1.0, n.a);
}
float bayer(ivec2 p) {
  const float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (m[(p.y & 3) * 4 + (p.x & 3)] + 0.5) / 16.0;
}
// Outline on the nearer pixel wherever a neighbour is much farther away.
float depthEdge(ivec2 p, float d) {
  float s = max(depthAt(p + ivec2(1, 0)) - d, 0.0) + max(depthAt(p - ivec2(1, 0)) - d, 0.0)
          + max(depthAt(p + ivec2(0, 1)) - d, 0.0) + max(depthAt(p - ivec2(0, 1)) - d, 0.0);
  s *= uDepthRange;
  return floor(smoothstep(uEdge, uEdge * 2.0, s) * 2.0) / 2.0;
}
// Highlight on convex creases (roof ridges, terrace lips), only on the shallower side.
float normalEdgeOne(ivec2 q, float d, vec3 n) {
  vec4 m = normalAt(q);
  if (m.a < 0.5) return 0.0;
  float dd = (depthAt(q) - d) * uDepthRange;
  float ni = smoothstep(-0.01, 0.01, dot(n - m.xyz, vec3(1.0)));
  float di = step(-0.02, dd);
  return (1.0 - dot(n, m.xyz)) * di * ni;
}
float normalEdge(ivec2 p, float d, vec3 n) {
  float s = normalEdgeOne(p + ivec2(1, 0), d, n) + normalEdgeOne(p - ivec2(1, 0), d, n)
          + normalEdgeOne(p + ivec2(0, 1), d, n) + normalEdgeOne(p - ivec2(0, 1), d, n);
  return step(0.1, s);
}
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 toOklab(vec3 srgb) {
  vec3 c = toLinear(srgb);
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0); m = pow(max(m, 0.0), 1.0 / 3.0); s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
              1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
              0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
}
vec3 paletteMap(vec3 c, float b) {
  vec3 lab = toOklab(c);
  float d1 = 1e9; float d2 = 1e9; int i1 = 0; int i2 = 0;
  for (int i = 0; i < 48; i++) {
    if (i >= uPalSize) break;
    vec3 e = lab - uPalLab[i];
    e.x *= 1.5;
    float dd = dot(e, e);
    if (dd < d1) { d2 = d1; i2 = i1; d1 = dd; i1 = i; }
    else if (dd < d2) { d2 = dd; i2 = i; }
  }
  float a = sqrt(d1);
  float r = a / (a + sqrt(d2) + 1e-6);
  return (b < r * uDither) ? uPalRgb[i2] : uPalRgb[i1];
}
vec3 sky(vec2 uv, ivec2 p) {
  vec3 c = mix(uSkyBottom, uSkyTop, smoothstep(0.0, 1.0, uv.y));
  vec2 fp = vec2(p);
  vec2 q = uv - 0.5;
  q.x *= uRes.x / uRes.y;
  // Milky Way: a soft dithered band of dust and extra stars, lower left to upper right
  float band = 0.0;
  if (uMilky > 0.0) {
    float d = abs(dot(q, normalize(vec2(-0.6, 1.0))) - 0.06 + 0.03 * sin(q.x * 4.0));
    band = exp(-d * d / 0.014) * uMilky;
    float dust = n2(fp * 0.05) * 0.6 + n2(fp * 0.13 + 7.0) * 0.4;
    float lane = smoothstep(0.35, 0.65, n2(fp * 0.035 + 21.0));
    c += mix(vec3(0.22, 0.18, 0.42), vec3(0.45, 0.32, 0.5), dust) * band * dust * (0.55 + 0.45 * lane) * 0.5;
  }
  float h = h2(fp);
  float starCut = 0.9955 - band * 0.02;
  if (h > starCut) {
    float tw = 0.55 + 0.45 * sin(uTime * (1.3 + fract(h * 91.0) * 3.0) + h * 300.0);
    c += vec3(0.85, 0.9, 1.0) * uStars * tw * smoothstep(0.15, 0.75, uv.y) * 1.4;
  }
  // aurora: wavy curtains with vertical rays, green into violet
  if (uAurora > 0.0) {
    float base = 0.6 + 0.07 * sin(uv.x * 5.0 + uTime * 0.22) + 0.035 * sin(uv.x * 13.0 - uTime * 0.55);
    float hh = uv.y - base;
    float rays = 0.45 + 0.55 * n2(vec2(uv.x * 70.0 + uTime * 0.9, uTime * 0.2));
    float curtain = smoothstep(-0.015, 0.0, hh) * (1.0 - smoothstep(0.0, 0.24, hh)) * rays;
    curtain *= 0.6 + 0.4 * sin(uv.x * 9.0 - uTime * 0.4);
    vec3 ac = mix(vec3(0.12, 1.0, 0.5), vec3(0.55, 0.22, 0.95), smoothstep(0.03, 0.2, hh));
    c += ac * curtain * uAurora * 0.95;
  }
  // moon: a cratered disc with a halo
  if (uMoon > 0.0) {
    vec2 mp = uMoonPos * uRes;
    float r = max(5.0, uRes.y * 0.03);
    float d = length(fp + 0.5 - mp);
    if (d < r) {
      float crater = step(0.7, h2(floor((fp - mp) / 2.0) + 11.0)) * step(d, r - 1.5);
      float limb = smoothstep(r - 2.0, r, d);
      c = mix(c, vec3(1.0, 0.96, 0.86) * (1.35 - crater * 0.3 - limb * 0.2), uMoon);
    } else {
      c += vec3(0.45, 0.5, 0.75) * uMoon * 0.3 * exp(-(d - r) / (r * 0.8));
    }
  }
  return c;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 uv = (vec2(p) + 0.5) / uRes;
  vec4 sc = texelFetch(tColor, p, 0);
  vec3 c = sc.rgb;
  float d = depthAt(p);
  bool bg = d >= 0.99999;
  if (bg) {
    // effects (snow, smoke, sparks, fireworks) drawn over empty sky keep their colour
    c = sky(uv, p) * (1.0 - clamp(sc.a, 0.0, 1.0)) + sc.rgb;
  } else {
    vec4 n = normalAt(p);
    float de = uOutline > 0.0 ? depthEdge(p, d) : 0.0;
    float ne = (uHighlight > 0.0 && n.a > 0.5) ? normalEdge(p, d, n.xyz) : 0.0;
    c *= de > 0.0 ? (1.0 - uOutline * de) : (1.0 + uHighlight * ne);
  }
  c += uBloom * (texture(tBloomA, uv).rgb + texture(tBloomB, uv).rgb * 0.85);
  c = mix(c, uFogColor, uFog * (bg ? 0.85 : (0.16 + 0.62 * uv.y)));
  c += uFlash * (bg ? vec3(0.9, 0.95, 1.1) : vec3(0.35, 0.38, 0.45));
  c = 1.0 - exp(-max(c, 0.0) * uExposure);
  c = toSRGB(c) * uTint;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, uSaturation);
  c = (c - 0.5) * uContrast + 0.5;
  vec2 q = uv - 0.5;
  q.x *= uRes.x / uRes.y;
  c *= 1.0 - uVignette * smoothstep(0.45, 1.05, length(q));
  c = clamp(c, 0.0, 1.0);
```

### 3. `app.js`

- **原文件链接**: [app.js](https://github.com/danieljan-design/noxe-pixel-engine/blob/main/app.js) | **筛选评分**: 2 | **显示行数**: 220/898（已截断）

```js
import * as THREE from 'three';
import GUI from 'lil-gui';
import { PixelEngine, defaultLook, LOOK_PRESETS, QUANTIZE } from './engine/pixel-engine.js';
import { Environment, TIME_PRESETS, WEATHER } from './engine/environment.js';
import { Ambience } from './engine/audio.js';
import { PALETTES } from './engine/palettes.js';
import { Recorder, download, stamp, toStandardMp4 } from './engine/recorder.js';
import { renderClip } from './engine/exporter.js';
import { disposeTree } from './scenes/kit.js';
import Cove from './scenes/cove.js';
import Streetcar from './scenes/streetcar.js';
import Studio from './scenes/studio.js';
import Ferry from './scenes/ferry.js';
import Campsite from './scenes/campsite.js';
import Lookout from './scenes/lookout.js';
import Motel from './scenes/motel.js';
import Alpine from './scenes/alpine.js';

const SCENES = { Streetcar, Studio, Ferry, Campsite, Lookout, Motel, Alpine, Cove };
// Local-only scenes: scenes/private/ is git-ignored and never published. Its index.js may export
// { scenes: { Name: def }, clips: { Name: storyboard } }. Only tried on localhost, so the public demo never asks for it.
let LOCAL = null;
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
  try {
    LOCAL = await import('./scenes/private/index.js');
    Object.assign(SCENES, LOCAL.scenes || {});
  } catch (e) {
    console.info('No local scenes loaded', e?.message || e);
  }
}
const params = new URLSearchParams(location.search);
// ?scene=Name opens a scene, ?clean=1 ignores and never writes saved settings (for testing)
const CLEAN = params.has('clean');
const STAGES = {
  '16:9 · 1920×1080': [1920, 1080],
  '4:5 · 1080×1350': [1080, 1350],
  '1:1 · 1080×1080': [1080, 1080],
  '9:16 · 1080×1920': [1080, 1920],
};
const STORE = 'noxe-pixel-engine/v1';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------------------------------------------------------------- state
const app = { scene: 'Alpine', stage: '16:9 · 1920×1080', paused: false, timeScale: 1, recordSeconds: 12, sound: false, volume: 0.6, hud: true, cursor: false, panel: true, clipSound: true };
const store = { looks: {}, views: {} };
try {
  const saved = CLEAN ? null : JSON.parse(localStorage.getItem(STORE) || 'null');
  if (saved) {
    Object.assign(app, saved.app || {}, { paused: false, sound: false });
    Object.assign(store, { looks: saved.looks || {}, views: saved.views || {} });
  }
} catch (e) { /* ignore */ }
if (params.get('scene') && SCENES[params.get('scene')]) app.scene = params.get('scene');
if (!SCENES[app.scene]) app.scene = Object.keys(SCENES)[0];
if (!STAGES[app.stage]) app.stage = Object.keys(STAGES)[0];
const save = () => { if (!CLEAN) localStorage.setItem(STORE, JSON.stringify({ app, ...store })); };

const stageEl = document.getElementById('stage');
const canvas = document.getElementById('c');
const engine = new PixelEngine(canvas);
const env = new Environment();
const audio = new Ambience();
const recorder = new Recorder();
env.onThunder = (delay, power) => audio.thunder(delay, power);
audio.setVolume(app.volume);

// ---------------------------------------------------------------- stage
// phones and narrow windows: the stage takes the full width and the panel floats over it, folded
const narrow = () => window.innerWidth < 900;
// touch screens in portrait get the full-screen layout: the scene fills the screen and the controls float at the
// bottom (?phone=1 forces it, for testing on a computer)
const COARSE = window.matchMedia('(pointer: coarse)');
const phone = () => (COARSE.matches || params.has('phone')) && window.innerWidth < 900 && window.innerHeight > window.innerWidth;
let phoneMode = false;
// the diorama sits a little high, clear of the control bar
const PHONE = { fill: 0.92, fillY: 0.62, lift: 0.08 };
function fitPhone() {
  const vw = window.innerWidth, vh = window.innerHeight, dpr = Math.min(3, window.devicePixelRatio || 1);
  // about one art pixel per CSS pixel: the same detail as the square and portrait exports
  const ps = Math.max(2, Math.round(dpr));
  const w = Math.round((vw * dpr) / ps) * ps, h = Math.round((vh * dpr) / ps) * ps;
  if (!phoneMode) {
    phoneMode = true;
    document.body.classList.add('phone');
  }
  Object.assign(stageEl.style, { width: `${vw}px`, height: `${vh}px`, marginRight: '0' });
  if (engine.out.w !== w || engine.out.h !== h) engine.setOutput(w, h);
  if (engine.look.pixelSize !== ps) {
    engine.look.pixelSize = ps;
    engine.applyLook();
  }
  if (world) {
    resetView(store.views[app.scene]);
    fitView(PHONE, 'phone');
  }
  fitHud();
}
function leavePhone() {
  phoneMode = false;
  document.body.classList.remove('phone', 'menu-open');
  engine.setOutput(...STAGES[app.stage]);
  engine.look.pixelSize = { ...defaultLook(), ...(def?.look || {}), ...(store.looks[app.scene] || {}) }.pixelSize;
  engine.applyLook();
  if (def) resetView(store.views[app.scene]);
}
function fitStage() {
  if (phone()) return fitPhone();
  if (phoneMode) leavePhone();
  const [w, h] = STAGES[app.stage];
  const panelW = app.panel && gui && !narrow() ? 300 : 0;
  const pad = narrow() ? 12 : 40;
  const aw = window.innerWidth - panelW - pad, ah = window.innerHeight - pad;
  const s = Math.min(aw / w, ah / h);
  stageEl.style.width = `${Math.floor(w * s)}px`;
  stageEl.style.height = `${Math.floor(h * s)}px`;
  stageEl.style.marginRight = `${panelW}px`;
  fitHud();
}
// the control bar scales down to fit narrow stages (it never grows past its CSS size)
function fitHud() {
  const hud = document.getElementById('hud');
  if (!hud) return;
  if (phoneMode) {
    hud.style.transform = 'none';
    return;
  }
  hud.style.transform = 'translateX(-50%)';
  const k = Math.min(1, (stageEl.clientWidth * 0.94) / Math.max(1, hud.scrollWidth));
  hud.style.transformOrigin = '50% 100%';
  hud.style.transform = `translateX(-50%) scale(${k})`;
}
document.fonts?.ready?.then(() => fitHud());
function applyStage() {
  const [w, h] = STAGES[app.stage];
  engine.setOutput(w, h);
  fitStage();
  save();
}
window.addEventListener('resize', fitStage);

// ---------------------------------------------------------------- scenes
let hudState = '';
let world = null;
let scene3d = null;
let def = null;

function loadScene(name) {
  if (scene3d) {
    world?.dispose?.();
    disposeTree(world.root);
  }
  app.scene = name;
  def = SCENES[name];
  scene3d = new THREE.Scene();
  env.auroraOn = false;
  env.lampsOverride = null;
  env.sky = { milky: 0, aurora: 0, moon: 0.9, moonPos: [0.82, 0.8], ...(def.sky || {}) };
  if (def.wind) env.windDir.set(def.wind[0], def.wind[1]).normalize();
  world = def.create({ engine, env, audio });
  scene3d.add(world.root);
  env.attach(scene3d, world.info);
  engine.mirror = def.mirror ? { ...def.mirror } : null;
  engine.prepareScene(scene3d);
  audio.loopLevels = {};
  if (audio.loops) for (const L of Object.values(audio.loops)) L.gain.gain.value = 0;
  Object.assign(engine.look, defaultLook(), def.look || {}, store.looks[name] || {});
  engine.applyLook();
  resetView(store.views[name]);
  env.setHour(def.env?.hour ?? 10);
  env.setWeather(def.env?.weather ?? 'clear', true);
  audio.scene = def.audio || {};
  buildGUI();
  buildActions();
  hudState = '';
  save();
}

function resetView(saved) {
  const v = def.view || {};
  Object.assign(engine.view, { size: v.size ?? 16, azimuth: v.azimuth ?? 45, elevation: v.elevation ?? 30, zoom: 1 }, saved || {});
  engine.view.target.fromArray(v.target || [0, 0, 0]);
}

const lookChanged = () => {
  engine.applyLook();
  const base = { ...defaultLook(), ...(def.look || {}) };
  const diff = {};
  for (const k in engine.look) if (engine.look[k] !== base[k]) diff[k] = engine.look[k];
  store.looks[app.scene] = diff;
  save();
};
const viewChanged = () => {
  if (phoneMode) return;
  const { azimuth, elevation, size } = engine.view;
  store.views[app.scene] = { azimuth, elevation, size };
  save();
};

// ---------------------------------------------------------------- time / weather / sound
const setTime = (name) => { logTake('time', name); env.goToHour(TIME_PRESETS[name]); };
const setWeather = (name) => { logTake('weather', name); env.setWeather(name); };
const toggleCycle = () => { env.cycle = !env.cycle; logTake('cycle', env.cycle); };
async function setSound(on) {
  app.sound = on;
  if (on) await audio.start();
  else audio.stop();
  save();
}
const timeName = (h) => (h >= 5 && h < 8.5 ? 'dawn' : h >= 8.5 && h < 17.5 ? 'day' : h >= 17.5 && h < 20.5 ? 'dusk' : 'night');

// ---------------------------------------------------------------- export
let pendingPNG = false;
const recEl = document.getElementById('rec');
const toastEl = document.getElementById('toast');
let toastTimer = 0;
function toast(msg, ms = 2200) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), ms);
```

### 4. `engine/audio.js`

- **原文件链接**: [engine/audio.js](https://github.com/danieljan-design/noxe-pixel-engine/blob/main/engine/audio.js) | **筛选评分**: 1 | **显示行数**: 220/679（已截断）

```js
// Procedural ambience, all synthesised (no sound files): wind, rain, water, birds by day,
// crickets by night, thunder after lightning, a foghorn in fog. Follows the Environment.
// Scenes add their own with audio.play(name) and audio.setLoop(name, level).
// Routed to the speakers and to a stream the recorder can capture.

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

function tone(a, t, { type = 'sine', curve, dur, gain = 0.1, attack = 0.02, release, dest, vibrato }) {
  const ctx = a.ctx;
  const o = ctx.createOscillator();
  o.type = type;
  const [f0, ...rest] = curve;
  o.frequency.setValueAtTime(f0[0], t);
  for (const [f, at] of rest) o.frequency.linearRampToValueAtTime(f, t + at);
  if (vibrato) {
    const l = ctx.createOscillator();
    l.frequency.value = vibrato[0];
    const lg = ctx.createGain();
    lg.gain.value = vibrato[1];
    l.connect(lg);
    lg.connect(o.frequency);
    l.start(t);
    l.stop(t + dur + 0.1);
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.setValueAtTime(gain, t + Math.max(attack, dur - (release ?? dur * 0.3)));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(dest || a.master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const VOICES = {
  bell(a, t, o) {
    const f = 1250 * (o.pitch ?? 1);
    for (const s of [0, 0.3]) {
      for (const [p, v] of [[1, 0.16], [2.76, 0.06], [5.4, 0.025], [0.5, 0.05]]) {
        const osc = a.ctx.createOscillator();
        const g = a.ctx.createGain();
        osc.frequency.value = f * p;
        g.gain.setValueAtTime(0.0001, t + s);
        g.gain.exponentialRampToValueAtTime(v * (o.gain ?? 1), t + s + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + s + 1.3);
        osc.connect(g);
        g.connect(a.master);
        osc.start(t + s);
        osc.stop(t + s + 1.4);
      }
    }
  },
  horn(a, t, o) {
    const p = o.pitch ?? 1, dur = o.dur ?? 2.2;
    const f = a.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 650;
    const g = a.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.13 * (o.gain ?? 1), t + 0.14);
    g.gain.setValueAtTime(0.13 * (o.gain ?? 1), t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
    f.connect(g);
    g.connect(a._echo(0.42, 0.3, 0.35));
    for (const hz of [110, 138.6, 165]) {
      const osc = a.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = hz * p;
      osc.connect(f);
      osc.start(t);
      osc.stop(t + dur + 0.7);
    }
  },
  loon(a, t) {
    const dest = a._echo(0.38, 0.42, 0.5);
    tone(a, t, { curve: [[600, 0], [980, 0.45], [930, 1.1], [1180, 1.6], [1120, 2.2], [720, 2.9]], dur: 3.0, gain: 0.1, attack: 0.15, release: 0.5, vibrato: [5.5, 14], dest });
  },
  boom(a, t, o) {
    const p = o.power ?? 1;
    tone(a, t, { curve: [[72, 0], [30, 0.6]], dur: 0.9, gain: 0.9 * p, attack: 0.005, release: 0.85 });
    a._burst(t, 1.6, { buf: a.brown, type: 'lowpass', freq: 520, gain: 0.7 * p });
    for (let i = 0; i < 36; i++) a._burst(t + 0.5 + Math.random() * 1.3, 0.012, { freq: 3200 + Math.random() * 3000, q: 1, gain: (0.04 + Math.random() * 0.12) * p });
  },
  whoosh(a, t, o) {
    const d = o.dur ?? 2.6;
    const ctx = a.ctx;
    const s = ctx.createBufferSource();
    s.buffer = a.pink;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(260, t);
    f.frequency.linearRampToValueAtTime(950, t + d * 0.5);
    f.frequency.linearRampToValueAtTime(300, t + d);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.4 * (o.gain ?? 1), t + d * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(a.master);
    s.start(t, Math.random());
    s.stop(t + d + 0.05);
  },
  typing(a, t) {
    let s = 0;
    const n = 6 + Math.floor(Math.random() * 9);
    for (let i = 0; i < n; i++) {
      a._burst(t + s, 0.012, { type: 'highpass', freq: 1800, gain: 0.07 + Math.random() * 0.05 });
      s += 0.06 + Math.random() * 0.12;
    }
  },
  tick(a, t) { a._burst(t, 0.006, { freq: 3200, q: 4, gain: 0.12 }); },
  eagle(a, t) {
    const dest = a._echo(0.5, 0.33, 0.4);
    tone(a, t, { type: 'triangle', curve: [[2900, 0], [2500, 0.15], [3100, 0.4], [2000, 1.1]], dur: 1.2, gain: 0.05, attack: 0.04, release: 0.4, vibrato: [9, 60], dest });
  },
  coyote(a, t) {
    const dest = a._echo(0.55, 0.35, 0.45);
    tone(a, t, { curve: [[420, 0], [880, 1.0], [760, 2.4]], dur: 2.5, gain: 0.07, attack: 0.2, release: 0.6, vibrato: [6, 18], dest });
    tone(a, t + 0.7, { curve: [[560, 0], [1050, 0.9], [900, 2.0]], dur: 2.1, gain: 0.05, attack: 0.2, release: 0.5, vibrato: [7, 22], dest });
    for (let i = 0; i < 3; i++) tone(a, t + 2.5 + i * 0.18, { curve: [[900, 0], [1300, 0.1]], dur: 0.13, gain: 0.05, attack: 0.01, release: 0.06, dest });
  },
  gull(a, t) {
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      const s = t + i * 0.32;
      tone(a, s, { type: 'triangle', curve: [[1900, 0], [1250, 0.22]], dur: 0.26, gain: 0.05, attack: 0.02, release: 0.12 });
      tone(a, s, { curve: [[3800, 0], [2500, 0.22]], dur: 0.24, gain: 0.015, attack: 0.02, release: 0.1 });
    }
  },
  rumble(a, t, o) {
    const d = o.dur ?? 4;
    const ctx = a.ctx;
    const s = ctx.createBufferSource();
    s.buffer = a.brown;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 150;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.8 * (o.gain ?? 1), t + d * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(a.master);
    s.start(t, Math.random());
    s.stop(t + d + 0.05);
    for (let k = 0.2; k < d - 0.3; k += 0.19) a._burst(t + k, 0.03, { freq: 1100, q: 3, gain: 0.04 * Math.sin((k / d) * Math.PI) * (o.gain ?? 1) });
  },
  spark(a, t) {
    for (let i = 0; i < 3; i++) a._burst(t + i * 0.04 + Math.random() * 0.03, 0.02, { type: 'highpass', freq: 2600, gain: 0.12 });
    tone(a, t, { type: 'square', curve: [[2800, 0], [1900, 0.08]], dur: 0.09, gain: 0.015, attack: 0.002, release: 0.05 });
  },
  owl(a, t) {
    for (const [s, f] of [[0, 330], [0.6, 320], [0.85, 325]]) tone(a, t + s, { curve: [[f, 0], [f * 0.97, 0.3]], dur: 0.38, gain: 0.08, attack: 0.06, release: 0.2 });
  },
  chord(a, t, o) {
    const dur = o.dur ?? 3;
    for (const n of o.notes || [60, 64, 67]) {
      const f = mtof(n);
      for (const [mult, lvl, det] of [[1, 1, -3], [1, 0.6, 4], [2, 0.12, 0]]) {
        const osc = a.ctx.createOscillator();
        osc.type = mult === 2 ? 'triangle' : 'sine';
        osc.frequency.value = f * mult;
        osc.detune.value = det;
        const g = a.ctx.createGain();
        const peak = (o.gain ?? 0.05) * lvl;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
        g.gain.exponentialRampToValueAtTime(peak * 0.45, t + 0.7);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g);
        g.connect(o.dest || a.master);
        osc.start(t);
        osc.stop(t + dur + 0.05);
      }
    }
    // soft bass an octave under the root
    tone(a, t, { curve: [[mtof((o.notes || [48])[0] - 12), 0]], dur, gain: (o.gain ?? 0.05) * 1.6, attack: 0.03, release: dur * 0.5, dest: o.dest });
  },
};

export class Ambience {
  constructor() {
    this.ctx = null;
    this.on = false;
    this.volume = 0.6;
    this.scene = {};
    this._acc = 0;
    this.birdTimer = 1;
    this.cricketTimer = 0.5;
    this.hornTimer = 4;
  }

  get stream() {
    return this.dest ? this.dest.stream : null;
  }

  /** Audio clock. Offline renders drive it from the simulation instead of the hardware. */
  now() {
    return this._clock ?? this.ctx.currentTime;
  }

  /**
   * Offline rendering for clip export: everything the scene plays or loops is scheduled on an
   * OfflineAudioContext while the export steps the world; set audio._clock to the clip time before
   * each update. endOffline() renders and returns the AudioBuffer, then the live graph comes back.
   */
  beginOffline(seconds, sampleRate = 48000) {
    const keys = ['ctx', 'master', 'dest', 'white', 'brown', 'pink', 'wind', 'rain', 'rainLow', 'water', 'waterSwell', 'birdBus', 'bugBus', 'loops', 'lofiBus', 'roofBus', 'dripTimer', 'on', '_acc', 'birdTimer', 'cricketTimer', 'hornTimer', '_clock', '_offline'];
    this._live = Object.fromEntries(keys.map((k) => [k, this[k]]));
    this.loops = {};
    this.lofiBus = null;
    this.roofBus = null;
    this._acc = 0;
    this._offline = true;
    this._clock = 0;
    this._build(new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate));
```

### 5. `engine/environment.js`

- **原文件链接**: [engine/environment.js](https://github.com/danieljan-design/noxe-pixel-engine/blob/main/engine/environment.js) | **筛选评分**: 1 | **显示行数**: 220/598（已截断）

```js
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared, toon, fxMaterial } from './materials.js';

export const TIME_PRESETS = { dawn: 6.5, day: 11.5, dusk: 18.7, night: 22.5 };

export const WEATHER = {
  clear: { clouds: 0.08, rain: 0, snow: 0, fog: 0, wind: 0.25, storm: 0 },
  cloudy: { clouds: 0.8, rain: 0, snow: 0, fog: 0.06, wind: 0.45, storm: 0 },
  rain: { clouds: 0.92, rain: 0.7, snow: 0, fog: 0.1, wind: 0.55, storm: 0 },
  storm: { clouds: 1, rain: 1, snow: 0, fog: 0.14, wind: 1, storm: 1 },
  snow: { clouds: 0.85, rain: 0, snow: 0.85, fog: 0.12, wind: 0.3, storm: 0 },
  fog: { clouds: 0.45, rain: 0, snow: 0, fog: 0.5, wind: 0.08, storm: 0 },
};

// Time of day keyframes. Colours are sRGB hex, blended in linear light.
// sun/sunI = key light, sky/gnd/amb = ambient, top/bot = background, tint = grade, night = 0..1.
const RAW = [
  { h: 0, sun: '#000000', sunI: 0, sky: '#3a4a86', gnd: '#1c2033', amb: 0.68, top: '#060815', bot: '#162050', tint: '#9fb2ff', exp: 1.35, stars: 1, night: 1 },
  { h: 4.6, sun: '#000000', sunI: 0, sky: '#3a4a86', gnd: '#1c2033', amb: 0.68, top: '#070a1a', bot: '#1b2558', tint: '#a4b4ff', exp: 1.3, stars: 1, night: 1 },
  { h: 5.6, sun: '#ff8a5c', sunI: 0, sky: '#6a6aa8', gnd: '#3b3040', amb: 0.6, top: '#1e2558', bot: '#e9876c', tint: '#ffc9b8', exp: 1.15, stars: 0.35, night: 0.6 },
  { h: 6.6, sun: '#ffa86e', sunI: 1.3, sky: '#a9b8e8', gnd: '#5e5048', amb: 0.62, top: '#4c74c8', bot: '#ffc39a', tint: '#fff0e2', exp: 1.0, stars: 0, night: 0.12 },
  { h: 8.5, sun: '#fff0d4', sunI: 2.0, sky: '#bcd6ff', gnd: '#6a6650', amb: 0.68, top: '#4f8fe6', bot: '#cde6ff', tint: '#ffffff', exp: 1.0, stars: 0, night: 0 },
  { h: 12, sun: '#fffaf0', sunI: 2.25, sky: '#c4dbff', gnd: '#6e6a52', amb: 0.72, top: '#4489e8', bot: '#d2eaff', tint: '#ffffff', exp: 1.0, stars: 0, night: 0 },
  { h: 16, sun: '#ffeccc', sunI: 2.1, sky: '#c2d6f6', gnd: '#6e6450', amb: 0.68, top: '#4a86e0', bot: '#d8e6f8', tint: '#fffaf2', exp: 1.0, stars: 0, night: 0 },
  { h: 18.1, sun: '#ffb46a', sunI: 1.7, sky: '#c4a9c6', gnd: '#6a4c3c', amb: 0.6, top: '#5a72c2', bot: '#ffb98c', tint: '#ffe6cc', exp: 1.0, stars: 0, night: 0.05 },
  { h: 19.1, sun: '#ff7444', sunI: 0.5, sky: '#7c6a9e', gnd: '#3c2c35', amb: 0.55, top: '#2d3678', bot: '#ff8c68', tint: '#ffc4b4', exp: 1.08, stars: 0.15, night: 0.45 },
  { h: 20.3, sun: '#000000', sunI: 0, sky: '#3e4884', gnd: '#20233a', amb: 0.62, top: '#0d1232', bot: '#373c78', tint: '#a0b0ff', exp: 1.25, stars: 0.8, night: 0.92 },
  { h: 24, sun: '#000000', sunI: 0, sky: '#3a4a86', gnd: '#1c2033', amb: 0.68, top: '#060815', bot: '#162050', tint: '#9fb2ff', exp: 1.35, stars: 1, night: 1 },
];
const FIELDS_C = ['sun', 'sky', 'gnd', 'top', 'bot', 'tint'];
const FIELDS_N = ['sunI', 'amb', 'exp', 'stars', 'night'];
const KEYS = RAW.map((k) => {
  const o = { h: k.h };
  FIELDS_C.forEach((f) => (o[f] = new THREE.Color(k[f])));
  FIELDS_N.forEach((f) => (o[f] = k[f]));
  return o;
});

const C = (hex) => new THREE.Color(hex);
const PAL = {
  moon: C('#9fb4ff'),
  overTopDay: C('#7f8a9c'), overBotDay: C('#b8c0cc'),
  overTopNight: C('#0c0e16'), overBotNight: C('#20242f'),
  overSkyDay: C('#9aa4b4'), overSkyNight: C('#2a3040'),
  fogDay: C('#d3d8df'), fogNight: C('#2a3042'),
  grade: C('#dfe5ee'),
  white: C('#f4f6fb'), rainGrey: C('#a3abba'), stormGrey: C('#5f6676'),
  rainDay: C('#c3d0e2'), rainNight: C('#4a5778'),
};
const MOON_DIR = new THREE.Vector3(Math.sin(-0.35) * Math.cos(0.87), Math.sin(0.87), Math.cos(-0.35) * Math.cos(0.87)).normalize();

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function sampleKeys(h, out) {
  h = ((h % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && h >= KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  let t = (h - a.h) / (b.h - a.h);
  t = t * t * (3 - 2 * t);
  FIELDS_C.forEach((f) => out[f].lerpColors(a[f], b[f], t));
  FIELDS_N.forEach((f) => (out[f] = a[f] + (b[f] - a[f]) * t));
  return out;
}

// The sun sweeps across the front of the default view: morning light from the left,
// midday from the front, golden hour from the right, so the faces you see stay lit.
function sunDirection(h, out) {
  const t = THREE.MathUtils.clamp((h - 6.0) / (19.4 - 6.0), 0, 1);
  const el = THREE.MathUtils.degToRad(5 + Math.sin(Math.PI * t) * 50);
  const az = THREE.MathUtils.degToRad(-50 + 190 * t);
  return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
}

/**
 * Time of day, weather and everything they drive: key light (sun or moon), ambient, sky,
 * rain, splashes, snow (with settling), clouds, fireflies, lightning, lamps.
 * Change things with setWeather(name) and goToHour(h); both animate on camera.
 */
export class Environment {
  constructor() {
    this.hour = 10;
    this.cycle = false;
    this.dayLength = 150;
    this.tween = null;
    this.weather = 'clear';
    this.target = { ...WEATHER.clear };
    this.cur = { ...WEATHER.clear };
    this.wet = 0;
    this.snowCover = 0;
    this.lamps = 0;
    this.lampsOverride = null;
    this.flash = 0;
    this._flash2 = 0;
    this.fireflies = 0;
    this.night = 0;
    this.daylight = 1;
    this.time = 0;
    this.nextBolt = 2;
    this.onThunder = null;
    this.windDir = new THREE.Vector2(0.85, 0.53).normalize();
    this.center = new THREE.Vector3();
    this.k = { sun: new THREE.Color(), sky: new THREE.Color(), gnd: new THREE.Color(), top: new THREE.Color(), bot: new THREE.Color(), tint: new THREE.Color(), sunI: 0, amb: 0, exp: 1, stars: 0, night: 0 };
    this.post = { skyTop: new THREE.Color(), skyBottom: new THREE.Color(), stars: 0, fog: 0, fogColor: new THREE.Color(), flash: 0, tint: new THREE.Color(1, 1, 1), exposure: 1, milky: 0, aurora: 0, moon: 0, moonPos: new THREE.Vector2(0.82, 0.8) };
    // per-scene sky extras (set from the scene's `sky`), plus a live aurora switch scenes can flip
    this.sky = { milky: 0, aurora: 0, moon: 0.9, moonPos: [0.82, 0.8] };
    this.auroraOn = false;
    this._aurora = 0;

    this.key = new THREE.DirectionalLight('#ffffff', 2);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.04;
    this.hemi = new THREE.HemisphereLight('#c4dbff', '#6e6a52', 0.7);
    this.group = new THREE.Group();
    this.group.add(this.key, this.key.target, this.hemi);
    this.fx = null;
    this._v = new THREE.Vector3();
    this._c1 = new THREE.Color();
    this._c2 = new THREE.Color();
  }

  /**
   * info: { size, top, bottom, surfaceAt(x, z), isLand(x, z),
   *         weather?: { cx, cz, w, d, top, bottom, snowScale, splash } }
   * `weather` limits rain, splashes and snow to a box (e.g. outside a window).
   */
  attach(scene, info) {
    this.info = info;
    scene.add(this.group);
    if (this.fx) {
      this.group.remove(this.fx.group);
      this.fx.dispose();
    }
    this.fx = buildFX(info);
    this.group.add(this.fx.group);
    const s = info.size * 0.8;
    Object.assign(this.key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 90 });
    this.key.shadow.camera.updateProjectionMatrix();
  }

  setWeather(name, instant = false) {
    if (!WEATHER[name]) return;
    this.weather = name;
    this.target = { ...WEATHER[name] };
    if (instant) {
      this._snap = true;
      this.cur = { ...this.target };
      this.wet = this.cur.rain > 0.15 ? 1 : 0;
      this.snowCover = this.cur.snow > 0.2 ? 1 : 0;
    }
  }

  setHour(h) {
    this.tween = null;
    this.hour = ((h % 24) + 24) % 24;
    this._snap = true; // jumps (not animated changes) put the lamps straight into the right state
  }

  /** Runs the clock forward to hour h, so dusk passes on camera on the way to night. */
  goToHour(h, secs = 2.8) {
    const from = this.hour;
    const dist = (((h - from) % 24) + 24) % 24;
    if (dist < 0.02) return;
    this.tween = { from, dist, t: 0, dur: Math.max(0.4, secs * (0.45 + dist / 24)) };
  }

  update(dt) {
    this.time += dt;
    if (this.tween) {
      const tw = this.tween;
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      const e = tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2;
      this.hour = (tw.from + tw.dist * e) % 24;
      if (tw.t >= 1) this.tween = null;
    } else if (this.cycle) {
      this.hour = (this.hour + (dt * 24) / this.dayLength) % 24;
    }

    const W = this.cur, T = this.target;
    const kw = 1 - Math.exp(-dt * 0.9);
    for (const key in T) W[key] += (T[key] - W[key]) * kw;
    const raining = W.rain > 0.15;
    this.wet += ((raining ? 1 : 0) - this.wet) * (1 - Math.exp(-dt * (raining ? 0.6 : 0.12)));
    if (W.snow > 0.2) this.snowCover = Math.min(1, this.snowCover + dt * 0.11 * W.snow);
    else this.snowCover = Math.max(0, this.snowCover - dt * 0.05);

    const k = sampleKeys(this.hour, this.k);
    this.night = k.night;
    this.daylight = 1 - k.night;

    // key light: the sun by day, the moon by night (both fade out around the swap)
    const cover = (0.55 + 0.3 * W.rain + 0.1 * W.storm) * W.clouds;
    const sunI = k.sunI * (1 - cover) * (1 - 0.35 * W.fog);
    const moonI = 0.65 * smooth(0.55, 0.95, k.night) * (1 - 0.85 * W.clouds);
    const useSun = k.sunI > 0.02;
    const dir = useSun ? sunDirection(this.hour, this._v) : this._v.copy(MOON_DIR);
    this.key.position.copy(this.center).addScaledVector(dir, 40);
    this.key.target.position.copy(this.center);
    this.key.color.copy(useSun ? k.sun : PAL.moon);
    this.key.intensity = useSun ? sunI : moonI;

    this._c1.lerpColors(PAL.overSkyDay, PAL.overSkyNight, k.night);
    this.hemi.color.copy(k.sky).lerp(this._c1, W.clouds * 0.6);
    this.hemi.groundColor.copy(k.gnd);
    this.hemi.intensity = k.amb * (1 + 0.35 * W.clouds + 0.25 * W.snow) * (1 - 0.3 * W.storm) + this.flash * 1.6;

    // lightning
    if (W.storm > 0.6) {
      this.nextBolt -= dt;
      if (this.nextBolt <= 0) {
        this.flash = 1;
        this._flash2 = 0.12 + Math.random() * 0.1;
        this.nextBolt = 3.5 + Math.random() * 7;
        this.onThunder?.(0.35 + Math.random() * 1.4, 0.6 + Math.random() * 0.4);
```

### 6. `engine/exporter.js`

- **原文件链接**: [engine/exporter.js](https://github.com/danieljan-design/noxe-pixel-engine/blob/main/engine/exporter.js) | **筛选评分**: 1 | **显示行数**: 220/289（已截断）

```js
// Frame-perfect clip export. Steps the world at a fixed frame rate (no matter how fast the machine is),
// encodes H.264 video and AAC audio with WebCodecs, and writes a standard MP4 (index first, one mdat),
// which is what X and most uploaders expect. Sound is rendered offline in sync with the frames.

const enc = new TextEncoder();
const u8 = (...b) => new Uint8Array(b);
const u16 = (v) => u8((v >> 8) & 255, v & 255);
const u32 = (v) => u8((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
const i32 = (v) => u32(v >>> 0);
const u64 = (v) => {
  const hi = Math.floor(v / 2 ** 32), lo = v >>> 0;
  return cat(u32(hi), u32(lo));
};
function cat(...parts) {
  const n = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
const box = (type, ...body) => { const b = cat(...body); return cat(u32(8 + b.length), enc.encode(type), b); };
const full = (type, version, flags, ...body) => box(type, u8(version, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255), ...body);
const MATRIX = cat(u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000));

function runLength(values) {
  const out = [];
  for (const v of values) {
    if (out.length && out[out.length - 1][1] === v) out[out.length - 1][0]++;
    else out.push([1, v]);
  }
  return out;
}

function descriptor(tag, ...body) {
  const b = cat(...body);
  return cat(u8(tag, b.length), b);
}

function trak({ id, handler, timescale, samples, sampleEntry, width = 0, height = 0, offsets, movieTs }) {
  const mediaDur = samples.reduce((a, s) => a + s.dur, 0);
  const trackDur = Math.round((mediaDur * movieTs) / timescale);
  const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(trackDur), u32(0), u32(0), u16(0), u16(0),
    u16(handler === 'soun' ? 0x100 : 0), u16(0), MATRIX, u32(width << 16), u32(height << 16));
  const mdhd = full('mdhd', 0, 0, u32(0), u32(0), u32(timescale), u32(mediaDur), u16(0x55c4), u16(0));
  const hdlr = full('hdlr', 0, 0, u32(0), enc.encode(handler), u32(0), u32(0), u32(0), enc.encode(handler === 'vide' ? 'VideoHandler\0' : 'SoundHandler\0'));
  const mh = handler === 'vide' ? full('vmhd', 0, 1, u16(0), u16(0), u16(0), u16(0)) : full('smhd', 0, 0, u16(0), u16(0));
  const dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
  const stts = runLength(samples.map((s) => s.dur));
  const parts = [
    full('stsd', 0, 0, u32(1), sampleEntry),
    full('stts', 0, 0, u32(stts.length), ...stts.map(([n, d]) => cat(u32(n), u32(d)))),
  ];
  if (samples.some((s) => s.cto)) {
    const ctts = runLength(samples.map((s) => s.cto || 0));
    parts.push(full('ctts', 1, 0, u32(ctts.length), ...ctts.map(([n, o]) => cat(u32(n), i32(o)))));
  }
  if (handler === 'vide' && !samples.every((s) => s.key)) {
    const sync = samples.map((s, i) => (s.key ? i + 1 : 0)).filter(Boolean);
    parts.push(full('stss', 0, 0, u32(sync.length), ...sync.map((i) => u32(i))));
  }
  // one chunk per track (samples are written contiguously)
  parts.push(full('stsc', 0, 0, u32(1), u32(1), u32(samples.length), u32(1)));
  parts.push(full('stsz', 0, 0, u32(0), u32(samples.length), ...samples.map((s) => u32(s.data.length))));
  parts.push(full('co64', 0, 0, u32(1), u64(offsets)));
  return { box: box('trak', tkhd, box('mdia', mdhd, hdlr, box('minf', mh, dinf, box('stbl', ...parts)))), trackDur };
}

/** video: { width, height, timescale, samples: [{ data, dur, key, cto }], avcC }, audio: { timescale, samples: [{ data, dur }], asc, channels, sampleRate } */
export function muxMp4(video, audio) {
  const movieTs = 1000;
  const avc1 = box('avc1', u8(0, 0, 0, 0, 0, 0), u16(1), u16(0), u16(0), u32(0), u32(0), u32(0), u16(video.width), u16(video.height),
    u32(0x480000), u32(0x480000), u32(0), u16(1), new Uint8Array(32), u16(0x18), u16(0xffff), box('avcC', video.avcC));
  let mp4a = null;
  if (audio) {
    const bitrate = 192000;
    const esds = full('esds', 0, 0, descriptor(0x03, u16(1), u8(0),
      descriptor(0x04, u8(0x40, 0x15), u8(0, 0x18, 0), u32(bitrate), u32(bitrate), descriptor(0x05, audio.asc)),
      descriptor(0x06, u8(0x02))));
    mp4a = box('mp4a', u8(0, 0, 0, 0, 0, 0), u16(1), u32(0), u32(0), u16(audio.channels), u16(16), u16(0), u16(0), u32(audio.sampleRate * 65536), esds);
  }
  const vBytes = video.samples.reduce((a, s) => a + s.data.length, 0);
  const aBytes = audio ? audio.samples.reduce((a, s) => a + s.data.length, 0) : 0;
  const ftyp = box('ftyp', enc.encode('isom'), u32(512), enc.encode('isomiso2avc1mp41'));
  const build = (mdatStart) => {
    const v = trak({ id: 1, handler: 'vide', timescale: video.timescale, samples: video.samples, sampleEntry: avc1, width: video.width, height: video.height, offsets: mdatStart, movieTs });
    const a = audio ? trak({ id: 2, handler: 'soun', timescale: audio.timescale, samples: audio.samples, sampleEntry: mp4a, offsets: mdatStart + vBytes, movieTs }) : null;
    const dur = Math.max(v.trackDur, a ? a.trackDur : 0);
    const mvhd = full('mvhd', 0, 0, u32(0), u32(0), u32(movieTs), u32(dur), u32(0x10000), u16(0x100), new Uint8Array(10), MATRIX, new Uint8Array(24), u32(audio ? 3 : 2));
    return box('moov', mvhd, v.box, ...(a ? [a.box] : []));
  };
  const mdatSize = 16 + vBytes + aBytes;
  const moov = build(ftyp.length + build(0).length + 16);
  const mdatHeader = cat(u32(1), enc.encode('mdat'), u64(mdatSize));
  return new Blob([ftyp, moov, mdatHeader, ...video.samples.map((s) => s.data), ...(audio ? audio.samples.map((s) => s.data) : [])], { type: 'video/mp4' });
}

// H.264 High profile at the lowest level that fits the frame size and rate: 4K at 60fps needs level 5.2,
// 1080p 4.2. [level_idc, max frame size in macroblocks, max macroblocks per second]
const LEVELS = [[0x28, 8192, 245760], [0x2a, 8704, 522240], [0x32, 22080, 589824], [0x33, 36864, 983040], [0x34, 36864, 2073600]];
async function pickCodec(width, height, fps, bitrate) {
  const mbs = Math.ceil(width / 16) * Math.ceil(height / 16);
  const codecs = LEVELS.filter(([, fs, rate]) => mbs <= fs && mbs * fps <= rate).map(([l]) => `avc1.6400${l.toString(16)}`);
  for (const hardwareAcceleration of ['no-preference', 'prefer-software']) {
    for (const codec of codecs) {
      // quality, not realtime: offline renders can let the encoder take its time and spend bits on detail
      const cfg = { codec, width, height, bitrate, bitrateMode: 'variable', framerate: fps, latencyMode: 'quality', hardwareAcceleration, avc: { format: 'avc' } };
      try {
        if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg;
      } catch (e) { /* try the next */ }
    }
  }
  throw new Error(`This browser cannot encode ${width}×${height} H.264 at ${fps}fps (use Chrome)`);
}

// Yield to the browser without timers: background tabs throttle setTimeout to once a second (or a minute),
// which would stall a render if you switch tabs. Channel messages are not throttled.
const channel = new MessageChannel();
const waiting = [];
channel.port1.onmessage = () => waiting.shift()?.();
const yieldTask = () => new Promise((r) => { waiting.push(r); channel.port2.postMessage(0); });

/**
 * Render `seconds` of the current scene to an MP4 Blob.
 * step(dt, t): advance the world one frame (env + scene update). render(): draw the frame to the canvas.
 * script: [{ at: seconds, run() }] events fired on time (scene buttons, time and weather changes).
 * audio: the Ambience (sound is rendered offline in sync), or null for a silent clip.
 */
export async function renderClip({ canvas, step, render, audio = null, seconds = 15, fps = 60, bitrate = 18e6, script = [], onProgress }) {
  if (typeof VideoEncoder === 'undefined') throw new Error('This browser has no WebCodecs (use Chrome)');
  const width = canvas.width, height = canvas.height;
  const cfg = await pickCodec(width, height, fps, bitrate);
  const timescale = 90000;
  const frameTicks = Math.round(timescale / fps);
  const vSamples = [];
  let avcC = null;
  let failure = null;
  const venc = new VideoEncoder({
    output: (chunk, meta) => {
      if (meta?.decoderConfig?.description && !avcC) avcC = new Uint8Array(meta.decoderConfig.description);
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      vSamples.push({ data, pts: chunk.timestamp, key: chunk.type === 'key' });
    },
    error: (e) => { failure = e; },
  });
  venc.configure(cfg);

  // Copy each rendered frame through a 2D canvas: a VideoFrame made straight from a WebGL canvas can return
  // the last frame shown on screen instead of the one just drawn (frames are never presented during export).
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const ctx2d = copy.getContext('2d', { alpha: false });
  if (audio) audio.beginOffline(seconds + 0.25);
  const events = [...script].sort((a, b) => a.at - b.at);
  const frames = Math.round(seconds * fps);
  const dt = 1 / fps;
  let ei = 0;
  try {
    for (let i = 0; i < frames; i++) {
      if (failure) throw failure;
      const t = i * dt;
      if (audio) audio._clock = t;
      while (ei < events.length && events[ei].at <= t + 1e-9) events[ei++].run();
      step(dt, t);
      render();
      ctx2d.drawImage(canvas, 0, 0);
      const frame = new VideoFrame(copy, { timestamp: Math.round(t * 1e6), duration: Math.round(dt * 1e6) });
      venc.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
      while (venc.encodeQueueSize > 6 && !failure) await yieldTask();
      if (i % 15 === 0) {
        onProgress?.(i / frames * (audio ? 0.85 : 1));
        await yieldTask();
      }
    }
    await venc.flush();
  } finally {
    venc.close();
  }
  if (failure) throw failure;
  // decode order is output order; presentation times give composition offsets if the encoder reorders
  const samples = vSamples.map((s, i) => {
    const dts = i * frameTicks;
    const pts = Math.round((s.pts / 1e6) * timescale);
    return { data: s.data, dur: frameTicks, key: s.key, cto: pts - dts };
  });

  let audioTrack = null;
  if (audio) {
    onProgress?.(0.88);
    const buffer = await audio.endOffline();
    audioTrack = await encodeAac(buffer, seconds);
  }
  onProgress?.(1);
  return muxMp4({ width, height, timescale, samples, avcC }, audioTrack);
}

// Even out loudness between clips: aim for a steady average level, never let peaks clip.
function normalize(buffer, seconds, targetRms = 0.075) {
  const len = Math.min(buffer.length, Math.round(seconds * buffer.sampleRate));
  const chans = [...Array(buffer.numberOfChannels)].map((_, c) => buffer.getChannelData(c));
  let sum = 0, peak = 0;
  for (const d of chans) for (let i = 0; i < len; i++) { sum += d[i] * d[i]; peak = Math.max(peak, Math.abs(d[i])); }
  const rms = Math.sqrt(sum / (len * chans.length));
  if (rms < 1e-5) return;
  const gain = Math.min(4, targetRms / rms, 0.95 / Math.max(peak, 1e-5));
  for (const d of chans) for (let i = 0; i < len; i++) d[i] *= gain;
}

async function encodeAac(buffer, seconds) {
  normalize(buffer, seconds);
  const sampleRate = buffer.sampleRate, channels = 2;
  const cfg = { codec: 'mp4a.40.2', sampleRate, numberOfChannels: channels, bitrate: 192000 };
  if (typeof AudioEncoder === 'undefined' || !(await AudioEncoder.isConfigSupported(cfg)).supported) return null;
  const chunks = [];
  let asc = null;
  let failure = null;
  const aenc = new AudioEncoder({
    output: (chunk, meta) => {
```

