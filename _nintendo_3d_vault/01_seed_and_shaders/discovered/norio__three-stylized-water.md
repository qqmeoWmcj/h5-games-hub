# norio/three-stylized-water

- **来源类型**: 扩展检索 (stylized_water)
- **仓库 URL**: https://github.com/norio/three-stylized-water
- **在线 Demo**: https://norio.github.io/three-stylized-water/
- **Stars**: 82
- **最近更新**: 2026-08-16T11:00:39Z
- **License**: MIT
- **所属维度**: 着色器
- **核心视觉亮点**: 风格化水面/岸边白沫
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 4 (美学评分 4 (>=2))
- **仓库描述**: three.js WebGPU + TSL port of Uber Stylized Water
- **Topics**: threejs, water, webgpu
- **技术特征标签**: `foam/water/wave`
- **提取色值常量**: `#596277` `#181C20`

## 自动技术要点摘要

- 着色器与材质：foam/water/wave
- 色板常量示例：#596277, #181C20

## README 摘要

This is a **three.js r185 WebGPU + TSL** port of Uber Stylized Water (MIT / © 2025 MatrixRex), a stylized water shader for Unity URP. The demo scene also recreates the Unity version. **Open the live demo** Requires Node.js 22.16 or newer and npm 11.10 or newer.

## 核心源码片段（共提取 10 个文件）

### 1. `src/water/WaterMaterial.ts`

