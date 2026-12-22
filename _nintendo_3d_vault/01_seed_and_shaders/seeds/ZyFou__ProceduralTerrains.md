# ZyFou/ProceduralTerrains

- **来源类型**: 种子仓库 (Seed)
- **仓库 URL**: https://github.com/ZyFou/ProceduralTerrains
- **在线 Demo**: https://procedural-terrains.com
- **Stars**: 760
- **最近更新**: 2026-11-24T19:28:48Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 风格化水面/岸边白沫；箱庭微缩景观构图；暖调半球光/柔和或接触阴影
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: -99 (命中暗黑/写实/违和黑名单: realistic)
- **仓库描述**: Three.js procedural terrain generator with tile, infinite world, planet mode, volumetric clouds, realistic water and GLB export.
- **Topics**: glb-export, heightmap, noise, procedural-generation, procedural-terrain, shaders, terrain-generator, threejs, volumetric-clouds, webgl
- **技术特征标签**: `HemisphereLight` `DirectionalLight` `AmbientLight` `ShaderMaterial` `PerspectiveCamera` `foam/water/wave` `toneMapping`
- **提取色值常量**: `0xFFFFFF` `0x2A2A2A`

## 自动技术要点摘要

- 光源配置：检测到 HemisphereLight + DirectionalLight + AmbientLight
- 相机与后处理：PerspectiveCamera
- 着色器与材质：ShaderMaterial, foam/water/wave
- 阴影与色调映射：toneMapping
- 色板常量示例：0xFFFFFF, 0x2A2A2A

## README 摘要

GPU-driven terrain authoring for the browser: build terrain boards, explore streamed landscapes, generate planets, and compose miniature dioramas. Native integrations bring your terrain into Unity and Blender. Procedural Terrains is a React + Vite + Three.js terrain studio. He...

## 核心源码片段（共提取 10 个文件）

### 1. `src/engine/water/waterLightingGLSL.js`

- **原文件链接**: [src/engine/water/waterLightingGLSL.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/waterLightingGLSL.js) | **筛选评分**: 24 | **显示行数**: 125/125

```js
// ============================================================================
// Shared atmospheric lighting for every water renderer.
//
// The terrain lighting uniforms are shared objects, so procedural-sky updates
// and manual Lighting settings reach water without a separate CPU sync path.
// ============================================================================

export const WATER_LIGHTING_UNIFORMS_GLSL = /* glsl */ `
uniform float uWaterAtmosphereInfluence;
uniform float uWaterSunResponse;
uniform float uWaterAmbientResponse;
uniform float uWaterFoamLighting;

vec3 waterResolveLighting(
  vec3 normal,
  vec3 localUp,
  float diffuse,
  vec3 legacyLight
) {
  float upFacing = clamp(
    dot(normalize(normal), normalize(localUp)),
    -1.0,
    1.0
  );
  float skyFacing = upFacing * 0.5 + 0.5;

  vec3 directLight = uTerrainSunCol
    * uTerrainSunIntensity
    * diffuse
    * uWaterSunResponse;
  vec3 ambientLight = uTerrainSkyAmb
    * 0.50
    * skyFacing
    * uWaterAmbientResponse;
  vec3 bounceLight = uTerrainBounce
    * 0.25
    * (1.0 - upFacing * 0.5)
    * uWaterAmbientResponse;
  vec3 environmentLight = max(
    directLight + ambientLight + bounceLight,
    vec3(0.0)
  );

  return mix(
    legacyLight,
    environmentLight,
    clamp(uWaterAtmosphereInfluence, 0.0, 1.0)
  );
}

vec3 waterResolveSunLight(vec3 legacySunLight) {
  vec3 environmentSunLight = uTerrainSunCol
    * uTerrainSunIntensity
    * uWaterSunResponse;
  return mix(
    legacySunLight,
    environmentSunLight,
    clamp(uWaterAtmosphereInfluence, 0.0, 1.0)
  );
}

vec3 waterResolveSkyLight(vec3 legacySkyLight) {
  vec3 environmentSkyLight = uTerrainSkyAmb
    * 0.50
    * uWaterAmbientResponse;
  return mix(
    legacySkyLight,
    environmentSkyLight,
    clamp(uWaterAtmosphereInfluence, 0.0, 1.0)
  );
}

