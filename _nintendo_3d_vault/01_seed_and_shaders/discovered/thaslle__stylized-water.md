# thaslle/stylized-water

- **来源类型**: 扩展检索 (r3f_stylized_game)
- **仓库 URL**: https://github.com/thaslle/stylized-water
- **在线 Demo**: https://stylized-water.vercel.app
- **Stars**: 77
- **最近更新**: 2025-03-04T09:03:19Z
- **License**: MIT
- **所属维度**: 着色器
- **核心视觉亮点**: 风格化水面/岸边白沫
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 3 (美学评分 3 (>=2))
- **仓库描述**: A cartoon-style water effect with custom shaders, optimized for performance, built with React Three Fiber.
- **Topics**: react, react-three-fiber, three-js
- **技术特征标签**: `foam/water/wave`
- **提取色值常量**: `#00FCCD` `#1CEEFF`

## 自动技术要点摘要

- 着色器与材质：foam/water/wave
- 色板常量示例：#00FCCD, #1CEEFF

## README 摘要

_A cartoon-style water effect with custom shaders, optimized for performance, built with React Three Fiber._ https://github.com/user-attachments/assets/7b0f4d48-07fb-4e38-94a7-00d314203ef4 Article on Codrops Demo Run this demo on a local server. - Custom Shader Material by Far...

## 核心源码片段（共提取 10 个文件）

### 1. `src/components/Water/shaders/fragment.glsl`