- **原文件链接**: [src/water/WaterMaterial.ts](https://github.com/norio/three-stylized-water/blob/main/src/water/WaterMaterial.ts) | **筛选评分**: 20 | **显示行数**: 110/110

```ts
import * as THREE from 'three/webgpu';
import { Fn, mix, positionLocal, screenUV, texture, vec4 } from 'three/tsl';
import type { WaterCtx } from './nodes/types';
import type { TextureSlot } from './uniforms';
import { DEFAULT_TEXTURES } from './uniforms';
import { colorLayerAlpha, layerAlpha } from './nodes/utils';
import { buildWaves } from './nodes/waves';
import { buildDepth } from './nodes/depth';
import { buildBaseColor } from './nodes/baseColor';
import { buildRefraction } from './nodes/refraction';
import { buildSurfaceFoam, buildUnderwaterLayer } from './nodes/surfaceFoam';
import { buildIntersection } from './nodes/intersection';
import { buildShoreline } from './nodes/shoreline';
import { buildCaustics } from './nodes/caustics';
import { buildWaterNormal } from './nodes/normals';
import { buildSpecular } from './nodes/specular';
import { buildReflection } from './nodes/reflection';

const loader = new THREE.TextureLoader();

export function createTextureRegistry() {
  const nodes = new Map<TextureSlot, any>();
  const load = (url: string) => {
    const t = loader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace; // Treat masks, noise, and normals as linear data.
    // Unity forces anisotropy for all textures; three silently discards it unless min/mag/mipmap
    // sampling are all linear (WebGPUTextureUtils L185-191, WebGLTextureUtils L369-380).
    // LinearMipmapNearestFilter selects overly coarse normal mips at grazing angles and removes distant ripple detail.
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 16;
    return t;
  };
  const get = (slot: TextureSlot) => {
    if (!nodes.has(slot)) nodes.set(slot, texture(load(DEFAULT_TEXTURES[slot])));
    return nodes.get(slot);
  };
  const set = (slot: TextureSlot, url: string) => {
    get(slot).value = load(url);
  };
  return { get, set };
}

export function buildWaterMaterial(ctx: WaterCtx) {
  const u = ctx.u;
  const mat = new THREE.MeshBasicNodeMaterial();
  // Render state: Blend SrcAlpha OneMinusSrcAlpha / ZWrite Off / Cull Back
  mat.transparent = true;
  mat.depthWrite = false;
  mat.side = THREE.FrontSide;

  const waves = buildWaves(ctx);
  mat.positionNode = positionLocal.add(waves.offset);

  mat.colorNode = Fn(() => {
    const N = buildWaterNormal(ctx, waves);
    const depthS = buildDepth(ctx, screenUV);
    const refr = buildRefraction(ctx, depthS);
    const depthR = buildDepth(ctx, refr.uv);

    const base: any = buildBaseColor(ctx, depthR);
    const caustics = buildCaustics(ctx, depthS);
    const under = buildUnderwaterLayer(ctx, depthR, depthS);
    const inter = buildIntersection(ctx, depthS);
    const shore = buildShoreline(ctx, depthS);
    const foam = buildSurfaceFoam(ctx);

    let c: any = base;
    c = colorLayerAlpha(c, vec4(4.0, 4.0, 4.0, 1.0), caustics.mask);
    c = colorLayerAlpha(c, u.Underwater_Color, under.mask);
    c = colorLayerAlpha(c, u.InterSec_Color, inter.mask);
    c = colorLayerAlpha(c, u.SL_Color, shore.mask);
    c = colorLayerAlpha(c, u.Wave_Top_Color, waves.height01);
    c = colorLayerAlpha(c, u.SurfFoam_Color, foam.mask);

    let a: any = base.a;
    a = layerAlpha(u.InterSec_Color, a, inter.mask, 0.0 as any);
    a = layerAlpha(u.SL_Color, a, shore.mask, 0.0 as any);
    a = layerAlpha(u.SurfFoam_Color, a, foam.mask, u.SurfFoam_AlphaBlend);
    const layeredAlpha = a;

    let rgb: any = mix(
      c.rgb,
      mix(refr.sceneColor, c.rgb, layeredAlpha),
      u.ENABLEREFRACTION,
    );

    const refl = buildReflection(ctx, N);
    rgb = mix(rgb, refl.color, refl.factor);

    const lit = buildSpecular(ctx, N);
    rgb = rgb.add(lit.specular);
    // Shadows use the same layer composition as the Unity HLSL:
    //   mix(rgb, _ShadowColor.rgb, (1 - shadowAtten) * _ShadowColor.a)
    // Do not use the multiplicative form (shadowTint), which is equivalent only when _ShadowColor.rgb=(0,0,0).
    rgb = mix(rgb, u.ShadowColor.rgb, lit.shadowFactor);

    const outAlpha = mix(
      depthS.shoreFadeMask.mul(layeredAlpha),
      depthS.shoreFadeMask,
      u.ENABLEREFRACTION,
    );

    return vec4(rgb, outAlpha);
  })();

  return mat;
}
```

### 2. `src/ui/colorControl.ts`

- **原文件链接**: [src/ui/colorControl.ts](https://github.com/norio/three-stylized-water/blob/main/src/ui/colorControl.ts) | **筛选评分**: 12 | **显示行数**: 63/63

```ts
import { HDR_COLOR_KEYS, srgbToLinear } from '../water/uniforms.ts';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface ColorControlValue {
  hdr: boolean;
  srgb: Rgb;
  intensity: number;
}

export function toColorControl(key: string, linear: Rgb): ColorControlValue {
  const hdr = HDR_COLOR_KEYS.has(key);
  const intensity = hdr ? Math.max(1, linear.r, linear.g, linear.b) : 1;
  return {
    hdr,
    intensity,
    srgb: {
      r: linearToSrgb(linear.r / intensity),
      g: linearToSrgb(linear.g / intensity),
      b: linearToSrgb(linear.b / intensity),
    },
  };
}

export function fromColorControl(key: string, srgb: Rgb, intensity: number): Rgb {
  const multiplier = HDR_COLOR_KEYS.has(key) ? intensity : 1;
  return {
    r: srgbToLinear(srgb.r) * multiplier,
    g: srgbToLinear(srgb.g) * multiplier,
    b: srgbToLinear(srgb.b) * multiplier,
  };
}

export function rgbToHex(rgb: Rgb): string {
  const channel = (value: number) => Math.round(clamp01(value) * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${channel(rgb.r)}${channel(rgb.g)}${channel(rgb.b)}`;
}

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return {
    r: ((value >> 16) & 0xff) / 255,
    g: ((value >> 8) & 0xff) / 255,
    b: (value & 0xff) / 255,
  };
}