vec3 waterResolveFoamColor(vec3 foamColor, vec3 resolvedLight) {
  vec3 environmentLight = max(resolvedLight, vec3(0.0));
  float environmentPeak = max(
    max(environmentLight.r, environmentLight.g),
    environmentLight.b
  );

  // Preserve the environment's hue when lifting very dark foam. The previous
  // mix from vec3(1.0) left a large neutral-white term (35% at the default
  // setting), which became a bright emissive-looking outline after gamma.
  vec3 environmentTint = environmentPeak > 0.0001
    ? environmentLight / environmentPeak
    : vec3(0.30, 0.38, 0.50);
  float readabilityFloor = mix(
    0.12,
    0.015,
    clamp(uWaterFoamLighting, 0.0, 1.0)
  );
  vec3 foamLight = max(
    environmentLight,
    environmentTint * readabilityFloor
  );
  return foamColor * foamLight;
}
`;

export function createWaterLightingUniforms() {
  return {
    uWaterAtmosphereInfluence: { value: 1.0 },
    uWaterSunResponse: { value: 1.0 },
    uWaterAmbientResponse: { value: 1.0 },
    uWaterFoamLighting: { value: 0.65 },
  };
}

export function applyWaterLightingUniforms(uniforms, params = {}) {
  if (!uniforms) return;
  if (uniforms.uWaterAtmosphereInfluence) {
    uniforms.uWaterAtmosphereInfluence.value =
      params.waterAtmosphereInfluence ?? 1.0;
  }
  if (uniforms.uWaterSunResponse) {
    uniforms.uWaterSunResponse.value = params.waterSunResponse ?? 1.0;
  }
  if (uniforms.uWaterAmbientResponse) {
    uniforms.uWaterAmbientResponse.value =
      params.waterAmbientResponse ?? 1.0;
  }
  if (uniforms.uWaterFoamLighting) {
    uniforms.uWaterFoamLighting.value = params.waterFoamLighting ?? 0.65;
  }
}
```

### 2. `src/engine/water/WaterMaterialFactory.js`

- **原文件链接**: [src/engine/water/WaterMaterialFactory.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/WaterMaterialFactory.js) | **筛选评分**: 20 | **显示行数**: 64/64

```js
import { createWaterMaterial, createInfiniteWaterMaterial } from '../terrain/WaterMaterial.js';
import { createPlanetWaterMaterial } from '../terrain/PlanetMaterial.js';
import {
  createRealisticWaterMaterial,
  createInfiniteRealisticWaterMaterial,
  applyRealisticWaterUniforms,
  setWaterDebugMode,
} from './RealisticWaterMaterial.js';
import { isRealisticWaterMode } from './WaterSettings.js';
import { applyWaterLightingUniforms } from './waterLightingGLSL.js';

// ============================================================================
// WaterMaterialFactory — creates the correct water material for a mode.
// ============================================================================

export function createWaterMaterialForMode({
  mode,
  sharedUniforms,
  environmentUniforms,
  octaves,
  stackGLSL,
  infinite = false,
  planet = false,
}) {
  if (planet) {
    return createPlanetWaterMaterial(sharedUniforms, octaves, stackGLSL);
  }
  if (isRealisticWaterMode(mode)) {
    return infinite
      ? createInfiniteRealisticWaterMaterial(
        sharedUniforms,
        octaves,
        stackGLSL,
        environmentUniforms,
      )
      : createRealisticWaterMaterial(
        sharedUniforms,
        octaves,
        stackGLSL,
        environmentUniforms,
      );
  }
  return infinite
    ? createInfiniteWaterMaterial(sharedUniforms, octaves, stackGLSL)
    : createWaterMaterial(sharedUniforms, octaves, stackGLSL);
}

export function applyWaterMaterialSettings(mat, params, mode, debugView = 'off') {
  if (!mat?.uniforms) return;
  if (mat.uniforms.uWaterAnim) {
    mat.uniforms.uWaterAnim.value = params.waterAnim ? 1 : 0;
  }
  applyWaterLightingUniforms(mat.uniforms, params);
  if (mat.uniforms.uFoamWidth) {
    mat.uniforms.uFoamWidth.value = params.waterFoamWidth ?? 3.2;
  }
  // While a realistic program links, the legacy plane stays visible and is
  // still listed as the active material: it has no realistic uniforms.
  if (isRealisticWaterMode(mode) && mat.uniforms.uWaterTier) {
    applyRealisticWaterUniforms(mat, params, mode);
    setWaterDebugMode(mat, debugView);
  }
}
```

### 3. `src/engine/water/waterShaderGLSL.js`

- **原文件链接**: [src/engine/water/waterShaderGLSL.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/waterShaderGLSL.js) | **筛选评分**: 20 | **显示行数**: 95/95

```js
import {
  NOISE_GLSL,
  buildHeightGLSL,
  INFINITE_FIELD_CACHE_GLSL,
  NEAR_BAKE_BLOCK,
} from '../terrain/terrainGLSL.js';
import { BIOME_GLSL } from '../terrain/biomeGLSL.js';

// Studio water owns a separate cache binding. Height and climate become cached
// together only after a generation- and layout-matched final bake commits
// atomically; until then the shader evaluates the live terrain field.
export const WATER_TERRAIN_CACHE_GLSL = /* glsl */ `
uniform sampler2D uWaterTerrainHeightTex;
uniform sampler2D uWaterTerrainBiomeTex;
uniform float uUseWaterTerrainBiomeTex;

vec2 waterBakedUvAt(vec2 xz) {
  return (xz - uBakeOrigin) / max(uBakeSpan, vec2(1.0));
}

