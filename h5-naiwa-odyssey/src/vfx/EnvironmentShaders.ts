import * as THREE from 'three';

export interface EnvShadersBundle {
  skyUniforms: { uTime: { value: number } };
  waterUniforms: {
    uTime: { value: number };
    uSplashPos: { value: THREE.Vector3 };
    uSplashAmp: { value: number };
  };
  update: (elapsed: number, splashPos?: THREE.Vector3, splashAmp?: number) => void;
}

/**
 * 2.0 任天堂阳光海湾天空穹顶 + 340m 三层风格化光学海湾着色器
 * - 天空渐变与线性空气雾 (#A8E4FF) 及晴空地平色 (#8CE0FF → #38A8FF) 精确对齐
 * - 水面含岛屿距离场与三层光学效果：
 *   1) 浅滩翡翠青 (#2CF2FF) → 中海晴蓝 (#24A8F5) → 远海深钴蓝 (#1366B8) 深度渐变
 *   2) 双层平滑滚动波纹扰动法线 + 阶梯碎银高光 + 视角 Fresnel 晴空反射 (#8CE0FF)
 *   3) 浅滩 (distCoast < 6.0) 流动青白网格焦散 + 海岸白色涌浪泡沫 + 入水涟漪
 * - 所有颜色由初始化阶段的 THREE.Color uniform 传入（自动 sRGB→Linear），渲染循环零对象分配且严格 NaN-safe
 */