function linearToSrgb(value: number): number {
  return value <= 0.0031308
    ? value * 12.92
    : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
```

### 3. `src/ui/inspector.css`

- **原文件链接**: [src/ui/inspector.css](https://github.com/norio/three-stylized-water/blob/main/src/ui/inspector.css) | **筛选评分**: 12 | **显示行数**: 25/25

```css
.water-inspector {
  position: fixed;
  z-index: 1000;
  top: 12px;
  right: 12px;
  width: min(300px, calc(100vw - 24px));
  max-height: calc(100vh - 24px);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-color: #596277 #181c20;
}

.water-inspector > .lil-gui.lil-root {
  width: 100%;
}

@media (max-width: 520px) {
  .water-inspector {
    top: 8px;
    right: 8px;
    width: min(300px, calc(100vw - 16px));
    max-height: calc(100vh - 16px);
  }
}
```

### 4. `src/ui/inspector.ts`

- **原文件链接**: [src/ui/inspector.ts](https://github.com/norio/three-stylized-water/blob/main/src/ui/inspector.ts) | **筛选评分**: 12 | **显示行数**: 160/160

```ts
import GUI from 'lil-gui';
import { Vector2, Vector3, Vector4 } from 'three/webgpu';
import type { WaterUniforms } from '../water/uniforms';
import {
  applyAlphaControlSnapshot,
  applyColorControlSnapshot,
  INSPECTOR_SECTIONS,
  syncUniformControlSnapshot,
  TOGGLE_KEYS,
  uniformControlSnapshot,
} from './inspectorModel.ts';
import './inspector.css';

type MutableUniform = { value: unknown };
type ControlState = Record<string, any>;

export interface InspectorOptions {
  presetNames: string[];
  currentPreset: string;
  onPreset: (name: string) => void;
  camNames: string[];
  currentCam: string;
  onCam: (name: string) => void;
  onInteraction?: () => void;
  state: { freeze: boolean };
}

export interface InspectorHandle {
  element: HTMLElement;
  dispose: () => void;
}

export function mountInspector(u: WaterUniforms, opts: InspectorOptions): InspectorHandle {
  const host = document.createElement('aside');
  host.className = 'water-inspector';
  host.dataset.waterInspector = 'light';
  host.setAttribute('aria-label', 'Water parameters');
  document.body.append(host);

  const gui = new GUI({ container: host, title: 'Water Inspector' });
  const controls = uniformControlSnapshot(u) as ControlState;
  const refresh = () => {
    syncUniformControlSnapshot(controls, u);
    gui.controllersRecursive().forEach((controller) => controller.updateDisplay());
  };

  addGeneralControls(gui, opts, refresh);
  for (const [section, keys] of INSPECTOR_SECTIONS) {
    const folder = gui.addFolder(section).close();
    for (const key of keys) {
      const uniform = u[key] as MutableUniform;
      addUniformControl(folder, String(key), uniform, controls, opts);
    }
  }

  return {
    element: host,
    dispose() {
      gui.destroy();
      host.remove();
    },
  };
}

function addGeneralControls(gui: GUI, opts: InspectorOptions, refresh: () => void) {
  const general = gui.addFolder('General').open();
  const state = {
    preset: opts.currentPreset,
    camera: opts.currentCam,
  };
  general.add(state, 'preset', opts.presetNames).name('Preset').onChange((name: string) => {
    opts.onPreset(name);
    refresh();
  });
  general.add(state, 'camera', opts.camNames).name('Camera').onChange(opts.onCam);
  general.add(opts.state, 'freeze').name('Freeze Time').onChange(() => opts.onInteraction?.());
}

function addUniformControl(
  folder: GUI,
  key: string,
  uniform: MutableUniform,
  controls: ControlState,
  opts: InspectorOptions,
) {
  const value = uniform.value;
  if (typeof value === 'number') {
    addNumberControl(folder, key, uniform, controls, opts);
  } else if (value instanceof Vector2) {
    addVectorControl(folder, key, value, ['x', 'y'], controls, opts);
  } else if (value instanceof Vector3) {
    addVectorControl(folder, key, value, ['x', 'y', 'z'], controls, opts);
  } else if (value instanceof Vector4) {
    addColorControl(folder, key, value, controls, opts);
  }
}

function addNumberControl(
  folder: GUI,
  key: string,
  uniform: MutableUniform,
  controls: ControlState,
  opts: InspectorOptions,
) {
  if (TOGGLE_KEYS.has(key as keyof WaterUniforms)) {
    folder.add(controls, key).name(key).onChange((enabled: boolean) => {
      uniform.value = enabled ? 1 : 0;
      opts.onInteraction?.();
    });
    return;
  }
  folder.add(controls, key).name(key).step(0.01).onChange((next: number) => {
    if (!Number.isFinite(next)) return;
    uniform.value = next;
    opts.onInteraction?.();
  });
}

function addVectorControl(
  folder: GUI,
  key: string,
  value: Vector2 | Vector3,
  axes: string[],
  controls: ControlState,
  opts: InspectorOptions,
) {
  const vector = controls[key] as Record<string, number>;
  const vectorFolder = folder.addFolder(key).close();
  for (const axis of axes) {
    vectorFolder.add(vector, axis).name(axis).step(0.01).onChange((next: number) => {
      if (!Number.isFinite(next)) return;
      (value as any)[axis] = next;
      opts.onInteraction?.();
    });
  }
}

function addColorControl(
  folder: GUI,
  key: string,
  color: Vector4,
  controls: ControlState,
  opts: InspectorOptions,
) {
  const colorFolder = folder.addFolder(key).close();
  const applyColor = () => {
    applyColorControlSnapshot(key, color, controls);
    opts.onInteraction?.();
  };
  const applyAlpha = () => {
    applyAlphaControlSnapshot(key, color, controls);
    opts.onInteraction?.();
  };
  colorFolder.addColor(controls, `${key}__color`).name('Color').onChange(applyColor);
  if (`${key}__intensity` in controls) {
    colorFolder.add(controls, `${key}__intensity`).name('Intensity').min(1).step(0.01).onChange(applyColor);
  }
  colorFolder.add(controls, `${key}__alpha`).name('Alpha').min(0).max(1).step(0.001).onChange(applyAlpha);
}
```

### 5. `src/ui/inspectorModel.ts`

- **原文件链接**: [src/ui/inspectorModel.ts](https://github.com/norio/three-stylized-water/blob/main/src/ui/inspectorModel.ts) | **筛选评分**: 12 | **显示行数**: 100/100

```ts
import { Vector2, Vector3, Vector4 } from 'three/webgpu';
import type { WaterUniforms } from '../water/uniforms';
import { fromColorControl, hexToRgb, rgbToHex, toColorControl } from './colorControl.ts';

export const INSPECTOR_SECTIONS: Array<[string, Array<keyof WaterUniforms>]> = [
  ['Base', ['Color_Shallow', 'Color_Deep', 'Water_Depth', 'WorldSpaceDepth', 'DistanceMask_Start', 'DistanceMask_Fade', 'ShoreFade', 'ShoreFade_Smoothness']],
  ['Surface Foam', ['Enable_SurfaceFoam', 'SurfFoam_Color', 'SurfFoam_AlphaBlend', 'Invert_SurfFoam', 'SurfFoam_Pan', 'SurfFoam_Scale', 'SurfFoam_Tile', 'SurfFoam_Edge', 'SurfFoam_EdgeSmooth', 'SurfaceDistortion_Scale', 'SurfaceDistortion_Strength', 'SurfaceDistortion_Pan']],
  ['Intersection', ['Enable_Intersection', 'InterSec_Color', 'InterSec_Width', 'InterSec_Dissolve', 'InterSec_Foam_Invert', 'InterSec_Foam_Scale', 'InterSec_Foam_Tile', 'InterSec_Foam_Pan', 'InterSec_Foam_Distortion', 'InterSec_Foam_Smooth', 'InterSec_GradientDissolve', 'InterSec_Edge_Fade']],
  ['Shoreline', ['ENABLESHORELINE', 'SL_Color', 'SL_WaterDepth', 'SL_Speed', 'SL_Ammount', 'SL_Thickness', 'SL_CenterMask', 'SL_CenterMaskFade', 'SL_Dissolve', 'SL_GradientDissolve', 'SL_MaskPan', 'SL_MaskScale', 'SL_MaskTile', 'SL_EnableTrail', 'SL_Trail_Fade']],
  ['Underwater Layer', ['ENABLE_UNDERWATERLAYER', 'UnderWater_Depth', 'ConformToGeometry', 'Underwater_Color', 'UnderWater_ScaleModifier', 'UnderWater_Start', 'Underwater_Fade']],
  ['Normal', ['ENABLENORMAL', 'Normal_Strength', 'Normal_Pan', 'Normal_Scale', 'Normal_DistanceStrength']],
  ['Lighting', ['ShadowColor', 'Specular_Color', 'Specular_Spread', 'Specular_Hardness', 'Specular_Size']],
  ['Reflection', ['ENABLEPLANERREFLECTION', 'Reflection_Strength', 'Reflection_Fresnel', 'Reflection_Distortion']],
  ['Refraction', ['ENABLEREFRACTION', 'Refraction_Strength', 'Refraction_Distance_Strength', 'Refraction_Distance_Fade']],
  ['Caustics', ['ENABLECAUSTICS', 'Caustics_Depth', 'Caustics_Pan', 'Caustics_Scale', 'Caustics_Strength', 'Caustics_Distortion_Strength', 'Caustics_Distortion_Scale', 'Caustics_Start', 'Caustics_Fade']],
  ['Waves', ['ENABLEWAVE', 'Wave_Top_Color', 'Wave1_Length', 'Wave1_Height', 'Wave1_Speed', 'Wave1_Direction', 'Wave1_Sharpness', 'Wave2_Length', 'Wave2_Height', 'Wave2_Speed', 'Wave2_Direction', 'Wave2_Sharpness']],
];

export const TOGGLE_KEYS = new Set<keyof WaterUniforms>([
  'WorldSpaceDepth',
  'ShoreFade',
  'Enable_SurfaceFoam',
  'Invert_SurfFoam',
  'Enable_Intersection',
  'InterSec_Foam_Invert',
  'InterSec_GradientDissolve',
  'ENABLESHORELINE',
  'SL_EnableTrail',
  'ENABLE_UNDERWATERLAYER',
  'ConformToGeometry',
  'ENABLENORMAL',
  'ENABLEPLANERREFLECTION',
  'ENABLEREFRACTION',
  'ENABLECAUSTICS',
  'ENABLEWAVE',
]);

export function uniformControlSnapshot(u: WaterUniforms): Record<string, unknown> {
  const snapshot: Record<string, unknown> = {};
  for (const [, keys] of INSPECTOR_SECTIONS) {
    for (const key of keys) addUniformSnapshot(snapshot, String(key), (u[key] as { value: unknown }).value);
  }
  return snapshot;
}

export function syncUniformControlSnapshot(
  target: Record<string, unknown>,
  u: WaterUniforms,
): void {
  const source = uniformControlSnapshot(u);
  for (const [key, value] of Object.entries(source)) {
    const current = target[key];
    if (isVectorSnapshot(current) && isVectorSnapshot(value)) Object.assign(current, value);
    else target[key] = value;
  }
}

export function applyColorControlSnapshot(
  key: string,
  color: Vector4,
  controls: Record<string, unknown>,
): void {
  const hex = controls[`${key}__color`];
  const intensity = controls[`${key}__intensity`] ?? 1;
  if (typeof hex === 'string' && typeof intensity === 'number' && Number.isFinite(intensity)) {
    const linear = fromColorControl(key, hexToRgb(hex), intensity);
    color.setX(linear.r);
    color.setY(linear.g);
    color.setZ(linear.b);
  }
}

export function applyAlphaControlSnapshot(
  key: string,
  color: Vector4,
  controls: Record<string, unknown>,
): void {
  const alpha = controls[`${key}__alpha`];
  if (typeof alpha === 'number' && Number.isFinite(alpha)) color.w = alpha;
}

function addUniformSnapshot(snapshot: Record<string, unknown>, key: string, value: unknown) {
  if (typeof value === 'number') {
    snapshot[key] = TOGGLE_KEYS.has(key as keyof WaterUniforms) ? value >= 0.5 : value;
  } else if (value instanceof Vector2) {
    snapshot[key] = { x: value.x, y: value.y };
  } else if (value instanceof Vector3) {
    snapshot[key] = { x: value.x, y: value.y, z: value.z };
  } else if (value instanceof Vector4) {
    const color = toColorControl(key, { r: value.x, g: value.y, b: value.z });
    snapshot[`${key}__color`] = rgbToHex(color.srgb);
    if (color.hdr) snapshot[`${key}__intensity`] = color.intensity;
    snapshot[`${key}__alpha`] = value.w;
  }
}

function isVectorSnapshot(value: unknown): value is Record<string, number> {
  return typeof value === 'object' && value !== null;
}
```

### 6. `src/ui/profiler.ts`

- **原文件链接**: [src/ui/profiler.ts](https://github.com/norio/three-stylized-water/blob/main/src/ui/profiler.ts) | **筛选评分**: 12 | **显示行数**: 11/11

```ts
// Profiling itself adds overhead, so dynamically import it only when profile=1.
import type * as THREE from 'three/webgpu';
import { Inspector } from 'three/addons/inspector/Inspector.js';

export function mountProfiler(renderer: THREE.WebGPURenderer): Inspector {
  const profiler = new Inspector();
  renderer.inspector = profiler;
  profiler.init();
  return profiler;
}
```

### 7. `src/ui/urlState.ts`

- **原文件链接**: [src/ui/urlState.ts](https://github.com/norio/three-stylized-water/blob/main/src/ui/urlState.ts) | **筛选评分**: 12 | **显示行数**: 43/43

```ts
export interface UrlState {
  preset: string | null;
  cam: string | null;
  t: number;
  freeze: boolean;
  hud: boolean;
  profile: boolean;
  /** null uses the standard 30 fps (idle) / 60 fps (active); 0 means unlimited. */
  fps: number | null;
  perf: boolean;
  on: string[];
  off: string[];
  set: Array<[string, number]>;
}

export function parseUrlState(): UrlState {
  const q = new URLSearchParams(location.search);
  const list = (key: string) => (q.get(key) ?? '').split(',').filter(Boolean);
  const number = (key: string, fallback: number) => {
    const raw = q.get(key);
    if (raw === null || raw.trim() === '') return fallback;
    const value = Number(raw);
    return Number.isFinite(value) ? value : fallback;
  };
  const parsedFps = number('fps', -1);
  return {
    preset: q.get('preset'),
    cam: q.get('cam'),
    t: number('t', 10),
    freeze: q.get('freeze') === '1',
    hud: q.get('hud') !== '0',
    profile: q.get('profile') === '1',
    fps: parsedFps >= 0 ? parsedFps : null,
    perf: q.get('perf') === '1',
    on: list('on'),
    off: list('off'),
    set: list('set').map((pair) => {
      const [key, value] = pair.split('=');
      return [key, parseFloat(value)];
    }),
  };
}
```

### 8. `src/water/presets.ts`

- **原文件链接**: [src/water/presets.ts](https://github.com/norio/three-stylized-water/blob/main/src/water/presets.ts) | **筛选评分**: 12 | **显示行数**: 89/89

```ts
import * as THREE from 'three/webgpu';
import presetsJson from './presets.json';
import { publicAsset } from '../assets.ts';
import { unityPropToKey, TEXTURE_SLOTS, HDR_COLOR_KEYS, gammaColorToLinear } from './uniforms';
import type { WaterUniforms, TextureSlot } from './uniforms';

export interface PresetsFile {
  _demoDefault?: string;
  presets: Record<string, {
    keywords?: string[];
    floats?: Record<string, number>;
    vectors?: Record<string, number[]>;
    colors?: Record<string, number[]>;
    textures?: Record<string, string | null>;
  }>;
}

export const PRESETS: PresetsFile = presetsJson as any;
export const PRESET_NAMES = Object.keys(PRESETS.presets ?? {});
export const DEFAULT_PRESET = PRESETS._demoDefault && PRESETS.presets[PRESETS._demoDefault]
  ? PRESETS._demoDefault
  : (PRESET_NAMES[0] ?? '');

const TEX_URL: Record<string, string> = {
  'Caustic 1.png': publicAsset('textures/water/caustic1.png'),
  'Caustic 2.png': publicAsset('textures/water/caustic2.png'),
  'Caustic 3.png': publicAsset('textures/water/caustic3.png'),
  'Foam 1.png': publicAsset('textures/water/foam1.png'),
  'Foam2.psd': publicAsset('textures/water/foam2.png'),
  'Noise 1.png': publicAsset('textures/water/noise1.png'),
  'Noise 2.png': publicAsset('textures/water/noise2.png'),
  'Noise 3.png': publicAsset('textures/water/noise3.png'),
  'Noise 4.png': publicAsset('textures/water/noise4.png'),
  'Noise 5.png': publicAsset('textures/water/noise5.png'),
  'Noise 6.png': publicAsset('textures/water/noise6.png'),
  'Noise 7.png': publicAsset('textures/water/noise7.png'),
  'Noise 8.png': publicAsset('textures/water/noise8.png'),
  'Normal 1.png': publicAsset('textures/water/normal1.png'),
  'Normal 2.png': publicAsset('textures/water/normal2.png'),
  'Normal 3.png': publicAsset('textures/water/normal3.png'),
};

export function applyPreset(
  u: WaterUniforms,
  setTexture: (slot: TextureSlot, url: string) => void,
  name: string,
) {
  const p = PRESETS.presets?.[name];
  if (!p) return false;

  for (const [prop, value] of Object.entries(p.floats ?? {})) {
    const key = unityPropToKey(prop);
    const un = (u as any)[key];
    if (un && typeof un.value === 'number') un.value = value;
  }
  for (const [prop, vec] of Object.entries(p.vectors ?? {})) {
    const key = unityPropToKey(prop);
    const un = (u as any)[key];
    if (!un) continue;
    if (un.value instanceof THREE.Vector2) un.value.set(vec[0], vec[1]);
    else if (un.value instanceof THREE.Vector3) un.value.set(vec[0], vec[1], vec[2]);
    else if (un.value instanceof THREE.Vector4) un.value.set(vec[0], vec[1], vec[2], vec[3] ?? 0);
  }
  for (const [prop, c] of Object.entries(p.colors ?? {})) {
    const key = unityPropToKey(prop);
    const un = (u as any)[key];
    if (!(un?.value instanceof THREE.Vector4)) continue;
    // HDR values are already linear; plain Color RGB is sRGB while alpha stays linear.
    const rgba = HDR_COLOR_KEYS.has(key)
      ? [c[0], c[1], c[2], c[3] ?? 1]
      : gammaColorToLinear(c[0], c[1], c[2], c[3] ?? 1);
    un.value.set(rgba[0], rgba[1], rgba[2], rgba[3]);
  }
  for (const [prop, file] of Object.entries(p.textures ?? {})) {
    const slot = unityPropToKey(prop) as TextureSlot;
    if (!(TEXTURE_SLOTS as readonly string[]).includes(slot)) continue;
    if (file && TEX_URL[file]) {
      setTexture(slot, TEX_URL[file]);
    } else {
      // Unity defaults for unassigned textures: "bump" (flat normal) for normals, "white" otherwise.
      setTexture(
        slot,
        publicAsset(slot === 'Normal_Map' ? 'textures/water/_flatnormal.png' : 'textures/water/_white.png'),
      );
    }
  }
  return true;
}
```

### 9. `src/water/uniforms.ts`

- **原文件链接**: [src/water/uniforms.ts](https://github.com/norio/three-stylized-water/blob/main/src/water/uniforms.ts) | **筛选评分**: 12 | **显示行数**: 196/196

```ts
// Uniform definitions that mirror every property in Unity's UberStylizedWater.shader 1:1.
// Key names omit the leading "_" from Unity property names to preserve the presets.json mapping.
import * as THREE from 'three/webgpu';
import { uniform } from 'three/tsl';
import { publicAsset } from '../assets.ts';

export type WaterUniforms = ReturnType<typeof createWaterUniforms>;

/**
 * Measured Unity color-space rules: `[HDR]` properties store linear values, while plain `Color`
 * properties store sRGB and convert only RGB during GPU upload. Alpha is never converted.
 * Treating plain colors as linear produces large shifts, such as pale cream foam in murky.
 */
export const HDR_COLOR_KEYS = new Set(['Color_Shallow', 'Color_Deep', 'Specular_Color']);

export function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Convert non-HDR Color .mat values (gamma) to GPU values (linear), preserving alpha. */
export function gammaColorToLinear(r: number, g: number, b: number, a: number) {
  return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b), a] as const;
}