float waterBakedHeightAt(vec2 xz) {
  return textureLod(uWaterTerrainHeightTex, waterBakedUvAt(xz), 0.0).a * uHeightScale;
}
`;

export function buildWaterHeightShaderParts(stackGLSL, infinite) {
  if (infinite) {
    return {
      dependencies: `${NOISE_GLSL}\n${BIOME_GLSL}\n${buildHeightGLSL(stackGLSL.body2d)}\n${INFINITE_FIELD_CACHE_GLSL}`,
      terrainHeightFunction: /* glsl */ `
float waterTerrainHeightAt(vec2 xz) {
  return terrainCachedHeightAt(xz);
}

float waterTerrainKernelHeightAt(vec2 xz) {
  return terrainCachedHeightAt(xz);
}
`,
    };
  }

  return {
    dependencies: `${NOISE_GLSL}\n${BIOME_GLSL}\n${buildHeightGLSL(stackGLSL.body2d)}\n${NEAR_BAKE_BLOCK}`,
    terrainHeightFunction: /* glsl */ `
float waterTerrainHeightAt(vec2 xz) {
  // Shoreline authority: the exact procedural field near the camera, the
  // generation-matched bake once a pixel spans about one bake texel (same
  // live/baked hybrid as the terrain fragment). Real branches only, and a
  // single procedural call site keeps one inlined copy of the height graph.
  float bakeWeight = 0.0;
  float nearWeight = 0.0;
  if (uUseWaterTerrainBiomeTex > 0.5) {
    float viewDistance = length(cameraPosition - vec3(xz.x, uSeaLevel, xz.y));
    bakeWeight = terrainBakeBlendWeight(viewDistance);
#ifdef TERRAIN_NEAR_BAKE
    if (bakeWeight < 1.0) nearWeight = terrainNearBakeBlendWeight(xz, viewDistance) * (1.0 - bakeWeight);
#endif
  }
  float bakedWeight = bakeWeight + nearWeight;
  float h = 0.0;
  if (bakedWeight < 1.0) h = heightAt(xz);
  if (bakedWeight > 0.0) {
    float hBaked = 0.0;
#ifdef TERRAIN_NEAR_BAKE
    if (nearWeight > 0.0) {
      float hNear = textureLod(uNearBakeTex, nearBakedUvAt(xz), 0.0).a * uHeightScale;
      if (bakeWeight > 0.0) {
        hBaked = (waterBakedHeightAt(xz) * bakeWeight + hNear * nearWeight) / bakedWeight;
      } else {
        hBaked = hNear;
      }
    } else {
      hBaked = waterBakedHeightAt(xz);
    }
#else
    hBaked = waterBakedHeightAt(xz);
#endif
    h = mix(h, hBaked, bakedWeight);
  }
  return h;
}

// Low-pass taps (depth-tint smoothing, shore slope) average over 4-16 world
// units, far wider than a bake texel, so they use the bake whenever it is
// published and fall back to the live field otherwise.
float waterTerrainKernelHeightAt(vec2 xz) {
  float height = 0.0;
  if (uUseWaterTerrainBiomeTex > 0.5) height = waterBakedHeightAt(xz);
  else height = heightAt(xz);
  return height;
}
`,
  };
}
```

### 4. `src/engine/water/RealisticWaterMaterial.js`

- **原文件链接**: [src/engine/water/RealisticWaterMaterial.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/RealisticWaterMaterial.js) | **筛选评分**: 19 | **显示行数**: 220/1406（已截断）

```js
import * as THREE from 'three';
import { COMMON_UNIFORMS_GLSL, WATER_DEPTH_PULL_GLSL, WATER_TILE_MASK_GLSL, fitNearBake } from '../terrain/terrainGLSL.js';
import { PALETTE_UNIFORMS_GLSL } from '../shaders/terrainColor.glsl.js';
import {
  PROCEDURAL_SKY_UNIFORMS_GLSL,
  PROCEDURAL_SKY_EVALUATION_GLSL,
  createProceduralSkyUniforms,
} from '../sky/proceduralSkyGLSL.js';
import { generateStackGLSL } from '../terrain/noise/noiseStackCodegen.js';
import { defaultLegacyStack } from '../terrain/noise/NoiseStack.js';
import {
  buildWaterHeightShaderParts,
  WATER_TERRAIN_CACHE_GLSL,
} from './waterShaderGLSL.js';
import { WATER_OPTICS_GLSL } from './waterOpticsGLSL.js';
import {
  WATER_GEOMETRY_WAVES_GLSL,
  WATER_GERSTNER_REFERENCE_GAIN,
  WATER_WAVES_GLSL,
} from './waterWavesGLSL.js';
import {
  WATER_LIGHTING_UNIFORMS_GLSL,
  createWaterLightingUniforms,
} from './waterLightingGLSL.js';

const DEFAULT_STACK_GLSL = generateStackGLSL(defaultLegacyStack());

// ============================================================================
// Realistic Water Surface V2 — physical depth absorption, coherent directional
// normals, live procedural-sky reflection, roughness-aware sunlight and foam.
// Volumetric/Cinematic tiers can additionally sample a water-free scene capture
// for real screen-space refraction while the surface itself stays single-pass.
// ============================================================================

const VERTEX = /* glsl */ `
uniform float uTime;
uniform float uWaterAnim;
uniform float uWaterTier;
uniform float uWaveComplexity;
uniform float uWaveSpeed;
uniform float uWaveScale;
uniform float uWaveStrength;
uniform float uSmallWaveStr;
uniform float uLargeWaveStr;
uniform vec2 uWaveDir;
uniform float uAnimSpeed;
uniform vec2 uGeometryFocus;
uniform float uGeometryDisplacementEnabled;
${WATER_DEPTH_PULL_GLSL}