- **原文件链接**: [src/components/Water/shaders/fragment.glsl](https://github.com/thaslle/stylized-water/blob/main/src/components/Water/shaders/fragment.glsl) | **筛选评分**: 26 | **显示行数**: 98/98

```glsl
varying vec2 csm_vUv;

uniform float uTime;
uniform vec3 uColorNear;
uniform vec3 uColorFar;
uniform float uTextureSize;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187,  // (3.0-sqrt(3.0))/6.0
                        0.366025403784439,  // 0.5*(sqrt(3.0)-1.0)
                        -0.577350269189626,  // -1.0 + 2.0 * C.x
                        0.024390243902439); // 1.0 / 41.0
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i); // Avoid truncation effects in permutation
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
        + i.x + vec3(0.0, i1.x, 1.0 ));

    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
}

void main() {

    // Set the current color as the base color.
    vec3 finalColor = csm_FragColor.rgb;
    
    // Set an initial alpha value
    vec3 alpha = vec3(1.0);

    // Invert texture size
    float textureSize = 100.0 - uTextureSize;

    // Generate noise for the base texture
    float noiseBase = snoise(csm_vUv * (textureSize * 2.8) + sin(uTime * 0.3));
    noiseBase = noiseBase * 0.5 + 0.5;
    vec3 colorBase = vec3(noiseBase);

    // Calculate foam effect using smoothstep and thresholding
    vec3 foam = smoothstep(0.08, 0.001, colorBase);
    foam = step(0.5, foam);  // binary step to create foam effect

    // Generate additional noise for waves
    float noiseWaves = snoise(csm_vUv * textureSize + sin(uTime * -0.1));
    noiseWaves = noiseWaves * 0.5 + 0.5;
    vec3 colorWaves = vec3(noiseWaves);

    // Apply smoothstep for wave thresholding
    float threshold = 0.6 + 0.01 * sin(uTime * 2.0);   // threshold for waves oscillates between 0.6 and 0.61
    vec3 waveEffect = 1.0 - (smoothstep(threshold + 0.03, threshold + 0.032, colorWaves) + 
                            smoothstep(threshold, threshold - 0.01, colorWaves));

    // Binary step to increase the wave pattern thickness
    waveEffect = step(0.5, waveEffect);

    // Combine wave and foam effects
    vec3 combinedEffect = min(waveEffect + foam, 1.0);

    // Applying a gradient based on distance
    float vignette = length(csm_vUv - 0.5) * 1.5;
    vec3 baseEffect = smoothstep(0.1, 0.3, vec3(vignette));
    vec3 baseColor = mix(finalColor, uColorFar, baseEffect);

    combinedEffect = min(waveEffect + foam, 1.0);
    combinedEffect = mix(combinedEffect, vec3(0.0), baseEffect);

    // Sample foam to maintain constant alpha of 1.0
    vec3 foamEffect = mix(foam, vec3(0.0), baseEffect);
    
    // Set the final color
    finalColor = (1.0 - combinedEffect) * baseColor + combinedEffect;
    
    // Managing the alpha based on the distance
    alpha = mix(vec3(0.2), vec3(1.0), foamEffect);
    alpha = mix(alpha, vec3(1.0), vignette + 0.5);

    // Output the final color
    csm_FragColor = vec4(finalColor, alpha);
    
}
```

### 2. `src/components/Water/shaders/vertex.glsl`

- **原文件链接**: [src/components/Water/shaders/vertex.glsl](https://github.com/thaslle/stylized-water/blob/main/src/components/Water/shaders/vertex.glsl) | **筛选评分**: 26 | **显示行数**: 21/21

```glsl
varying vec2 csm_vUv;

uniform float uTime;
uniform float uWaveSpeed;
uniform float uWaveAmplitude;

void main() {
  
  // Send the uv coordinates to fragmentShader
  csm_vUv = uv;

  // Modify the y position based on sine function, oscillating up and down over time
  float sineOffset = sin(uTime * uWaveSpeed) * uWaveAmplitude;

  // Apply the sine offset to the y component of the position
  vec3 modifiedPosition = position;
  modifiedPosition.z += sineOffset; // z used as y because element is rotated
  
  csm_Position = modifiedPosition;
  
}
```

### 3. `src/components/Rocks/shaders/fragment.glsl`

- **原文件链接**: [src/components/Rocks/shaders/fragment.glsl](https://github.com/thaslle/stylized-water/blob/main/src/components/Rocks/shaders/fragment.glsl) | **筛选评分**: 22 | **显示行数**: 37/37

```glsl
varying vec3 csm_vPositionW;

uniform float uTime;
uniform float uWaterLevel;
uniform float uWaveSpeed;
uniform float uWaveAmplitude;
uniform float uFoamDepth;
uniform vec3 uMossColor;

void main() {
    
    // Set the current color as the base color
    vec3 baseColor = csm_DiffuseColor.rgb;

    // Paint lower Y with a different color to simulate moss
    float mossFactor = smoothstep(uWaterLevel + 0.3, uWaterLevel - 0.05, csm_vPositionW.y);
    baseColor = mix(baseColor, uMossColor, mossFactor);

    // Foam Effect
    // Get the y position based on sine function, oscillating up and down over time
    float sineOffset = sin(uTime * uWaveSpeed) * uWaveAmplitude;

    // The current dynamic water height
    float currentWaterHeight = uWaterLevel + sineOffset;

    float stripe = smoothstep(currentWaterHeight + 0.01, currentWaterHeight - 0.01, csm_vPositionW.y)
                 - smoothstep(currentWaterHeight + uFoamDepth + 0.01, currentWaterHeight + uFoamDepth - 0.01, csm_vPositionW.y);

    vec3 stripeColor = vec3(1.0, 1.0, 1.0); // White stripe

    // Apply the foam strip to baseColor    
    vec3 finalColor = mix(baseColor - stripe, stripeColor, stripe);
    
    // Output the final color
    csm_DiffuseColor = vec4(finalColor, 1.0);
    
}
```

### 4. `src/components/Rocks/shaders/vertex.glsl`

- **原文件链接**: [src/components/Rocks/shaders/vertex.glsl](https://github.com/thaslle/stylized-water/blob/main/src/components/Rocks/shaders/vertex.glsl) | **筛选评分**: 22 | **显示行数**: 5/5

```glsl
varying vec3 csm_vPositionW;

void main() {
  csm_vPositionW = (modelMatrix * vec4(position, 1.0)).xyz;
}
```

### 5. `src/components/Terrain/shaders/fragment.glsl`

- **原文件链接**: [src/components/Terrain/shaders/fragment.glsl](https://github.com/thaslle/stylized-water/blob/main/src/components/Terrain/shaders/fragment.glsl) | **筛选评分**: 22 | **显示行数**: 46/46

```glsl
varying vec3 csm_vPositionW;

uniform float uTime;
uniform float uWaterLevel;
uniform float uWaveSpeed;
uniform float uWaveAmplitude;
uniform float uFoamDepth;
uniform vec3 uGrassColor;
uniform vec3 uUnderwaterColor;

void main() {
    
    // Set the current color as the base color
    vec3 baseColor = csm_DiffuseColor.rgb;

    // Darken the base color at lower Y values to simulate wet sand
    float heightFactor = smoothstep(uWaterLevel + 1.0, uWaterLevel, csm_vPositionW.y);
    baseColor = mix(baseColor, baseColor * 0.5, heightFactor);
    
    // Blend underwater color with base planeMesh to add depth to the ocean bottom
    float oceanFactor = smoothstep(min(uWaterLevel - 0.4, 0.2), 0.0, csm_vPositionW.y);
    baseColor = mix(baseColor, uUnderwaterColor, oceanFactor);

    // Add grass to the higher areas of the terrain
    float grassFactor = smoothstep(uWaterLevel + 0.8, max(uWaterLevel + 1.6, 3.0), csm_vPositionW.y);
    baseColor = mix(baseColor, uGrassColor, grassFactor);
    
    // Foam Effect
    // Get the y position based on sine function, oscillating up and down over time
    float sineOffset = sin(uTime * uWaveSpeed) * uWaveAmplitude;

    // The current dynamic water height
    float currentWaterHeight = uWaterLevel + sineOffset;

    float stripe = smoothstep(currentWaterHeight + 0.01, currentWaterHeight - 0.01, csm_vPositionW.y)
                 - smoothstep(currentWaterHeight + uFoamDepth + 0.01, currentWaterHeight + uFoamDepth - 0.01, csm_vPositionW.y);

    vec3 stripeColor = vec3(1.0, 1.0, 1.0); // White stripe

    // Apply the foam strip to baseColor    
    vec3 finalColor = mix(baseColor - stripe, stripeColor, stripe);
    
    // Output the final color
    csm_DiffuseColor = vec4(finalColor, 1.0);
    
}
```

### 6. `src/components/Terrain/shaders/vertex.glsl`

- **原文件链接**: [src/components/Terrain/shaders/vertex.glsl](https://github.com/thaslle/stylized-water/blob/main/src/components/Terrain/shaders/vertex.glsl) | **筛选评分**: 22 | **显示行数**: 5/5

```glsl
varying vec3 csm_vPositionW;

void main() {
  csm_vPositionW = (modelMatrix * vec4(position, 1.0)).xyz;
}
```

### 7. `src/ui/index.jsx`

- **原文件链接**: [src/ui/index.jsx](https://github.com/thaslle/stylized-water/blob/main/src/ui/index.jsx) | **筛选评分**: 14 | **显示行数**: 13/13

```jsx
import { Sound } from "./Sound"
import s from "./ui.module.scss"

export const UI = () => {
  return (
    <div className={s.ui}>
      <div className={s.top}>
        <Sound />
      </div>
    </div>
  )
}
```

### 8. `src/components/Water/index.jsx`

- **原文件链接**: [src/components/Water/index.jsx](https://github.com/thaslle/stylized-water/blob/main/src/components/Water/index.jsx) | **筛选评分**: 14 | **显示行数**: 124/124

```jsx
import * as THREE from "three"
import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useControls } from "leva"
import CustomShaderMaterial from "three-custom-shader-material"

import { useStore } from "../../hooks/useStore"

import vertexShader from "./shaders/vertex.glsl"
import fragmentShader from "./shaders/fragment.glsl"

export const Water = () => {
  // Global states
  const waterLevel = useStore((state) => state.waterLevel)
  const waveSpeed = useStore((state) => state.waveSpeed)
  const waveAmplitude = useStore((state) => state.waveAmplitude)
  const foamDepth = useStore((state) => state.foamDepth)

  // Interactive water parameters
  const {
    COLOR_BASE_NEAR,
    COLOR_BASE_FAR,
    WATER_LEVEL,
    WAVE_SPEED,
    WAVE_AMPLITUDE,
    TEXTURE_SIZE,
    FOAM_DEPTH
  } = useControls("Water", {
    COLOR_BASE_NEAR: { value: "#00fccd", label: "Near" },
    COLOR_BASE_FAR: { value: "#1ceeff", label: "Far" },
    WATER_LEVEL: {
      value: waterLevel,
      min: 0.5,
      max: 5.0,
      step: 0.1,
      label: "Water Level"
    },
    WAVE_SPEED: {
      value: waveSpeed,
      min: 0.5,
      max: 2.0,
      step: 0.1,
      label: "Wave Speed"
    },
    WAVE_AMPLITUDE: {
      value: waveAmplitude,
      min: 0.05,
      max: 0.5,
      step: 0.05,
      label: "Wave Amplitude"
    },
    TEXTURE_SIZE: {
      value: 45,
      min: 1,
      max: 80,
      step: 1,
      label: "Texture Size"
    },
    FOAM_DEPTH: {
      value: foamDepth,
      min: 0.01,
      max: 0.5,
      step: 0.01,
      label: "Foam"
    }
  })

  // Convert color hex values to Three.js Color objects
  const COLOR_FAR = useMemo(
    () => new THREE.Color(COLOR_BASE_FAR),
    [COLOR_BASE_FAR]
  )

  // Material
  const materialRef = useRef()

  // Update shader uniforms whenever control values change
  useEffect(() => {
    if (!materialRef.current) return

    materialRef.current.uniforms.uColorFar.value = COLOR_FAR
    materialRef.current.uniforms.uWaveSpeed.value = WAVE_SPEED
    materialRef.current.uniforms.uWaveAmplitude.value = WAVE_AMPLITUDE
    materialRef.current.uniforms.uTextureSize.value = TEXTURE_SIZE
  }, [COLOR_FAR, WAVE_SPEED, WAVE_AMPLITUDE, TEXTURE_SIZE])

  // Update global states
  useEffect(() => {
    useStore.setState(() => ({
      waterLevel: WATER_LEVEL,
      waveSpeed: WAVE_SPEED,
      waveAmplitude: WAVE_AMPLITUDE,
      foamDepth: FOAM_DEPTH
    }))
  }, [WAVE_SPEED, WAVE_AMPLITUDE, WATER_LEVEL, FOAM_DEPTH])

  // Update shader time
  useFrame(({ clock }) => {
    if (!materialRef.current) return
    materialRef.current.uniforms.uTime.value = clock.getElapsedTime()
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={WATER_LEVEL}>
      <planeGeometry args={[256, 256]} />
      <CustomShaderMaterial
        ref={materialRef}
        baseMaterial={THREE.MeshStandardMaterial}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uColorFar: { value: COLOR_FAR },
          uWaveSpeed: { value: WAVE_SPEED },
          uWaveAmplitude: { value: WAVE_AMPLITUDE },
          uTextureSize: { value: TEXTURE_SIZE }
        }}
        color={COLOR_BASE_NEAR}
        transparent
      />
    </mesh>
  )
}
```

### 9. `src/ui/Loading/index.jsx`

- **原文件链接**: [src/ui/Loading/index.jsx](https://github.com/thaslle/stylized-water/blob/main/src/ui/Loading/index.jsx) | **筛选评分**: 14 | **显示行数**: 49/49

```jsx
import { clsx } from "clsx"
import { useEffect, useState } from "react"
import { useProgress } from "@react-three/drei"

import { useStore } from "../../hooks/useStore"

import s from "./loading.module.scss"

export const Loading = () => {
  const { progress, active } = useProgress()
  const [showLoader, setShowLoader] = useState(true)

  const ready = useStore((state) => state.ready)
  const setReady = useStore((state) => state.setReady)

  // Set a delay time to hide loader
  useEffect(() => {
    if (active) return

    setReady(true)
    const delayHide = setTimeout(() => setShowLoader(false), 5000)

    return () => {
      clearTimeout(delayHide)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  return (
    showLoader && (
      <div
        className={clsx(
          s.wrapper,
          { [s.loaded]: !active },
          { [s.hide]: ready }
        )}
      >
        <div className={s.loading}>
          <div className={s.loader}>
            <span
              style={{ clipPath: `inset(0 ${100 - progress}% 0 0 round 3em)` }}
            ></span>
          </div>
        </div>
      </div>
    )
  )
}
```

### 10. `src/ui/Sound/index.jsx`

- **原文件链接**: [src/ui/Sound/index.jsx](https://github.com/thaslle/stylized-water/blob/main/src/ui/Sound/index.jsx) | **筛选评分**: 14 | **显示行数**: 62/62

```jsx
import { clsx } from "clsx"

import { useStore } from "../../hooks/useStore"
import { Volume } from "./icons"

import s from "./sound.module.scss"

export const Sound = () => {
  const audioEnabled = useStore((state) => state.audioEnabled)
  const setAudioEnabled = useStore((state) => state.setAudioEnabled)

  const handleSound = () => {
    setAudioEnabled(!audioEnabled)
  }

  return (
    <div className={s.volume}>
      <button
        className={clsx(s.toggle, { [s.enabled]: audioEnabled })}
        onClick={() => handleSound()}
      >
        <Volume />
        <div className={s.label}>
          <SplitText>Enable sound</SplitText>
        </div>
      </button>
    </div>
  )
}

const SplitText = ({ children, delay = 0.2, time = 0.02 }) => {
  if (!children) return null

  const text = typeof children === "string" ? children : children.toString()
  const splitWord = text.split(" ")

  let universalCounter = 0 // Universal counter for all letters

  return (
    <>
      {splitWord.map((w, i) => (
        <span key={i} className={s.word}>
          {w.split("").map((c, il) => {
            const lDelay = delay + universalCounter * time
            universalCounter++

            return (
              <span
                key={il}
                className={s.letter}
                style={{ animationDelay: `${lDelay}s` }}
              >
                {c}
              </span>
            )
          })}
        </span>
      ))}
    </>
  )
}
```