const v2 = (x: number, y: number) => uniform(new THREE.Vector2(x, y));
const v3 = (x: number, y: number, z: number) => uniform(new THREE.Vector3(x, y, z));
const v4 = (x: number, y: number, z: number, w: number) => uniform(new THREE.Vector4(x, y, z, w));
/** For non-HDR Color properties: convert shader defaults from gamma to linear uniforms. */
const c4 = (x: number, y: number, z: number, w: number) =>
  uniform(new THREE.Vector4(...gammaColorToLinear(x, y, z, w)));
const f = (x: number) => uniform(x);

export function createWaterUniforms() {
  return {
    // Base
    Color_Shallow: v4(0.2269659, 0.822786, 0.4507858, 0),
    Color_Deep: v4(0, 0.2541522, 0.4507858, 1),
    Water_Depth: f(0.3),
    WorldSpaceDepth: f(1),
    DistanceMask_Start: f(5),
    DistanceMask_Fade: f(10),
    ShoreFade: f(1),
    ShoreFade_Smoothness: f(0.2),

    // Surface foam
    Enable_SurfaceFoam: f(1),
    SurfFoam_Color: c4(1, 1, 1, 1),
    SurfFoam_AlphaBlend: f(0),
    Invert_SurfFoam: f(0),
    SurfFoam_Pan: v2(0.1, 0.1),
    SurfFoam_Scale: f(3),
    SurfFoam_Tile: v2(1, 1),
    SurfFoam_Edge: f(0.1),
    SurfFoam_EdgeSmooth: f(0.2),
    SurfaceDistortion_Scale: f(1),
    SurfaceDistortion_Strength: f(0.1),
    SurfaceDistortion_Pan: v2(1, 1),

    // Intersection foam
    Enable_Intersection: f(0),
    InterSec_Color: c4(1, 1, 1, 1),
    InterSec_Width: f(0.5),
    InterSec_Dissolve: f(1.6),
    InterSec_Foam_Invert: f(0),
    InterSec_Foam_Scale: f(4),
    InterSec_Foam_Tile: v2(1, 1),
    InterSec_Foam_Pan: v2(0, 0),
    InterSec_Foam_Distortion: f(3),
    InterSec_Foam_Smooth: f(0.01),
    InterSec_GradientDissolve: f(0),
    InterSec_Edge_Fade: f(0),

    // Shoreline
    ENABLESHORELINE: f(0),
    SL_Color: c4(1, 1, 1, 1),
    SL_WaterDepth: f(0.3),
    SL_Speed: f(0.05),
    SL_Ammount: f(5),
    SL_Thickness: f(0.3),
    SL_CenterMask: f(0.5),
    SL_CenterMaskFade: f(0),
    SL_Dissolve: f(0.7),
    SL_GradientDissolve: f(0),
    SL_MaskPan: v2(0.01, 0),
    SL_MaskScale: f(4),
    SL_MaskTile: v2(1, 1),
    SL_EnableTrail: f(0),
    SL_Trail_Fade: f(1),

    // Underwater layer
    ENABLE_UNDERWATERLAYER: f(0),
    UnderWater_Depth: f(-4),
    ConformToGeometry: f(1),
    Underwater_Color: c4(0, 0, 0, 0.5019608),
    UnderWater_ScaleModifier: f(0),
    UnderWater_Start: f(5),
    Underwater_Fade: f(15),

    // Normal map
    ENABLENORMAL: f(0),
    Normal_Strength: f(0.1),
    Normal_Pan: f(0.1),
    Normal_Scale: f(5),
    Normal_DistanceStrength: f(0.01),

    // Lighting
    ShadowColor: c4(0, 0, 0, 0.6),
    Specular_Color: v4(1, 1, 1, 1),
    Specular_Spread: f(0),
    Specular_Hardness: f(0),
    Specular_Size: f(1),

    // Reflection
    ENABLEPLANERREFLECTION: f(0),
    Reflection_Strength: f(1),
    Reflection_Fresnel: f(1),
    Reflection_Distortion: f(0),

    // Refraction
    ENABLEREFRACTION: f(0),
    Refraction_Strength: f(0.5),
    Refraction_Distance_Strength: f(0.1),
    Refraction_Distance_Fade: f(0.5),

    // Caustics
    ENABLECAUSTICS: f(0),
    Caustics_Depth: f(-4),
    Caustics_Pan: f(0.1),
    Caustics_Scale: f(1),
    Caustics_Strength: f(1),
    Caustics_Distortion_Strength: f(3),
    Caustics_Distortion_Scale: f(2),
    Caustics_Start: f(5),
    Caustics_Fade: f(5),

    // Waves
    ENABLEWAVE: f(0),
    Wave_Top_Color: c4(0.2982912, 0.9207434, 0.9245283, 1),
    Wave1_Length: f(3),
    Wave1_Height: f(0.01),
    Wave1_Speed: f(1),
    Wave1_Direction: v3(1, 0, 0),
    Wave1_Sharpness: f(0.3),
    Wave2_Length: f(5),
    Wave2_Height: f(0.015),
    Wave2_Speed: f(1.3),
    Wave2_Sharpness: f(0.3),
    Wave2_Direction: v3(-1, 0, 1),
  };
}