varying vec3 vWorldPos;

${WATER_GEOMETRY_WAVES_GLSL}

float waterConcentratedGridAxis(float coordinate, float focus) {
  float u = coordinate + 0.5;
  float densityPower = 1.72;
  if (u < 0.5) {
    float sideT = u * 2.0;
    return focus - (focus + 0.5)
      * pow(max(1.0 - sideT, 0.0), densityPower);
  }
  float sideT = (u - 0.5) * 2.0;
  return focus + (0.5 - focus)
    * pow(max(sideT, 0.0), densityPower);
}

void main() {
  float geometryEnabled = uGeometryDisplacementEnabled
    * step(2.5, uWaterTier);
  vec3 localPosition = position;
  if (geometryEnabled > 0.5) {
    localPosition.x = waterConcentratedGridAxis(
      position.x,
      clamp(uGeometryFocus.x, -0.42, 0.42)
    );
    localPosition.z = waterConcentratedGridAxis(
      position.z,
      clamp(uGeometryFocus.y, -0.42, 0.42)
    );
  }

  vec4 wp = modelMatrix * vec4(localPosition, 1.0);
  if (geometryEnabled > 0.5) {
    float crest;
    float t = uTime * uWaterAnim * uAnimSpeed;
    vec3 displacement = waterCinematicDisplacement(wp.xz, t, crest);
    float distanceFade = 1.0 - smoothstep(
      900.0,
      2200.0,
      length(cameraPosition.xz - wp.xz)
    );
    wp.xyz += displacement * distanceFade;
  }
  vWorldPos = wp.xyz;
  gl_Position = waterClipPosition(wp);
}
`;

const buildFragmentSource = (stackGLSL, infinite = false) => {
  const { dependencies, terrainHeightFunction } = buildWaterHeightShaderParts(stackGLSL, infinite);
  const biomeClimateFunction = infinite
    ? /* glsl */ `
vec4 waterBiomeClimateAt(vec2 xz) {
  float available = 0.0;
  vec4 field = infiniteFieldSampleAt(xz, available);
  vec4 result = vec4(0.0);
  if (available > 0.5) {
    float region = fbm3((xz * uFrequency + uSeedOffset) * 0.700 + vec2(631.4, 199.2));
    result = vec4(field.g, field.b, field.a, region);
  } else {
    Climate climate = climateAt(xz * uFrequency + uSeedOffset);
    result = vec4(climate.temp, climate.moist, climate.cont, climate.region);
  }
  return result;
}

float waterBiomeClimateAvailable() {
  return 1.0;
}
`
    : /* glsl */ `
vec4 waterBiomeClimateAt(vec2 xz) {
  vec4 result = vec4(0.0);
  if (uUseWaterTerrainBiomeTex > 0.5) {
    // the bake holds temp, moist, cont, erosion; region jitter is evaluated live
    vec4 baked = textureLod(uWaterTerrainBiomeTex, waterBakedUvAt(xz), 0.0);
    float region = fbm3((xz * uFrequency + uSeedOffset) * 0.700 + vec2(631.4, 199.2));
    result = vec4(baked.r, baked.g, baked.b, region);
  } else {
    Climate climate = climateAt(xz * uFrequency + uSeedOffset);
    result = vec4(climate.temp, climate.moist, climate.cont, climate.region);
  }
  return result;
}

float waterBiomeClimateAvailable() {
  return 1.0;
}
`;
  return /* glsl */ `
precision highp float;

${COMMON_UNIFORMS_GLSL}
${WATER_TILE_MASK_GLSL}
${dependencies}
${WATER_TERRAIN_CACHE_GLSL}
${PALETTE_UNIFORMS_GLSL}
${terrainHeightFunction}
${PROCEDURAL_SKY_UNIFORMS_GLSL}
${WATER_LIGHTING_UNIFORMS_GLSL}

uniform float uWaterAnim;
uniform float uWaterFadeStart;
uniform float uWaterFadeEnd;

