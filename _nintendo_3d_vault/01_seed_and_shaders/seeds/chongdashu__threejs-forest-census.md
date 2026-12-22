# chongdashu/threejs-forest-census

- **来源类型**: 种子仓库 (Seed)
- **仓库 URL**: https://github.com/chongdashu/threejs-forest-census
- **在线 Demo**: https://forestcensus.aioriented.dev
- **Stars**: 35
- **最近更新**: 2025-12-31T12:39:12Z
- **License**: Unspecified
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 高饱和玩具/粘土光滑质感
- **推荐复用方式**: 参考 MeshToonMaterial 渐变贴图（GradientMap）或自定义 GLSL 光照阶梯与描边 Pass
- **美学过滤评分**: 5 (美学评分 5 (>=2))
- **仓库描述**: A vibe coded 3D game inspired by the Mario Party mini game. Made with Codex CLI and Agent Skills
- **技术特征标签**: `toneMapping`
- **提取色值常量**: `0xFF00FF` `#FF00FF` `0xFFFFFF`

## 自动技术要点摘要

- 阴影与色调映射：toneMapping
- 色板常量示例：0xFF00FF, #FF00FF, 0xFFFFFF

## README 摘要

A single-scene Three.js experience where players count yellow chicks in a stylized voxel forest within 20 seconds. The repo is structured for static hosting (Vercel-ready) with a lightweight landing page that links to the game. Key rule: anything under `public/` gets deployed....

## 核心源码片段（共提取 2 个文件）

### 1. `.claude/skills/threejs-builder/scripts/gltf-calibration-helpers.mjs`