export function buildEnvironmentShaders(
  parent: THREE.Group,
  waterBounds: { minX: number; maxX: number; minZ: number; maxZ: number; y: number },
): EnvShadersBundle {
  const skyUniforms = {
    uTime: { value: 0 },
    uHorizonCol: { value: new THREE.Color('#A8E4FF') },
    uMidSkyCol: { value: new THREE.Color('#8CE0FF') },
    uZenithCol: { value: new THREE.Color('#38A8FF') },
    uSunGlowCol: { value: new THREE.Color('#FFF8E7') },
    uCloudCol: { value: new THREE.Color('#FFFDF7') },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uHorizonCol;
      uniform vec3 uMidSkyCol;
      uniform vec3 uZenithCol;
      uniform vec3 uSunGlowCol;
      uniform vec3 uCloudCol;
      varying vec3 vWorldDir;
      void main() {
        vec3 dir = normalize(vWorldDir + vec3(1e-5));
        float h = clamp(dir.y, -0.1, 1.0);

        vec3 col = mix(uHorizonCol, uMidSkyCol, smoothstep(-0.02, 0.14, h));
        col = mix(col, uZenithCol, pow(max(0.0001, smoothstep(0.10, 0.85, h)), 0.85));

        // 太阳盘与大气暖晕（方向匹配主光源 (22, 42, 26)）
        vec3 sunDir = normalize(vec3(22.0, 42.0, 26.0));
        float sunDot = max(0.0, dot(dir, sunDir));
        float sunHalo = pow(max(0.0001, sunDot), 10.0) * 0.24;
        float sunDisc = smoothstep(0.994, 0.997, sunDot);
        col += uSunGlowCol * sunHalo;
        col = mix(col, uSunGlowCol, sunDisc * 0.9);

        // 高空柔和带状流云
        float cu = dir.x * 3.8 + uTime * 0.018;
        float cv = dir.z * 3.4 - uTime * 0.012;
        float band = sin(cu * 2.0 + cos(cv * 1.4)) * cos(cv * 1.8);
        float cloudMask = smoothstep(0.34, 0.48, band) * smoothstep(0.04, 0.22, dir.y) * (1.0 - smoothstep(0.45, 0.82, dir.y));
        col = mix(col, uCloudCol, cloudMask * 0.52);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(240, 32, 20), skyMat);
  skyDome.renderOrder = -10;
  parent.add(skyDome);

  // 340 x 340m 无限海湾水面，居中于群岛跨度中点
  const seaSize = 340;
  const seaCenterX = 8;
  const seaCenterZ = -34;

  const waterUniforms = {
    uTime: { value: 0 },
    uSplashPos: { value: new THREE.Vector3(0, waterBounds.y, -15) },
    uSplashAmp: { value: 0 },
    uShallowCol: { value: new THREE.Color('#2CF2FF') },
    uMidSeaCol: { value: new THREE.Color('#24A8F5') },
    uDeepSeaCol: { value: new THREE.Color('#1366B8') },
    uSkyReflectCol: { value: new THREE.Color('#8CE0FF') },
    uFogColor: { value: new THREE.Color('#A8E4FF') },
    uFogNear: { value: 50.0 },
    uFogFar: { value: 205.0 },
  };
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: waterUniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float w1 = sin(wp.x * 0.45 + uTime * 2.1) * 0.065;
        float w2 = cos(wp.z * 0.52 - uTime * 1.75) * 0.065;
        wp.y += w1 + w2;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSplashPos;
      uniform float uSplashAmp;
      uniform vec3 uShallowCol;
      uniform vec3 uMidSeaCol;
      uniform vec3 uDeepSeaCol;
      uniform vec3 uSkyReflectCol;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      float boxDist(vec2 p, vec2 c, vec2 halfExt) {
        vec2 d = abs(p - c) - halfExt;
        return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
      }

      float islandDist(vec2 p) {
        float d = boxDist(p, vec2(0.0, 5.0), vec2(11.0, 11.0));
        d = min(d, boxDist(p, vec2(-6.5, -15.0), vec2(3.25, 3.25)));
        d = min(d, boxDist(p, vec2(8.0, -15.0), vec2(3.25, 3.75)));
        d = min(d, boxDist(p, vec2(21.0, -17.0), vec2(8.0, 8.0)));
        d = min(d, boxDist(p, vec2(21.0, -32.0), vec2(3.75, 3.75)));
        d = min(d, boxDist(p, vec2(13.0, -38.0), vec2(4.25, 4.25)));
        d = min(d, boxDist(p, vec2(0.0, -51.0), vec2(4.5, 4.0)));
        d = min(d, boxDist(p, vec2(0.0, -66.0), vec2(13.0, 12.0)));
        // 远景礁岛（匹配 WorldPropKit 坐标）
        d = min(d, length(p - vec2(-36.0, -36.0)) - 7.5);
        d = min(d, length(p - vec2(46.0, -28.0)) - 8.5);
        d = min(d, length(p - vec2(16.0, -104.0)) - 11.0);
        return d;
      }

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float waveHeight(vec2 p, float t) {
        vec2 uv1 = p * 0.34 + vec2(t * 0.28, t * 0.16);
        vec2 uv2 = p * 0.68 + vec2(-t * 0.24, t * 0.31);
        float n1 = valueNoise(uv1);
        float n2 = valueNoise(uv2);
        float swell = sin(p.x * 0.42 + p.y * 0.25 + t * 1.45) * 0.16
                    + cos(p.y * 0.56 - p.x * 0.22 - t * 1.15) * 0.14;
        return n1 * 0.56 + n2 * 0.28 + swell;
      }

      float causticWeb(vec2 uv, float t) {
        float warp = valueNoise(uv * 0.55 + vec2(t * 0.18, -t * 0.14)) * 1.35;
        vec2 p1 = uv * 1.15 + vec2(t * 0.34, -t * 0.26) + warp;
        vec2 p2 = vec2(uv.x * 0.86 - uv.y * 0.50, uv.x * 0.50 + uv.y * 0.86) * 1.28 + vec2(-t * 0.29, t * 0.31) - warp * 0.85;
        float g1 = abs(sin(p1.x * 2.1 + cos(p1.y * 1.85)) + cos(p1.y * 2.05 - sin(p1.x * 1.6)));
        float g2 = abs(sin(p2.x * 2.25 - cos(p2.y * 1.95)) + cos(p2.y * 2.15 + sin(p2.x * 1.75)));
        float line1 = 1.0 - smoothstep(0.0, 0.50, g1);
        float line2 = 1.0 - smoothstep(0.0, 0.52, g2);
        return clamp(line1 * 0.62 + line2 * 0.62 + line1 * line2 * 0.45, 0.0, 1.0);
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float distCoast = islandDist(p);

        // 1) 深度渐变：浅滩翡翠青 (#2CF2FF) -> 中海晴蓝 (#24A8F5) -> 远海深钴蓝 (#1366B8)
        float nLow = valueNoise(p * 0.18 + vec2(uTime * 0.08, -uTime * 0.06));
        float coastDepth = max(0.0, distCoast + (nLow - 0.5) * 0.45);
        vec3 seaCol = mix(uShallowCol, uMidSeaCol, smoothstep(0.2, 5.2, coastDepth));
        seaCol = mix(seaCol, uDeepSeaCol, smoothstep(6.0, 26.0, coastDepth));

        // 2) 双层平滑滚动波纹扰动法线
        float eps = 0.18;
        float hL = waveHeight(p - vec2(eps, 0.0), uTime);
        float hR = waveHeight(p + vec2(eps, 0.0), uTime);
        float hD = waveHeight(p - vec2(0.0, eps), uTime);
        float hU = waveHeight(p + vec2(0.0, eps), uTime);
        vec3 N = normalize(vec3((hL - hR) * 0.85, 1.0, (hD - hU) * 0.85));

        vec3 toCam = cameraPosition - vWorldPos;
        float camDist = length(toCam);
        vec3 V = toCam / max(camDist, 1e-4);
        vec3 L = normalize(vec3(22.0, 42.0, 26.0));
        vec3 H = normalize(L + V + vec3(0.0, 1e-4, 0.0));

        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float ndl = clamp(dot(N, L), 0.0, 1.0);
        float ndh = clamp(dot(N, H), 0.0, 1.0);

        // 3) 浅滩流动焦散（distCoast < 6.0）
        float shallowMask = (1.0 - smoothstep(0.4, 6.0, max(0.0, distCoast))) * smoothstep(-0.35, 0.3, distCoast);
        float caustics = causticWeb(p * 0.85, uTime);
        vec3 causticTint = mix(uShallowCol, vec3(1.0), 0.72);
        seaCol += causticTint * caustics * shallowMask * (0.28 + 0.24 * pow(max(0.0001, ndv), 0.55));

        // 视角 Fresnel：平视远海更反射晴空 (#8CE0FF)，俯视近岸更透亮
        float fresnel = pow(max(0.0001, 1.0 - ndv), 3.2);
        float skyReflFactor = clamp(0.06 + fresnel * 0.64, 0.0, 0.70) * mix(0.42, 1.0, smoothstep(0.5, 10.0, max(0.0, distCoast)));
        seaCol = mix(seaCol, uSkyReflectCol, skyReflFactor);

        // 波纹柔和丝带高光 + 有机跳动日光碎银光斑
        float distFade = 1.0 - smoothstep(35.0, 125.0, camDist);
        float crest = waveHeight(p * 1.15, uTime * 1.12);
        float rippleBand = smoothstep(0.68, 0.84, crest) * (0.45 + 0.55 * ndl);
        seaCol = mix(seaCol, mix(uSkyReflectCol, vec3(1.0), 0.55), rippleBand * 0.24 * distFade);

        float specCore = pow(max(0.0001, ndh), 14.0);
        float glintN1 = valueNoise(p * 1.55 + vec2(uTime * 0.72, -uTime * 0.44));
        float glintN2 = valueNoise(p * 2.15 + vec2(-uTime * 0.58, uTime * 0.64));
        float sparkleField = (glintN1 * 0.58 + glintN2 * 0.42) * 0.66 + specCore * 0.64;
        float silverGlint = smoothstep(0.69, 0.80, sparkleField) * distFade;
        seaCol = mix(seaCol, vec3(1.0, 0.99, 0.95), silverGlint * 0.82);

        // 环岛海岸白色涌浪泡沫带
        float foamNoise = valueNoise(p * 0.95 + vec2(uTime * 0.35, -uTime * 0.28));
        float shoreZone = 1.0 - smoothstep(0.0, 2.5, max(0.0, distCoast));
        float foamWave = sin(distCoast * 5.0 - uTime * 3.2 + (foamNoise - 0.5) * 1.6);
        float shoreFoam = shoreZone * smoothstep(0.24, 0.60, foamWave);
        float innerRim = (1.0 - smoothstep(0.0, 0.55, abs(distCoast))) * 0.88;
        float totalFoam = clamp(max(shoreFoam, innerRim), 0.0, 1.0);
        seaCol = mix(seaCol, vec3(0.97, 0.995, 1.0), totalFoam * 0.92);

        // 玩家入水实时扩圈涟漪
        float distSplash = length(p - uSplashPos.xz);
        float ripple = sin(distSplash * 5.5 - uTime * 11.0) * exp(-distSplash * 0.52) * max(0.0, uSplashAmp);
        float rippleMask = smoothstep(0.16, 0.25, ripple);
        seaCol = mix(seaCol, vec3(1.0), rippleMask * 0.9);

        // 远景线性空气雾 (#A8E4FF) 与天海交接融合
        float linearFog = clamp((camDist - uFogNear) / max(1.0, uFogFar - uFogNear), 0.0, 1.0);
        float radial = length(p - vec2(8.0, -34.0));
        float horizonBlend = smoothstep(95.0, 165.0, radial);
        float farFade = clamp(max(linearFog, horizonBlend), 0.0, 1.0);
        seaCol = mix(seaCol, uFogColor, farFade);

        float alpha = mix(0.78, 0.95, smoothstep(1.5, 14.0, max(0.0, distCoast)));
        alpha = mix(alpha, 0.96, fresnel * 0.35);
        alpha = mix(alpha, 1.0, clamp(totalFoam * 0.85 + farFade, 0.0, 1.0));
        gl_FragColor = vec4(max(seaCol, vec3(0.0)), clamp(alpha, 0.0, 1.0));
      }
    `,
  });

  const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(seaSize, seaSize, 72, 72), waterMat);
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.set(seaCenterX, waterBounds.y, seaCenterZ);
  parent.add(waterPlane);

  return {
    skyUniforms,
    waterUniforms,
    update: (elapsed: number, splashPos?: THREE.Vector3, splashAmp = 0) => {
      skyUniforms.uTime.value = elapsed;
      waterUniforms.uTime.value = elapsed;
      if (splashPos) waterUniforms.uSplashPos.value.copy(splashPos);
      waterUniforms.uSplashAmp.value = THREE.MathUtils.lerp(waterUniforms.uSplashAmp.value, splashAmp, 0.25);
    },
  };
}
