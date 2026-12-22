# sloemo01/diorama

- **来源类型**: 种子仓库 (Seed)
- **仓库 URL**: https://github.com/sloemo01/diorama
- **在线 Demo**: 无
- **Stars**: 806
- **最近更新**: 2026-11-16T13:06:59Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 卡通色阶/Toon 着色；风格化水面/岸边白沫；箱庭微缩景观构图
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 11 (美学评分 11 (>=2))
- **仓库描述**: Playbook and Three.js code kit for detailed dioramas: classic pixel art, stroked toon or pixel + stroke; two intake gates for look and model sourcing; free orbit, palette snap and ink; animated toy-scale cast; per-entity frame QA.
- **Topics**: agent-skill, agent-skill-repository, agent-skills, ai-agents, creative-coding, diorama, game-art, pixel-art, pixelation, procedural-art, procedural-generation, skill, three-js, threejs, webgl
- **技术特征标签**: `HemisphereLight` `DirectionalLight` `PerspectiveCamera` `foam/water/wave` `shadowMap`
- **提取色值常量**: `0xD6ECF6` `0x6F6A60` `0xFFF8EE` `0xA9CBE2` `0x74CFD2` `0x3F9397` `0x2A707A` `0xFFFFFF` `0xB9B2A4` `0xE8E2D4`

## 自动技术要点摘要

- 光源配置：检测到 HemisphereLight + DirectionalLight
- 相机与后处理：PerspectiveCamera
- 着色器与材质：foam/water/wave
- 阴影与色调映射：shadowMap
- 色板常量示例：0xD6ECF6, 0x6F6A60, 0xFFF8EE, 0xA9CBE2, 0x74CFD2, 0x3F9397

## README 摘要

**A playbook and code kit for detailed Three.js dioramas. It asks two questions before the first mesh: which of three looks to build in, and whether the models come from libraries or from your own geometry.** Pikachu vs Charizard , 45 s &nbsp;·&nbsp; Dust Kings , 38 s &nbsp;·&...

## 核心源码片段（共提取 6 个文件）

### 1. `verify/water/src/scene/lighting.js`