uniform float uWaterQuality;
uniform float uWaterDetail;
uniform float uWaterReflection;
uniform float uWaveComplexity;
uniform float uRoughness;
uniform float uReflectionQuality;
uniform float uMicroWaveDetail;
uniform float uSkyReflectionEnabled;
uniform float uBiomeColorEnabled;
uniform float uBiomeColorStrength;
uniform float uWaterNaturalColor;

// realistic water controls
uniform float uWaterTier;          // 1=realistic, 2=volumetric, 3=cinematic
uniform float uWaterOpacity;
uniform float uFresnelStrength;
uniform float uRefractionStrength;
uniform float uSpecularStrength;
uniform float uDepthColorStr;
uniform float uDepthOpacityStr;
uniform float uMaxVisibleDepth;
uniform float uDepthFalloff;
uniform float uShallowDist;
uniform float uDeepDist;
uniform float uAbsorptionStr;
uniform float uWaveSpeed;
uniform float uWaveScale;
uniform float uWaveStrength;
uniform float uSmallWaveStr;
uniform float uLargeWaveStr;
uniform float uNormalIntensity;
uniform vec2  uWaveDir;
uniform float uAnimSpeed;
uniform float uFoamEnabled;
uniform float uFoamStrength;
uniform float uFoamWidth;
uniform float uFoamSoftness;
uniform float uFoamAnimSpeed;
uniform float uSlopeFoam;
uniform float uCliffFoam;
uniform float uCausticsStr;
uniform float uCausticMinDepth;
uniform float uCausticMinDepthFalloff;
uniform float uRefractionQual;
uniform float uFoamQual;
uniform float uCausticsQual;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;
uniform vec2 uSceneTexelSize;
uniform vec2 uSceneViewportInv;
uniform float uSceneNear;
uniform float uSceneFar;
uniform float uSceneRefractionEnabled;
uniform sampler2D uPlanarReflection;
uniform mat4 uPlanarReflectionMatrix;
uniform vec2 uPlanarReflectionTexelSize;
uniform float uPlanarReflectionEnabled;
uniform vec2 uGeometryFocus;
uniform float uGeometryDisplacementEnabled;
uniform float uDebugMode;          // see WaterDebugViews / setWaterDebugMode
uniform float uVisualFoamBreakup;
uniform float uVisualWetSandRange;
uniform float uVisualShallowWaterSoftness;
uniform int uWaterTraceSteps;      // reflection height-field march, 0 = off
```

### 5. `src/engine/sky/CloudLightingState.js`

- **原文件链接**: [src/engine/sky/CloudLightingState.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/sky/CloudLightingState.js) | **筛选评分**: 17 | **显示行数**: 128/128

```js
const DEFAULT_TINT = [1.0, 0.98, 0.92];
const DEFAULT_SUN = [1.0, 0.94, 0.82];
const DEFAULT_SKY = [0.36, 0.46, 0.62];
const DEFAULT_BOUNCE = [0.20, 0.16, 0.11];

function clamp01(value) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function rgb(value, fallback) {
  if (Array.isArray(value)) {
    return [
      Number.isFinite(value[0]) ? value[0] : fallback[0],
      Number.isFinite(value[1]) ? value[1] : fallback[1],
      Number.isFinite(value[2]) ? value[2] : fallback[2],
    ];
  }
  return [...fallback];
}

function multiply(a, b, scale = 1) {
  return [
    a[0] * b[0] * scale,
    a[1] * b[1] * scale,
    a[2] * b[2] * scale,
  ];
}

function scale(a, amount) {
  return [a[0] * amount, a[1] * amount, a[2] * amount];
}

function mix(a, b, amount) {
  const t = clamp01(amount);
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function vectorArray(value, fallback = [0.4, 0.7, 0.5]) {
  if (Array.isArray(value)) return rgb(value, fallback);
  if (value && Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z)) {
    return [value.x, value.y, value.z];
  }
  return [...fallback];
}

/**
 * Resolve the active sky/terrain lighting into the compact radiance state used
 * by every cloud renderer. This stays independent from THREE so it can be
 * validated without a WebGL context.
 */
