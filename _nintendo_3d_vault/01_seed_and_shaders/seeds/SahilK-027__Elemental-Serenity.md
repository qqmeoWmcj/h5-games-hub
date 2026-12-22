# SahilK-027/Elemental-Serenity

- **来源类型**: 种子仓库 (Seed)
- **仓库 URL**: https://github.com/SahilK-027/Elemental-Serenity
- **在线 Demo**: https://elemental-serenity.vercel.app
- **Stars**: 279
- **最近更新**: 2026-06-17T04:40:27Z
- **License**: MIT
- **所属维度**: 光影
- **核心视觉亮点**: 箱庭微缩景观构图；圆润游戏 UI / 弹跳反馈
- **推荐复用方式**: 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用
- **美学过滤评分**: 4 (美学评分 4 (>=2))
- **仓库描述**: A 3D diorama built with Three.js and custom WebGL shaders. Explore season transitions (spring, summer, autumn, winter), realtime weather (rain, snow, wind and particle effects. 🌱🍁❄️⛈️
- **Topics**: diorama, particles, shaders, threejs, webgl
- **技术特征标签**: 无显著特征标签

## 自动技术要点摘要

- 常规 Three.js / 前端模块化结构，建议结合下方源码片段参考调用方式

## README 摘要

An interactive 3D nature diorama built with WebGL and Three.js. - Node.js 18+ - npm or yarn Add `?mode=debug` to the URL to enable: - Performance monitoring (FPS, draw calls) - lil-gui controls for tweaking parameters - Verbose console logging - Touch-friendly UI controls

## 核心源码片段（共提取 10 个文件）

### 1. `src/Shaders/Chunks/grass/grass.fragment_color_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/grass/grass.fragment_color_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/grass/grass.fragment_color_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 12/12

```glsl
#include <color_fragment>

vec4 heightMap = texture2D(uDisplacementMap, vGrassUv * uTerrainNormalScale);
vec3 grassColor = mix(uGrassColorDark, uGrassColorLight, heightMap.r);

float mask = smoothstep(0.2, 0.98, vBladeMask);
mask = pow(mask, 0.5);
float finalMask = clamp(mask, 0.0, 1.0);

grassColor = mix(uShadowColor, grassColor, finalMask);
diffuseColor.rgb = grassColor;
```

### 2. `src/Shaders/Chunks/grass/grass.fragment_common_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/grass/grass.fragment_common_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/grass/grass.fragment_common_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 11/11

```glsl
#include <common>

uniform sampler2D uDisplacementMap;
uniform vec3 uGrassColorDark;
uniform vec3 uGrassColorLight;
uniform vec3 uShadowColor;
uniform float uTerrainNormalScale;

varying vec2 vGrassUv;
varying float vBladeMask;
```

### 3. `src/Shaders/Chunks/grass/grass.vertex_begin_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/grass/grass.vertex_begin_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/grass/grass.vertex_begin_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 17/17

```glsl
#include <begin_vertex>

float angleToCamera = atan(baseWorldPos.z - cameraPosition.z, baseWorldPos.x - cameraPosition.x) - 1.5707963267948966;
transformed.xz = rotateUV(transformed.xz, angleToCamera, vec2(0.0));

float densityCull = step(uDensityThreshold, density);
float finalScale = aBaseScale * densityCull;
transformed *= finalScale;

float localY = position.y;
vBladeMask = clamp((localY - uBladeModelMinY) / uBladeModelHeight, 0.0, 1.0);

if(windMagnitude > 0.001) {
    mat3 bendRotation = rotateAxis(rotationAxis, bendAngle);
    transformed = bendRotation * transformed;
}
```

### 4. `src/Shaders/Chunks/grass/grass.vertex_begin_normal_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/grass/grass.vertex_begin_normal_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/grass/grass.vertex_begin_normal_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 35/35

```glsl
vec2 world_Pos_UVs = (aWorldPosition / uGroundSize + 0.5);
vGrassUv = world_Pos_UVs;

float density = texture2D(uDensityMap, world_Pos_UVs).g;

vec2 scaledNormalUVs = world_Pos_UVs * uTerrainNormalScale;
vec3 tangentNormal = (texture2D(uTerrainNormalMap, scaledNormalUVs).rgb * 2.0 - 1.0);

vec3 worldNormal = vec3(0.0, 1.0, 0.0);
vec3 worldTangent = vec3(1.0, 0.0, 0.0);
vec3 worldBitangent = normalize(cross(worldNormal, worldTangent));

mat3 TBN = mat3(worldTangent, worldBitangent, worldNormal);
vec3 terrainNormal = normalize(TBN * tangentNormal);
terrainNormal = normalize(mix(vec3(0.0, 1.0, 0.0), terrainNormal, uNormalStrength));

vec4 baseWorldPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
vec2 windVector = calculateWindVector(baseWorldPos.xyz);

float windMagnitude = length(windVector);
vec3 windDir3D = normalize(vec3(windVector.x, 0.0, windVector.y));
vec3 rotationAxis = cross(windDir3D, vec3(0.0, 1.0, 0.0));

float heightFactor = position.y;
float bendAngle = windMagnitude * heightFactor * heightFactor * 2.0;

if(windMagnitude > 0.001) {
  mat3 bendRotation = rotateAxis(rotationAxis, bendAngle);
  terrainNormal = bendRotation * terrainNormal;
}

#include <beginnormal_vertex>

objectNormal = terrainNormal;
```

### 5. `src/Shaders/Chunks/grass/grass.vertex_common_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/grass/grass.vertex_common_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/grass/grass.vertex_common_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 86/86

```glsl
#include <common>

attribute float aBaseScale;
attribute vec2 aWorldPosition;

uniform float uTime;
uniform sampler2D uDensityMap;
uniform sampler2D uTerrainNormalMap;
uniform float uGroundSize;
uniform float uNormalStrength;
uniform float uTerrainNormalScale;
uniform float uWindSpeed;
uniform float uWindAmplitude;
uniform float uWindWaveTiling;
uniform float uWindWaveStrength;
uniform float uWindBaseTiling;
uniform float uWindBaseStrength;
uniform float uBladeModelMinY;
uniform float uBladeModelHeight;
uniform float uDensityThreshold;

varying float vBladeMask;

vec2 rotateUV(vec2 uv, float angle, vec2 center) {
    float s = sin(angle);
    float c = cos(angle);
    uv -= center;
    uv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
    uv += center;
    return uv;
}

float noise2D(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float smoothNoise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = noise2D(i);
    float b = noise2D(i + vec2(1.0, 0.0));
    float c = noise2D(i + vec2(0.0, 1.0));
    float d = noise2D(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p, float lacunarity) {
    float value = 0.0;
    float amplitude = 0.5;
    for(int i = 0; i < 1; i++) {
        value += amplitude * smoothNoise2D(p);
        p *= lacunarity;
        amplitude *= 0.5;
    }
    return value;
}

vec2 calculateWindVector(vec3 worldPos) {
    vec2 windWavePos = worldPos.xz * uWindWaveTiling;
    float windWaveTime = uTime * uWindSpeed;
    float wave1 = fbm(windWavePos - vec2(windWaveTime * 0.35, windWaveTime), 3.0);
    float wave2 = fbm(windWavePos - vec2(0.0, windWaveTime * 0.35), 2.0);
    float primaryWave = (wave1 + wave2) * 0.5 * uWindWaveStrength;

    vec2 windBasePos = worldPos.xz * uWindBaseTiling;
    float baseWaveTime = uTime * (uWindSpeed * 0.93);
    float baseWave = fbm(windBasePos - vec2(baseWaveTime, 0.0), 2.0) * uWindBaseStrength;

    float windStrength = (primaryWave + baseWave) * uWindAmplitude;
    vec2 windDir;
    windDir.x = windStrength;
    windDir.y = windStrength * 0.3 * sin(windWaveTime * 0.5);
    return windDir;
}

mat3 rotateAxis(vec3 axis, float angle) {
    axis = normalize(axis);
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;
    return mat3(oc * axis.x * axis.x + c, oc * axis.x * axis.y - axis.z * s, oc * axis.z * axis.x + axis.y * s, oc * axis.x * axis.y + axis.z * s, oc * axis.y * axis.y + c, oc * axis.y * axis.z - axis.x * s, oc * axis.z * axis.x - axis.y * s, oc * axis.y * axis.z + axis.x * s, oc * axis.z * axis.z + c);
}

varying vec2 vGrassUv;
```

### 6. `src/Shaders/Chunks/water/water.fragment_color_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/water/water.fragment_color_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/water/water.fragment_color_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 102/102

```glsl
#include <color_fragment>

vec4 densityMap = texture2D(uDensityMap, vUv);
vec4 waterDepthMap = texture2D(uWaterDepthTexture, vUv);

float waterDensityMask = smoothstep(uDensityMaskMin, uDensityMaskMax, densityMap.b);
float waterDepth = waterDepthMap.b;

float finalAlpha = 0.0;
vec3 finalColor = vec3(1.0);

float shoreMask = smoothstep(uShoreMaskThreshold, 0.0, waterDepth);
float centerMask = smoothstep(uSplashesCenterMin, uSplashesCenterMax, waterDepth);


if ( uRipplesRatio > 0.001 ) {
float noise1 = texture2D(uPerlinNoise, vUv * uNoiseScale1 + uTime * uNoiseSpeed1).r;
float noise2 = texture2D(uPerlinNoise, vUv * uNoiseScale2 - uTime * uNoiseSpeed2).g;

float combinedNoise = noise1 * uNoiseMix1 + noise2 * uNoiseMix2;
float noisyDepth = waterDepth + combinedNoise * uNoiseDepthInfluence;

float ripplePattern = fract((noisyDepth + uTime) * uRippleFrequency);

float rippleRing = smoothstep(0.0, uRippleInnerEdge, ripplePattern) *
        smoothstep(uRippleOuterEdge, uRippleInnerEdge, ripplePattern);

float breakupMask = smoothstep(uBreakupMin, uBreakupMax, combinedNoise);


rippleRing *= shoreMask * breakupMask;
rippleRing *= smoothstep(0.0, uWaterDepthFade, waterDepth);

finalAlpha = max(finalAlpha, rippleRing*waterDensityMask*uRippleOpacity*uRipplesRatio);
}


if ( uSplashesRatio > 0.001 ) {
vec2 splashUv = vWorldPosition.xz * uSplashesNoiseFrequency;


vec3 splashesVoronoi = voronoi(splashUv, 8.0);
float splashPerlin = texture2D(uPerlinNoise, splashUv * 0.25).r;


float splash = splashesVoronoi.r;


float splashTimeRandom = hash2(vec2(splashesVoronoi.b * 123456.0)) + splashPerlin;
float splashTime = uTime * uSplashesTimeFrequency + splashTimeRandom;
splash = fract(splash-splashTime);


float edgeMultiplier = smoothstep(uSplashesEdgeAttenuationLow, uSplashesEdgeAttenuationHigh, splashesVoronoi.g);
float thickness = uSplashesThickness * edgeMultiplier;
splash = 1.0 - step(thickness, splash);


float splashVisibilityRandom = hash2(vec2(splashesVoronoi.b * 654321.0));
float visible = fract(splashVisibilityRandom + splashPerlin);
visible = step(visible, uSplashesRatio);
splash *= visible;


splash *= centerMask;

finalAlpha = max(finalAlpha, splash*waterDensityMask);


if ( splash > 0.01 ) {
finalColor = mix(finalColor, vec3(1.0), splash*0.8);
}
}


if ( uIceRatio > 0.001 ) {
vec2 iceUv = vWorldPosition.xz * uIceNoiseFrequency;


float iceVoronoi = voronoi(iceUv, 8.0).g;


float iceMask = smoothstep(0.0, uIceRatio, waterDepth);
float ice = step(iceMask, iceVoronoi);

finalAlpha = max(finalAlpha, ice*waterDensityMask*0.9);


if ( ice > 0.01 ) {
vec3 iceColor = uIceColor;
finalColor = mix(finalColor, iceColor, ice*0.7);
}
}


if ( finalAlpha < uDiscardThreshold ) {
discard ;
}

diffuseColor.rgb = finalColor;
diffuseColor.a = finalAlpha;
```

### 7. `src/Shaders/Chunks/water/water.fragment_common_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/water/water.fragment_common_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/water/water.fragment_common_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 84/84

```glsl
#include <common>
uniform sampler2D uDensityMap;
uniform sampler2D uPerlinNoise;
uniform sampler2D uWaterDepthTexture;
uniform float uTime;
uniform float uRipplesRatio;
uniform float uDensityMaskMin;
uniform float uDensityMaskMax;
uniform float uShoreMaskThreshold;
uniform float uNoiseScale1;
uniform float uNoiseScale2;
uniform float uNoiseSpeed1;
uniform float uNoiseSpeed2;
uniform float uNoiseMix1;
uniform float uNoiseMix2;
uniform float uNoiseDepthInfluence;
uniform float uRippleFrequency;
uniform float uRippleInnerEdge;
uniform float uRippleOuterEdge;
uniform float uBreakupMin;
uniform float uBreakupMax;
uniform float uWaterDepthFade;
uniform float uDiscardThreshold;
uniform float uRippleOpacity;
uniform float uSplashesRatio;
uniform float uSplashesNoiseFrequency;
uniform float uSplashesTimeFrequency;
uniform float uSplashesThickness;
uniform float uSplashesEdgeAttenuationLow;
uniform float uSplashesEdgeAttenuationHigh;
uniform float uSplashesCenterMin;
uniform float uSplashesCenterMax;
uniform float uIceRatio;
uniform float uIceNoiseFrequency;
uniform vec3 uIceColor;

varying vec2 vUv;
varying vec3 vWorldPosition;


float hash(float n) {
    return fract(sin(n) * 43758.5453123);
}

float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec2 hash22(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453123);
}

vec3 voronoi(vec2 uv, float repeat) {
    vec2 cellId = vec2(0.0);
    uv *= repeat;
    vec2 i = floor(uv);
    vec2 f = fract(uv);
    float minDist = 1.0;
    float minEdge = 1.0;
    vec2 bestId = vec2(0.0);

    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 neighbor = vec2(float(x), float(y));
            vec2 cell = mod(i + neighbor, repeat);
            vec2 point = hash22(cell);
            vec2 diff = neighbor + point - f;
            float dist = length(diff);

            if (dist < minDist) {
                minEdge = minDist;
                minDist = dist;
                bestId = i + neighbor;
            } else if (dist < minEdge) {
                minEdge = dist;
            }
        }
    }

    cellId = fract(bestId / repeat);
    return vec3(minDist, minEdge - minDist, hash22(cellId).x);
}
```

### 8. `src/Shaders/Chunks/water/water.vertex_begin_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/water/water.vertex_begin_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/water/water.vertex_begin_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 8/8

```glsl
#include <begin_vertex>

vec4 worldPos = modelMatrix * vec4(position, 1.0);
vec2 heightUv = (worldPos.xz + uGroundSize.xz * 0.5) / uGroundSize.xz;

vUv = heightUv;
vWorldPosition = worldPos . xyz;
```

### 9. `src/Shaders/Chunks/water/water.vertex_common_chunk.glsl`

- **原文件链接**: [src/Shaders/Chunks/water/water.vertex_common_chunk.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Chunks/water/water.vertex_common_chunk.glsl) | **筛选评分**: 34 | **显示行数**: 5/5

```glsl
#include <common>
uniform vec3 uGroundSize;
varying vec2 vUv;
varying vec3 vWorldPosition;
```

### 10. `src/Shaders/Materials/lightning/fragment.glsl`

- **原文件链接**: [src/Shaders/Materials/lightning/fragment.glsl](https://github.com/SahilK-027/Elemental-Serenity/blob/main/src/Shaders/Materials/lightning/fragment.glsl) | **筛选评分**: 26 | **显示行数**: 23/23

```glsl
uniform float uTime;
uniform float uStartTime;
uniform float uDuration;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uIntensity;

varying vec2 vUv;
varying float vProgress;

void main() {
    float localTime = uTime - uStartTime;
    float timeProgress = clamp(localTime / uDuration, 0.0, 1.0);

    float alpha = 1.0 - timeProgress;

    vec3 mixedColor = mix(uColorA, uColorB, vProgress);

    vec3 finalColor = mixedColor * uIntensity;

    gl_FragColor = vec4(finalColor * 1.3, alpha);
}
```