export const UNITY_PROP_MAP: Record<string, string> = {
  _1st_Wave_Length: 'Wave1_Length',
  _1st_Wave_Height: 'Wave1_Height',
  _1st_Wave_Speed: 'Wave1_Speed',
  _1st_Wave_Direction: 'Wave1_Direction',
  _1st_Wave_Sharpness: 'Wave1_Sharpness',
  _2nd_Wave_Length: 'Wave2_Length',
  _2nd_Wave_Height: 'Wave2_Height',
  _2nd_Wave_Speed: 'Wave2_Speed',
  _2nd_Wave_Direction: 'Wave2_Direction',
  _2nd_Wave_Sharpness: 'Wave2_Sharpness',
  _ENABLESHORELINE: 'ENABLESHORELINE',
  _ENABLE_UNDERWATERLAYER: 'ENABLE_UNDERWATERLAYER',
  _ENABLENORMAL: 'ENABLENORMAL',
  _ENABLEPLANERREFLECTION: 'ENABLEPLANERREFLECTION',
  _ENABLEREFRACTION: 'ENABLEREFRACTION',
  _ENABLECAUSTICS: 'ENABLECAUSTICS',
  _ENABLEWAVE: 'ENABLEWAVE',
};

export function unityPropToKey(prop: string): string {
  return UNITY_PROP_MAP[prop] ?? prop.replace(/^_/, '');
}