export function resolveCloudLightingState({
  proceduralSkyActive = false,
  timeOfDay = null,
  params = {},
  sunDirection = null,
  terrainSunColor = DEFAULT_SUN,
  terrainSunIntensity = 1.25,
  terrainSkyAmbient = DEFAULT_SKY,
  terrainGroundBounce = DEFAULT_BOUNCE,
} = {}) {
  const direction = vectorArray(sunDirection);

  if (proceduralSkyActive && timeOfDay) {
    const tint = rgb(params.visualsAtmosphereTint, DEFAULT_TINT);
    const brightness = Math.max(0, params.skyboxBrightness ?? 1.0)
      * Math.max(0, params.visualsSkyIntensity ?? 1.08);
    const ambientScale = Math.max(0, timeOfDay.ambientIntensity ?? 0.5) * brightness;
    const haze = clamp01(params.skyboxHaze ?? 0.55);
    const zenith = rgb(timeOfDay.zenith, DEFAULT_SKY);
    const horizon = rgb(timeOfDay.horizon, DEFAULT_SKY);
    const fog = rgb(timeOfDay.fogColor, horizon);
    const bottomSky = mix(horizon, fog, haze * 0.75);

    return {
      source: 'procedural-sky',
      sunDirection: direction,
      directLightColor: scale(
        rgb(timeOfDay.sunColor, DEFAULT_SUN),
        Math.max(0, timeOfDay.lightIntensity ?? 1),
      ),
      ambientTopColor: multiply(zenith, tint, ambientScale),
      ambientBottomColor: multiply(bottomSky, tint, ambientScale),
      groundBounceColor: multiply(fog, tint, ambientScale * 0.18),
    };
  }

  const sky = rgb(terrainSkyAmbient, DEFAULT_SKY);
  return {
    source: 'terrain-lighting',
    sunDirection: direction,
    directLightColor: scale(
      rgb(terrainSunColor, DEFAULT_SUN),
      Math.max(0, terrainSunIntensity ?? 1.25),
    ),
    // Match the scale used by the terrain shaders so manual Lighting changes
    // affect terrain and clouds in the same direction and approximate amount.
    ambientTopColor: scale(sky, 0.50),
    ambientBottomColor: scale(sky, 0.35),
    groundBounceColor: scale(rgb(terrainGroundBounce, DEFAULT_BOUNCE), 0.25),
  };
}

function setColor(uniform, value) {
  if (uniform?.value?.setRGB && value) uniform.value.setRGB(value[0], value[1], value[2]);
}

/**
 * Copy a resolved state to a cloud material's uniforms.
 */
export function applyCloudLightingState(uniforms, state) {
  if (!uniforms || !state) return;
  setColor(uniforms.uCloudDirectLight, state.directLightColor);
  setColor(uniforms.uCloudAmbientTop, state.ambientTopColor);
  setColor(uniforms.uCloudAmbientBottom, state.ambientBottomColor);
  setColor(uniforms.uCloudGroundBounce, state.groundBounceColor);
  if (uniforms.uCloudSunDir?.value?.set) {
    uniforms.uCloudSunDir.value.set(
      state.sunDirection[0],
      state.sunDirection[1],
      state.sunDirection[2],
    ).normalize();
  }
}
```

### 6. `src/components/ui/SurfaceMaterialPreviewSphere.jsx`

- **原文件链接**: [src/components/ui/SurfaceMaterialPreviewSphere.jsx](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/components/ui/SurfaceMaterialPreviewSphere.jsx) | **筛选评分**: 16 | **显示行数**: 122/122

```jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Small self-contained Three.js preview — deliberately isolated from the main
// terrain renderer (its own canvas/scene/renderer) so browsing surface
// materials never touches the live terrain scene. Shows diffuse/normal/
// roughness/AO on a sphere so a material reads the same regardless of which
// biome/slope it'll eventually be painted on.
export default function SurfaceMaterialPreviewSphere({ diffuseUrl, normalUrl, roughnessUrl, aoUrl, size = 176 }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 10);
    camera.position.set(0, 0, 2.5);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x2a2a2a, 1.1);
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(2, 2.5, 3);
    scene.add(hemi, sun);

    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
    // Only DirectX-convention normal maps are supported (no OpenGL variant in
    // this pipeline) — DX stores the green channel flipped vs. what Three.js
    // expects, so mirror Y to read it correctly instead of inverting relief.
    material.normalScale.set(1, -1);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    let raf = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const onPointerMove = (e) => {
      if (!dragging) return;
      mesh.rotation.y += (e.clientX - lastX) * 0.012;
      mesh.rotation.x = Math.max(-1.1, Math.min(1.1, mesh.rotation.x + (e.clientY - lastY) * 0.012));
      lastX = e.clientX; lastY = e.clientY;
    };
    const onPointerUp = (e) => { dragging = false; canvas.releasePointerCapture?.(e.pointerId); };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    const tick = () => {
      if (!dragging) mesh.rotation.y += 0.004;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    stateRef.current = { renderer, scene, material, loader, loadedTextures: [] };

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
      stateRef.current?.loadedTextures.forEach((t) => t.dispose());
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      stateRef.current = null;
    };
    // Renderer/scene are created once per mount; texture URLs are applied by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  useEffect(() => {
    const state = stateRef.current;
    if (!state) return;
    const { material, loader } = state;
    state.loadedTextures.forEach((t) => t.dispose());
    const nextTextures = [];

    const applySlot = (url, mapKey, { srgb = false } = {}) => {
      const prev = material[mapKey];
      if (!url) {
        material[mapKey] = null;
        material.needsUpdate = true;
        return;
      }
      loader.load(
        url,
        (tex) => {
          if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
          material[mapKey] = tex;
          material.needsUpdate = true;
          nextTextures.push(tex);
        },
        undefined,
        () => { /* missing/broken map — leave slot empty, not fatal */ },
      );
      void prev;
    };

    applySlot(diffuseUrl, 'map', { srgb: true });
    applySlot(normalUrl, 'normalMap');
    applySlot(roughnessUrl, 'roughnessMap');
    applySlot(aoUrl, 'aoMap');
    state.loadedTextures = nextTextures;
  }, [diffuseUrl, normalUrl, roughnessUrl, aoUrl]);

  return <canvas ref={canvasRef} className="surface-preview-sphere" width={size} height={size} />;
}
```

### 7. `src/engine/water/CinematicWaterGeometry.js`

- **原文件链接**: [src/engine/water/CinematicWaterGeometry.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/CinematicWaterGeometry.js) | **筛选评分**: 16 | **显示行数**: 69/69

```js
import * as THREE from 'three';