- **原文件链接**: [.claude/skills/threejs-builder/scripts/gltf-calibration-helpers.mjs](https://github.com/chongdashu/threejs-forest-census/blob/main/.claude/skills/threejs-builder/scripts/gltf-calibration-helpers.mjs) | **筛选评分**: 1 | **显示行数**: 145/145

```js
// GLTF Calibration Helpers (Three.js)
// Purpose: make the "reference frame contract" visible and provable in ~60 seconds.
//
// Usage (in your project):
//   import { attachGltfCalibrationHelpers } from './gltf-calibration-helpers.mjs';
//   attachGltfCalibrationHelpers({ scene, root: modelRoot, label: 'Hero' });
//
// Notes:
// - In Three.js, Object3D "forward" is local -Z.
// - getWorldDirection() returns the object's -Z axis in world space.

import * as THREE from 'three';

const DEFAULTS = Object.freeze({
  axisSize: 0.6,
  forwardArrowLength: 1.2,
  forwardArrowColor: 0xff00ff,
  boundsColor: 0xff00ff,
  labelColor: '#ff00ff',
  labelFont: '12px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
  // Local position on the model root where we place the arrow + label.
  anchorLocal: new THREE.Vector3(0, 1.2, 0),
});

function ensureLayer(root) {
  const layer = new THREE.Group();
  layer.name = '__gltf_calibration_helpers__';
  root.add(layer);
  return layer;
}

function removeExisting(root) {
  const existing = root.getObjectByName('__gltf_calibration_helpers__');
  if (existing) root.remove(existing);
}

function makeLabelSprite(text, { color, font }) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  const paddingX = 10;
  const paddingY = 6;
  const metrics = ctx.measureText(text);
  const w = Math.ceil(metrics.width + paddingX * 2);
  const h = Math.ceil(20 + paddingY * 2);
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);

  // background
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // text
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, paddingX, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.2, 0.3, 1);
  sprite.renderOrder = 999;
  return sprite;
}

export function attachGltfCalibrationHelpers({
  scene = null,
  root,
  label = 'model',
  axisSize = DEFAULTS.axisSize,
  forwardArrowLength = DEFAULTS.forwardArrowLength,
  forwardArrowColor = DEFAULTS.forwardArrowColor,
  boundsColor = DEFAULTS.boundsColor,
  anchorLocal = DEFAULTS.anchorLocal,
  showGrid = false,
  gridSize = 10,
  gridDivisions = 10,
  log = true,
  replaceExisting = true,
} = {}) {
  if (!root) throw new Error('attachGltfCalibrationHelpers: missing { root }');
  if (replaceExisting) removeExisting(root);

  const layer = ensureLayer(root);

  // Helpers: axes at the root origin, bounds in world space, and a forward arrow (local -Z).
  const axes = new THREE.AxesHelper(axisSize);
  layer.add(axes);

  const box = new THREE.Box3().setFromObject(root);
  const boxHelper = new THREE.Box3Helper(box, boundsColor);
  layer.add(boxHelper);

  const localForward = new THREE.Vector3(0, 0, -1);
  const arrow = new THREE.ArrowHelper(localForward, anchorLocal.clone(), forwardArrowLength, forwardArrowColor);
  layer.add(arrow);

  const labelSprite = makeLabelSprite(label, { color: DEFAULTS.labelColor, font: DEFAULTS.labelFont });
  labelSprite.position.copy(anchorLocal).add(new THREE.Vector3(0, 0.45, 0));
  layer.add(labelSprite);

  if (showGrid && scene) {
    const grid = new THREE.GridHelper(gridSize, gridDivisions, 0xffffff, 0xffffff);
    grid.material.opacity = 0.18;
    grid.material.transparent = true;
    grid.position.y = 0.001;
    grid.name = '__gltf_calibration_grid__';
    scene.add(grid);
  }

  // One-shot diagnostics.
  root.updateMatrixWorld(true);
  const worldForward = new THREE.Vector3();
  root.getWorldDirection(worldForward);
  const worldPos = new THREE.Vector3();
  root.getWorldPosition(worldPos);
  const size = box.getSize(new THREE.Vector3());

  if (log) {
    // Note: getWorldDirection is root's -Z axis.
    // If gameplay forward is +Z, and the mesh runs backward, a common fix is yawOffset = Math.PI.
    console.log(`[calibrate] ${label}`);
    console.log('  worldPos:', worldPos.toArray());
    console.log('  bboxSize:', size.toArray());
    console.log('  worldForward(-Z):', worldForward.toArray());
  }

  return {
    layer,
    axes,
    boxHelper,
    arrow,
    labelSprite,
    recomputeBounds() {
      box.setFromObject(root);
      return box;
    },
  };
}
```

### 2. `.codex/skills/threejs-builder/scripts/gltf-calibration-helpers.mjs`

- **原文件链接**: [.codex/skills/threejs-builder/scripts/gltf-calibration-helpers.mjs](https://github.com/chongdashu/threejs-forest-census/blob/main/.codex/skills/threejs-builder/scripts/gltf-calibration-helpers.mjs) | **筛选评分**: 1 | **显示行数**: 145/145

```js
// GLTF Calibration Helpers (Three.js)
// Purpose: make the "reference frame contract" visible and provable in ~60 seconds.
//
// Usage (in your project):
//   import { attachGltfCalibrationHelpers } from './gltf-calibration-helpers.mjs';
//   attachGltfCalibrationHelpers({ scene, root: modelRoot, label: 'Hero' });
//
// Notes:
// - In Three.js, Object3D "forward" is local -Z.
// - getWorldDirection() returns the object's -Z axis in world space.

import * as THREE from 'three';

const DEFAULTS = Object.freeze({
  axisSize: 0.6,
  forwardArrowLength: 1.2,
  forwardArrowColor: 0xff00ff,
  boundsColor: 0xff00ff,
  labelColor: '#ff00ff',
  labelFont: '12px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
  // Local position on the model root where we place the arrow + label.
  anchorLocal: new THREE.Vector3(0, 1.2, 0),
});

function ensureLayer(root) {
  const layer = new THREE.Group();
  layer.name = '__gltf_calibration_helpers__';
  root.add(layer);
  return layer;
}

function removeExisting(root) {
  const existing = root.getObjectByName('__gltf_calibration_helpers__');
  if (existing) root.remove(existing);
}

function makeLabelSprite(text, { color, font }) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  const paddingX = 10;
  const paddingY = 6;
  const metrics = ctx.measureText(text);
  const w = Math.ceil(metrics.width + paddingX * 2);
  const h = Math.ceil(20 + paddingY * 2);
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);

  // background
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // text
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, paddingX, canvas.height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.2, 0.3, 1);
  sprite.renderOrder = 999;
  return sprite;
}

export function attachGltfCalibrationHelpers({
  scene = null,
  root,
  label = 'model',
  axisSize = DEFAULTS.axisSize,
  forwardArrowLength = DEFAULTS.forwardArrowLength,
  forwardArrowColor = DEFAULTS.forwardArrowColor,
  boundsColor = DEFAULTS.boundsColor,
  anchorLocal = DEFAULTS.anchorLocal,
  showGrid = false,
  gridSize = 10,
  gridDivisions = 10,
  log = true,
  replaceExisting = true,
} = {}) {
  if (!root) throw new Error('attachGltfCalibrationHelpers: missing { root }');
  if (replaceExisting) removeExisting(root);

  const layer = ensureLayer(root);

  // Helpers: axes at the root origin, bounds in world space, and a forward arrow (local -Z).
  const axes = new THREE.AxesHelper(axisSize);
  layer.add(axes);

  const box = new THREE.Box3().setFromObject(root);
  const boxHelper = new THREE.Box3Helper(box, boundsColor);
  layer.add(boxHelper);

  const localForward = new THREE.Vector3(0, 0, -1);
  const arrow = new THREE.ArrowHelper(localForward, anchorLocal.clone(), forwardArrowLength, forwardArrowColor);
  layer.add(arrow);

  const labelSprite = makeLabelSprite(label, { color: DEFAULTS.labelColor, font: DEFAULTS.labelFont });
  labelSprite.position.copy(anchorLocal).add(new THREE.Vector3(0, 0.45, 0));
  layer.add(labelSprite);

  if (showGrid && scene) {
    const grid = new THREE.GridHelper(gridSize, gridDivisions, 0xffffff, 0xffffff);
    grid.material.opacity = 0.18;
    grid.material.transparent = true;
    grid.position.y = 0.001;
    grid.name = '__gltf_calibration_grid__';
    scene.add(grid);
  }

  // One-shot diagnostics.
  root.updateMatrixWorld(true);
  const worldForward = new THREE.Vector3();
  root.getWorldDirection(worldForward);
  const worldPos = new THREE.Vector3();
  root.getWorldPosition(worldPos);
  const size = box.getSize(new THREE.Vector3());

  if (log) {
    // Note: getWorldDirection is root's -Z axis.
    // If gameplay forward is +Z, and the mesh runs backward, a common fix is yawOffset = Math.PI.
    console.log(`[calibrate] ${label}`);
    console.log('  worldPos:', worldPos.toArray());
    console.log('  bboxSize:', size.toArray());
    console.log('  worldForward(-Z):', worldForward.toArray());
  }

  return {
    layer,
    axes,
    boxHelper,
    arrow,
    labelSprite,
    recomputeBounds() {
      box.setFromObject(root);
      return box;
    },
  };
}
```