export const TEXTURE_SLOTS = [
  'SurfFoam_Map',
  'SurfaceDistortion_Map',
  'InterSec_Foam_Mask',
  'SL_Dissolve_Mask',
  'Normal_Map',
  'Caustics_Map',
  'Caustics_Distortion_Map',
] as const;
export type TextureSlot = (typeof TEXTURE_SLOTS)[number];

export const DEFAULT_TEXTURES: Record<TextureSlot, string> = {
  SurfFoam_Map: publicAsset('textures/water/foam1.png'),
  SurfaceDistortion_Map: publicAsset('textures/water/noise1.png'),
  InterSec_Foam_Mask: publicAsset('textures/water/noise2.png'),
  SL_Dissolve_Mask: publicAsset('textures/water/noise3.png'),
  Normal_Map: publicAsset('textures/water/normal1.png'),
  Caustics_Map: publicAsset('textures/water/caustic1.png'),
  Caustics_Distortion_Map: publicAsset('textures/water/noise4.png'),
};
```

### 10. `src/water/nodes/baseColor.ts`

- **原文件链接**: [src/water/nodes/baseColor.ts](https://github.com/norio/three-stylized-water/blob/main/src/water/nodes/baseColor.ts) | **筛选评分**: 12 | **显示行数**: 9/9

```ts
import { mix } from 'three/tsl';
import type { WaterCtx, DepthData } from './types';

/** Deep-to-shallow color; depthColorMask is 1 at the shoreline. */
export function buildBaseColor(ctx: WaterCtx, d: DepthData) {
  const { u } = ctx;
  return mix(u.Color_Deep, u.Color_Shallow, d.depthColorMask);
}
```