export const CINEMATIC_WATER_SEGMENTS = Object.freeze({
  low: 96,
  medium: 144,
  high: 192,
});

export function resolveCinematicWaterSegments(waterQuality = 2) {
  const quality = Math.round(Number(waterQuality) || 0);
  if (quality >= 2) return CINEMATIC_WATER_SEGMENTS.high;
  if (quality >= 1) return CINEMATIC_WATER_SEGMENTS.medium;
  return CINEMATIC_WATER_SEGMENTS.low;
}

export function shouldUseCinematicWaterGeometry(
  mode,
  worldMode,
  fpsDowngraded = false,
) {
  return mode === 'cinematic'
    && worldMode === 'studio'
    && !fpsDowngraded;
}

/**
 * Unit-size grid that preserves the legacy water mesh footprint. The vertex
 * shader redistributes these vertices around the camera, so the dense central
 * patch follows the view without rebuilding position buffers every frame.
 */
export function createCinematicWaterGeometry(segments) {
  const resolved = Math.max(2, Math.round(Number(segments) || 2));
  const geometry = new THREE.PlaneGeometry(1, 1, resolved, resolved);
  geometry.rotateX(-Math.PI / 2);
  geometry.name = 'CinematicWaterGrid';
  geometry.userData.cinematicWater = true;
  geometry.userData.segments = resolved;
  return geometry;
}

export function getWaterGeometryDiagnostics(geometry) {
  if (!geometry) {
    return {
      mode: 'none',
      segments: 0,
      vertices: 0,
      triangles: 0,
      memoryBytes: 0,
    };
  }
  const position = geometry.getAttribute?.('position');
  const vertices = position?.count ?? 0;
  const indexCount = geometry.index?.count ?? 0;
  const triangles = indexCount
    ? Math.floor(indexCount / 3)
    : Math.floor(vertices / 3);
  let memoryBytes = geometry.index?.array?.byteLength ?? 0;
  for (const attribute of Object.values(geometry.attributes ?? {})) {
    memoryBytes += attribute?.array?.byteLength ?? 0;
  }
  return {
    mode: geometry.userData?.cinematicWater ? 'camera-density-grid' : 'single-quad',
    segments: geometry.userData?.segments ?? 1,
    vertices,
    triangles,
    memoryBytes,
  };
}
```

### 8. `src/engine/water/LegacyWaterRenderer.js`

- **原文件链接**: [src/engine/water/LegacyWaterRenderer.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/LegacyWaterRenderer.js) | **筛选评分**: 16 | **显示行数**: 5/5

```js
// Legacy water renderer — wraps the original WaterMaterial pipeline.
// Kept as a thin module so WaterSystem can reference the legacy path explicitly.

export { createWaterMaterial, createInfiniteWaterMaterial, rebuildWaterShaderSource } from '../terrain/WaterMaterial.js';
```

### 9. `src/engine/water/RealisticWaterRenderer.js`

- **原文件链接**: [src/engine/water/RealisticWaterRenderer.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/RealisticWaterRenderer.js) | **筛选评分**: 16 | **显示行数**: 10/10

```js
// Realistic volumetric water renderer — enhanced shader pipeline.

export {
  createRealisticWaterMaterial,
  createInfiniteRealisticWaterMaterial,
  rebuildRealisticWaterShaderSource,
  applyRealisticWaterUniforms,
  setWaterDebugMode,
} from './RealisticWaterMaterial.js';
```

### 10. `src/engine/water/StylizedWaterLayer.js`

- **原文件链接**: [src/engine/water/StylizedWaterLayer.js](https://github.com/ZyFou/ProceduralTerrains/blob/main/src/engine/water/StylizedWaterLayer.js) | **筛选评分**: 16 | **显示行数**: 133/133

```js
import { applyMiniWaterLook, createMiniWaterSurfaceMaterial, resolveMiniReflections } from '../mini/MiniWaterMaterial.js';
import { miniWaterColors } from '../mini/MiniLook.js';