- **原文件链接**: [verify/water/src/scene/lighting.js](https://github.com/sloemo01/diorama/blob/main/verify/water/src/scene/lighting.js) | **筛选评分**: 24 | **显示行数**: 51/51

```js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createLighting(renderer, scene) {
  const hemi = new THREE.HemisphereLight(0xd6ecf6, 0x6f6a60, 0.24);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff8ee, 3.3);
  sun.position.set(-15, 19.5, 17);
  sun.target.position.set(0, -0.4, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -13;
  sun.shadow.camera.right = 13;
  sun.shadow.camera.top = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 1.0;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0xa9cbe2, 0.46);
  fill.position.set(19, 13, -15);
  fill.target.position.set(0, -0.5, 0);
  scene.add(fill);
  scene.add(fill.target);

  // Aquatic subjects set scene.userData.aquatic = true before lighting.
  // A dry scene must not get a cyan bounce from below the deck.
  let waterBounce = null;
  if (scene.userData.aquatic) {
    waterBounce = new THREE.PointLight(0x74cfd2, 1.7, 11, 2.0);
    waterBounce.position.set(0.3, -0.9, 0.0);
    scene.add(waterBounce);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const env = pmrem.fromScene(envScene, 0.035).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.18;
  pmrem.dispose();
  envScene.dispose?.();

  return { sun, hemi, fill, waterBounce, env };
}
```

### 2. `verify/water/src/scene/camera.js`

- **原文件链接**: [verify/water/src/scene/camera.js](https://github.com/sloemo01/diorama/blob/main/verify/water/src/scene/camera.js) | **筛选评分**: 20 | **显示行数**: 88/88

```js
import * as THREE from 'three';

/**
 * Locked three-quarter camera. Distance is solved against a set of fit points
 * (slab corners plus the tops of tall props) so the play keeps its white
 * margin at every aspect ratio. Nothing here orbits or drifts.
 */
export const CAMERA = {
  fov: 20.5,
  azimuth: (45.0 * Math.PI) / 180,
  elevation: (33.0 * Math.PI) / 180,
  target: new THREE.Vector3(0, -0.15, 0),
  fillX: 0.84,
  fillY: 0.86,
};

/** Override this list for a different slab / landmark height. */
export const FIT_POINTS = [
  new THREE.Vector3(-10.5, 0.0, -7.0),
  new THREE.Vector3(10.5, 0.0, -7.0),
  new THREE.Vector3(10.5, 0.0, 7.0),
  new THREE.Vector3(-10.5, 0.0, 7.0),
  new THREE.Vector3(-10.5, -0.42, -7.0),
  new THREE.Vector3(10.5, -0.42, -7.0),
  new THREE.Vector3(10.5, -0.42, 7.0),
  new THREE.Vector3(-10.5, -0.42, 7.0),
  new THREE.Vector3(0.0, 3.6, 0.0),
];

export function cameraDirection(out = new THREE.Vector3()) {
  const ce = Math.cos(CAMERA.elevation);
  return out.set(
    ce * Math.cos(CAMERA.azimuth),
    Math.sin(CAMERA.elevation),
    ce * Math.sin(CAMERA.azimuth)
  );
}

function fits(dir, right, up, aspect, distance, points) {
  const tanHalf = Math.tan((CAMERA.fov * Math.PI) / 360);
  const p = new THREE.Vector3();
  for (const fit of points) {
    p.subVectors(fit, CAMERA.target);
    const depth = distance - p.dot(dir);
    if (depth < 0.4) return false;
    const x = p.dot(right) / (depth * tanHalf * aspect);
    const y = p.dot(up) / (depth * tanHalf);
    if (Math.abs(x) > CAMERA.fillX) return false;
    if (Math.abs(y) > CAMERA.fillY) return false;
  }
  return true;
}

export function solveDistance(aspect, points = FIT_POINTS) {
  const a = Math.max(0.3, aspect);
  const dir = cameraDirection();
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
  const up = new THREE.Vector3().crossVectors(dir, right).normalize();

  let lo = 5;
  let hi = 300;
  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) * 0.5;
    if (fits(dir, right, up, a, mid, points)) hi = mid;
    else lo = mid;
  }
  return hi;
}

export function createCamera(aspect = 1.16, points = FIT_POINTS) {
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, aspect, 0.5, 400);
  updateCamera(camera, aspect, points);
  return camera;
}

export function updateCamera(camera, aspect, points = FIT_POINTS) {
  const a = Math.max(0.3, aspect);
  const d = solveDistance(a, points);
  const dir = cameraDirection();
  camera.position.copy(CAMERA.target).addScaledVector(dir, d);
  camera.lookAt(CAMERA.target);
  camera.aspect = a;
  camera.near = Math.max(0.3, d * 0.01);
  camera.far = d * 4 + 80;
  camera.updateProjectionMatrix();
  camera.userData.distance = d;
}
```

### 3. `verify/water/src/scene/water.js`

- **原文件链接**: [verify/water/src/scene/water.js](https://github.com/sloemo01/diorama/blob/main/verify/water/src/scene/water.js) | **筛选评分**: 20 | **显示行数**: 51/51

```js
import * as THREE from 'three';
import { POOL } from '../config.js';
import { timeUniform } from '../core/materials.js';

/**
 * Flat, glassy water. A standard physical material keeps shadows, environment
 * reflection and tone mapping consistent with the rest of the diorama, which a
 * hand-written shader would otherwise have to reimplement per light.
 */
export function createWater() {
  const geo = new THREE.PlaneGeometry(12.94, 6.94, 10, 6);
  geo.rotateX(-Math.PI / 2);

  // Shallow end reads pale teal, the deep end nearly navy. Interpolated in
  // vertex colours so the surface itself carries the pool's depth.
  const pos = geo.attributes.position;
  const shallow = new THREE.Color(0x3f9397);
  const deep = new THREE.Color(0x2a707a);
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, (pos.getX(i) + 6.3) / 11.6));
    c.copy(shallow).lerp(deep, t * t * 0.85);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.4,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = POOL.waterY;
  mesh.renderOrder = 5;
  mesh.receiveShadow = true;
  mesh.userData.uniforms = { uTime: timeUniform };
  return mesh;
}
```

### 4. `verify/water/src/core/materials.js`

- **原文件链接**: [verify/water/src/core/materials.js](https://github.com/sloemo01/diorama/blob/main/verify/water/src/core/materials.js) | **筛选评分**: 16 | **显示行数**: 27/27

```js
import * as SVG from 'three';

/**
 * Minimal materials module for the water harness: the templates import
 * `timeUniform` from here, and the harness needs one deck and one tile colour.
 */
export const timeUniform = { value: 0 };

const std = (hex, opts = {}) =>
  new SVG.MeshStandardMaterial({
    color: new SVG.Color(hex),
    roughness: opts.roughness ?? 0.92,
    metalness: 0,
  });

export function createMaterials() {
  return {
    deck: std(0xb9b2a4),
    coping: std(0xe8e2d4),
    tile: std(0x7fb3b5, { roughness: 0.6 }),
    tileDeep: std(0x2f5f66),
    skin: std(0xe8bd98),
    suit: std(0x2f7f8f),
    slabEdge: std(0x8b8b86),
  };
}
```

### 5. `templates/lighting.js`

- **原文件链接**: [templates/lighting.js](https://github.com/sloemo01/diorama/blob/main/templates/lighting.js) | **筛选评分**: 13 | **显示行数**: 51/51

```js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createLighting(renderer, scene) {
  const hemi = new THREE.HemisphereLight(0xd6ecf6, 0x6f6a60, 0.24);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff8ee, 3.3);
  sun.position.set(-15, 19.5, 17);
  sun.target.position.set(0, -0.4, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -13;
  sun.shadow.camera.right = 13;
  sun.shadow.camera.top = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 70;
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 1.0;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0xa9cbe2, 0.46);
  fill.position.set(19, 13, -15);
  fill.target.position.set(0, -0.5, 0);
  scene.add(fill);
  scene.add(fill.target);

  // Aquatic subjects set scene.userData.aquatic = true before lighting.
  // A dry scene must not get a cyan bounce from below the deck.
  let waterBounce = null;
  if (scene.userData.aquatic) {
    waterBounce = new THREE.PointLight(0x74cfd2, 1.7, 11, 2.0);
    waterBounce.position.set(0.3, -0.9, 0.0);
    scene.add(waterBounce);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const env = pmrem.fromScene(envScene, 0.035).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.18;
  pmrem.dispose();
  envScene.dispose?.();

  return { sun, hemi, fill, waterBounce, env };
}
```

### 6. `verify/water/src/config.js`

- **原文件链接**: [verify/water/src/config.js](https://github.com/sloemo01/diorama/blob/main/verify/water/src/config.js) | **筛选评分**: 12 | **显示行数**: 27/27

```js
/**
 * Scene constants. Every template that draws water or walks a track reads these.
 * Values are metres.
 */
export const POOL = {
  waterY: 0.06,
  hx: 6.5,
  hz: 3.5,
  bottomY: -1.4,
};

export const SCENE = {
  slab: { hx: 7.4, hz: 4.4, thick: 0.42 },
};

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};

/** Deck height at a point. Flat here; a play with steps overrides it. */
export function groundY() {
  return 0;
}
```