// ============================================================================
// StylizedWaterLayer — the Mini Terrain water surface offered to the classic
// worlds as the "Stylized" water mode (Tile and Infinite World; the Planet
// shell keeps its spherical water, like the Realistic tiers).
//
// The managed WaterSystem material stays the cheap Legacy one and is never
// shown: the stylized material is presented through the WaterSystem
// overrides of the studio mesh and of the Infinite water plane, and is
// registered as auxiliary water so it receives the water-free scene capture
// (refraction + depth). A Mini diorama's own surface keeps priority.
// ============================================================================

export const STYLIZED_WATER_MODE = 'stylized';

export class StylizedWaterLayer {
  constructor(engine) {
    this.engine = engine;
    this.material = null;
    this._entry = null;
    this._compileGeneration = 0;
    this._compilingVersion = -1;
    this._compilingWorldMode = null;
    this._readyVersion = -1;
    this.pending = false;
    this.failed = false;
  }

  /** Create the material (and its capture registration) on first use. */
  ensure(waterSystem) {
    if (this.material) return this.material;
    const eng = this.engine;
    this.material = createMiniWaterSurfaceMaterial(eng.uniforms, {
      name: 'StylizedWaterSurface',
      sky: eng.proceduralSky?.uniforms ?? null,
    });
    // unbounded surface: no footprint clip, no glass edge
    this.material.uniforms.uMiniHalf.value = 1e7;
    this._entry = {
      material: this.material,
      applySettings: (params) => this.applySettings(params),
    };
    waterSystem.addAuxiliaryWater(this._entry);
    return this.material;
  }

  get ready() {
    return !!this.material && this._readyVersion === this.material.version;
  }

  prepare(waterSystem, worldMode) {
    const material = this.material;
    if (!material || this.ready || ((this.pending || this.failed)
      && this._compilingVersion === material.version && this._compilingWorldMode === worldMode)) return;
    const engine = this.engine;
    const version = material.version;
    const generation = ++this._compileGeneration;
    this._compilingVersion = version;
    this._compilingWorldMode = worldMode;
    this.pending = true;
    this.failed = false;
    const isCurrent = () => this.material === material && generation === this._compileGeneration
      && material.version === version && engine.worldMode === worldMode
      && waterSystem.getEffectiveMode() === STYLIZED_WATER_MODE && !waterSystem._disposed;
    // Leave the already-prepared Legacy material visible until both linking
    // and the offscreen validation draw finish. First draw must never compile.
    engine.compileWaterMaterialsAsync([material], () => {
      if (!isCurrent()) return;
      this._readyVersion = version;
      this.pending = false;
      engine._needsRender = true;
    }, { isCurrent }).then((ready) => {
      if (!isCurrent() || ready) return;
      this.pending = false;
      this.failed = true;
      engine._needsRender = true;
      engine.cb?.onToast?.('Water could not be prepared. Legacy water remains active.');
    });
  }

  cancelPreparation() {
    this._compileGeneration++;
    this.pending = false;
    this.failed = false;
  }

  applySettings(params = this.engine.params) {
    if (!this.material) return;
    const heightScale = Math.max(1, params.heightScale ?? 560);
    applyMiniWaterLook(this.material, {
      colors: miniWaterColors('procedural'),
      params,
      depthRange: Math.max(30, Math.min(heightScale * 0.18, (params.waterDeepDistance ?? 55) * 2)),
    });
    const u = this.material.uniforms;
    u.uMiniWaveScale.value = Math.max(0.1, params.waterWaveScale ?? 1);
    u.uMiniReflect.value = 0.6 * Math.max(0, params.waterFresnelStrength ?? 1)
      * resolveMiniReflections(params).strength;
  }

  /** Per frame: animation clock and depth source. */
  update(worldMode) {
    if (!this.material) return;
    const eng = this.engine;
    const p = eng.params;
    const anim = p.waterAnim ? (eng.uniforms.uTime?.value ?? 0) * (p.waterAnimSpeed ?? 1) * (p.waterWaveSpeed ?? 1) : 0;
    applyMiniWaterLook(this.material, { animTime: anim, lightTex: null });
    const u = this.material.uniforms;
    // the studio height bake is board-local: Infinite World reads the capture
    u.uMiniBakeDepth.value = worldMode === 'studio' ? 1 : 0;
    // Infinite World fades the plane out at the terrain render distance (the
    // managed material's fade, kept current by InfiniteWorld)
    const fade = worldMode === 'infinite' ? eng.infiniteWorld?.waterMaterial?.uniforms : null;
    u.uWaterFadeStart.value = fade?.uWaterFadeStart?.value ?? 99999;
    u.uWaterFadeEnd.value = fade?.uWaterFadeEnd?.value ?? 100000;
  }

  get compileMaterials() {
    return this.material ? [this.material] : [];
  }

  dispose(waterSystem) {
    this.cancelPreparation();
    this._readyVersion = -1;
    if (this._entry) waterSystem?.removeAuxiliaryWater(this._entry);
    this._entry = null;
    this.material?.dispose();
    this.material = null;
  }
}
```

