# StarKnightt/summer-cycle

- **来源类型**: 扩展检索 (toon_shader)
- **仓库 URL**: https://github.com/StarKnightt/summer-cycle
- **在线 Demo**: https://starknightt.github.io/summer-cycle/
- **Stars**: 73
- **最近更新**: 2026-11-03T10:59:31Z
- **License**: MIT
- **所属维度**: 着色器
- **核心视觉亮点**: 卡通色阶/Toon 着色；风格化水面/岸边白沫
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 4 (美学评分 4 (>=2))
- **仓库描述**: A Studio Ghibli / Makoto Shinkai style cycling game in Three.js. Toon-shaded Japanese countryside with four times of day - every mesh, texture and sound generated in code.
- **Topics**: game, ghibli, glsl, procedural-generation, procedural-graphics, shaders, threejs, toon-shading, web-audio, webgl
- **技术特征标签**: `ShaderMaterial` `PerspectiveCamera` `OrthographicCamera` `foam/water/wave`
- **提取色值常量**: `#24503A` `#3A6656` `#6C90A8` `#90AEC2` `#B3C8D6` `#3F7A36` `#6F9A48` `#8FB060` `#E6DDC8` `#2A3134`

## 自动技术要点摘要

- 相机与后处理：PerspectiveCamera, OrthographicCamera
- 着色器与材质：ShaderMaterial, foam/water/wave
- 色板常量示例：#24503A, #3A6656, #6C90A8, #90AEC2, #B3C8D6, #3F7A36

## README 摘要

A bicycle ride down a Japanese country road on a late-summer afternoon, drawn in the manner of a Ghibli or Makoto Shinkai background painting and built in Three.js. There is no score and nothing to win; you ride past flooded paddies, a row of old wooden shops and power lines s...

## 核心源码片段（共提取 10 个文件）

### 1. `src/world/sky.ts`

- **原文件链接**: [src/world/sky.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/world/sky.ts) | **筛选评分**: 16 | **显示行数**: 220/272（已截断）

```ts
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { blob, prep, spherize, M, ID } from "./geo";
import { mote } from "./vegetation";
import { cloudMaterial, skyMaterial, uber } from "../render/materials";
import { LAYER_REFLECT, onLayers } from "../render/lightpasses";
import { mulberry32, range } from "../core/rng";

/**
 * Everything at "infinite" distance follows the camera: sky dome, cumulus towers, distant ridges,
 * a far ground disc that fills the horizon, and drifting light motes.
 */
export class Sky {
  readonly group = new THREE.Group();

  constructor() {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2600, 48, 24), skyMaterial());
    dome.frustumCulled = false;
    dome.renderOrder = -10;
    this.group.add(dome);

    const cm = cloudMaterial();
    const r = mulberry32(77);
    // Hand-placed cumulus (azimuth in radians from -Z, distance, size, tallness). Ahead-heavy.
    const spots: [number, number, number, number][] = [
      [0.28, 2300, 560, 2.3], // the big towering one near the horizon
      [-0.42, 1450, 290, 1.1],
      [0.75, 1350, 280, 1.2],
      [-1.15, 1300, 220, 0.9],
      [1.25, 1400, 260, 1.1],
      [-0.12, 2000, 170, 0.6],
      [1.9, 1500, 180, 0.9],
      [-1.9, 1500, 170, 0.85],
      [2.7, 1400, 200, 1.0],
      [-2.6, 1500, 190, 0.9],
      [3.14, 1600, 170, 0.8],
    ];
    for (const [az, dist, size, tall] of spots) {
      const g = cumulus(size, tall, Math.floor(r() * 1e6));
      const m = new THREE.Mesh(g, cm);
      m.position.set(Math.sin(az) * dist, range(r, 110, 150), -Math.cos(az) * dist);
      m.rotation.y = r() * 6.28;
      m.frustumCulled = false;
      this.group.add(m);
    }

    // Distant layers: a forested near ridge, then painted blue mountains fading lighter.
    // Aerial perspective: nearer bands greener/darker and forested, farther bands bluer/lighter.
    const layers: [number, number, number, string, number][] = [
      [430, 46, 1, "#24503a", M.foliage],
      [640, 88, 4, "#3a6656", M.foliage],
      [950, 150, 2, "#6c90a8", M.distant],
      [1350, 235, 3, "#90aec2", M.distant],
      [1900, 390, 6, "#b3c8d6", M.distant],
    ];
    layers.forEach(([rad, h, s, color, mat], i) => {
      const g = ridge(rad, h, s * 13 + 5, color, mat, i < 2, i === 4);
      const m = new THREE.Mesh(g, uber(ID.hills, i < 2 ? 0.5 : 0.0, THREE.DoubleSide));
      m.frustumCulled = false;
      this.group.add(m);
    });

    const disc = new THREE.Mesh(prep(new THREE.CircleGeometry(2400, 48).rotateX(-Math.PI / 2), "#3f7a36", M.ground), uber(ID.ground, 0));
    disc.position.y = -0.7;
    disc.frustumCulled = false;
    this.group.add(disc);
    onLayers(this.group, LAYER_REFLECT);

    // Light motes / seed fluff drifting on the wind (wrapped around the camera in the shader).
    const n = 160;
    const im = new THREE.InstancedMesh(mote(), uber(ID.sky, -1, THREE.DoubleSide), n);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const s = range(r, 0.6, 1.4);
      m4.makeScale(s, s, s).setPosition(range(r, -18, 18), range(r, 0.3, 5), range(r, -18, 18));
      im.setMatrixAt(i, m4);
    }
    im.frustumCulled = false;
    this.motes = im;
  }

  /** Added to the scene separately: must not follow the sky group (the shader wraps it). */
  readonly motes: THREE.InstancedMesh;

  follow(cam: THREE.Vector3): void {
    this.group.position.set(cam.x, 0, cam.z);
  }
}

/** Cauliflower cumulus: flat floor, heaped towers, crisp secondary lobes; normals partly spherized. */
function cumulus(size: number, tall: number, seed: number): THREE.BufferGeometry {
  const r = mulberry32(seed);
  const parts: THREE.BufferGeometry[] = [];
  const n = 24 + Math.round(tall * 6);
  const top = size * (0.5 + tall * 0.55);
  const big: { x: number; y: number; z: number; rad: number }[] = [];
  const lobe = (g: THREE.BufferGeometry, x: number, y: number, z: number) => {
    const c = new Float32Array(g.attributes.position.count * 3);
    for (let k = 0; k < c.length; k += 3) (c[k] = x), (c[k + 1] = y), (c[k + 2] = z);
    g.setAttribute("aLobe", new THREE.BufferAttribute(c, 3));
  };
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = r() * Math.PI * 2;
    // Base lobes stay tucked in so the flat floor is one clean line, not stacked slabs.
    const spread = size * (1 - t * 0.72) * range(r, 0.3, 0.95) * (0.7 + 0.3 * Math.min(1, t * 4));
    const y = t * top * range(r, 0.72, 1.0);
    const rad = size * range(r, 0.22, 0.36) * (1 - t * 0.35);
    const x = Math.cos(a) * spread, z = Math.sin(a) * spread * 0.55;
    const g = blob(rad, 2, 0.12, seed + i * 3.7);
    const cy = y + rad * 0.5;
    g.translate(x, cy, z);
    lobe(g, x, cy, z);
    parts.push(g);
    big.push({ x, y: cy, z, rad });
  }
  // Secondary cauliflower lobes on the upper surfaces.
  for (let i = 0; i < 34; i++) {
    const b = big[Math.floor(r() * big.length)];
    const u = range(r, 0.15, 1), a = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = b.rad * range(r, 0.22, 0.38);
    const g = blob(rad, 1, 0.15, seed + 100 + i);
    const lx = b.x + Math.cos(a) * s * b.rad * 0.92, ly = b.y + u * b.rad * 0.92, lz = b.z + Math.sin(a) * s * b.rad * 0.92;
    g.translate(lx, ly, lz);
    lobe(g, lx, ly, lz);
    parts.push(g);
  }
  // Small bulges around the outer flanks so the vertical sides never read as flat walls.
  for (let i = 0; i < 22; i++) {
    let b = big[Math.floor(r() * big.length)];
    for (let k = 0; k < 2; k++) {
      const o = big[Math.floor(r() * big.length)];
      if (Math.hypot(o.x, o.z) > Math.hypot(b.x, b.z)) b = o;
    }
    const out = Math.atan2(b.z, b.x) + range(r, -0.9, 0.9);
    const u = range(r, -0.25, 0.4), s = Math.sqrt(1 - u * u);
    const rad = b.rad * range(r, 0.2, 0.34);
    const g = blob(rad, 1, 0.15, seed + 300 + i);
    const lx = b.x + Math.cos(out) * s * b.rad * 0.9, ly = b.y + u * b.rad * 0.9, lz = b.z + Math.sin(out) * s * b.rad * 0.9;
    g.translate(lx, ly, lz);
    lobe(g, lx, ly, lz);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false)!;
  const p = merged.attributes.position;
  let ymin = Infinity, ymax = -Infinity;
  const floor = size * 0.14;
  for (let i = 0; i < p.count; i++) {
    let y = p.getY(i);
    // Flat horizontal base with a slightly rounded lip (no hard step where lobes are cut).
    if (y < floor + size * 0.04) {
      const d = floor + size * 0.04 - y;
      y = floor + size * 0.04 - (size * 0.04) * (1 - Math.exp(-d / (size * 0.04)));
    }
    p.setY(i, y);
    ymin = Math.min(ymin, y);
    ymax = Math.max(ymax, y);
  }
  merged.computeVertexNormals();
  spherize(merged, new THREE.Vector3(0, top * 0.35, 0), 0.3, 0.8);
  const h = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) h[i] = (p.getY(i) - ymin) / (ymax - ymin);
  merged.setAttribute("aH", new THREE.BufferAttribute(h, 1));
  return merged;
}

function ridge(rad: number, h: number, seed: number, color: string, mat: number, forest: boolean, peaks: boolean): THREE.BufferGeometry {
  const seg = forest ? 360 : 200;
  const rows = forest ? 10 : 5;
  const pos: number[] = [];
  const idx: number[] = [];
  const s = seed;
  const prof = (a: number) => {
    if (peaks) {
      // Far range: a few soft peaks with long saddles between them.
      const v = Math.pow(Math.abs(Math.sin(a * 2.5 + s)), 2.2) * 0.55 + Math.pow(Math.abs(Math.sin(a * 5 + s * 1.3)), 3) * 0.3 + Math.sin(a * 17 + s) * 0.03;
      return h * Math.max(0.1, 0.12 + v);
    }
    const v = Math.sin(a * 3 + s) * 0.35 + Math.sin(a * 7 + s * 1.7) * 0.25 + Math.sin(a * 13 + s * 0.3) * 0.15 + Math.sin(a * 29 + s) * 0.06;
    return h * Math.max(0.12, 0.5 + v);
  };
  // Gullies and spurs: the slope bends in and out, so the sun paints lit and shaded faces.
  const gully = (a: number, t: number) => Math.sin(a * 61 + s + t * 2.0) * 0.5 + Math.sin(a * 23 + s * 2.3 - t) * 0.5;
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const top = prof(a);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const y = -6 + (top + 6) * Math.sin((t * Math.PI) / 2);
      const rr = rad + (1 - t) * rad * 0.08 + (forest ? gully(a, t) * rad * 0.012 * Math.sin(t * Math.PI) : 0);
      pos.push(Math.sin(a) * rr, y, -Math.cos(a) * rr);
    }
  }
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < rows; j++) {
      const a = i * (rows + 1) + j, b = a + 1, c = a + rows + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  const g0 = new THREE.BufferGeometry();
  g0.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g0.setIndex(idx);
  g0.computeVertexNormals();
  const g = prep(g0.toNonIndexed(), color, mat);
  g.computeVertexNormals();
  if (!forest) return g;

  // Painted slope patches: darker forest, lighter meadow / terrace bands on the lower slopes.
  const base = new THREE.Color(color);
  const lit = base.clone().lerp(new THREE.Color("#6f9a48"), 0.45);
  const dark = base.clone().multiplyScalar(0.72);
  const cAttr = g.attributes.color as THREE.BufferAttribute;
  const p = g.attributes.position;
  const tmp = new THREE.Color();
  const rr = mulberry32(seed);
  const terraceAz = [rr() * 6.28, rr() * 6.28];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const a = Math.atan2(x, -z);
    const n = Math.sin(a * 37 + s) * Math.sin(a * 11 - s + y * 0.05) * 0.5 + 0.5;
```

### 2. `src/rider/camera.ts`

- **原文件链接**: [src/rider/camera.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/rider/camera.ts) | **筛选评分**: 13 | **显示行数**: 220/432（已截断）

```ts
import * as THREE from "three";
import type { Controller } from "./controller";
import type { Rider } from "./rider";
import { damp } from "../core/rng";
import { roadX } from "../world/road";

export type CamMode = "chase" | "front" | "flank" | "overhead" | "closeup" | "side" | "paddy" | "houses" | "face" | "faceside" | "back" | "custom";

const TPP_FOV = 45;
const FPP_FOV = 70;
const TPP_NEAR = 0.15;
const FPP_NEAR = 0.03;

/** C cycles these (chase → front tracking → side tracking → chase), orbiting clockwise seen from above. */
const CYCLE: CamMode[] = ["chase", "front", "flank"];
/**
 * Tracking rigs in the bike's smoothed-heading frame. `az` is the camera's bearing around the bike
 * (0 = behind, +π/2 = her right, ±π = ahead); look = (forward, right, height) of the aim point.
 */
const RIG = {
  // Ahead and a little to her left (clear of the leeks), low: she rides toward the lens, road behind her.
  front: { az: -2.84, r: 2.05, y: 1.47, look: [0.02, 0.04, 1.52], fov: 35 },
  // Right-hand profile, paddies and mountains behind her.
  flank: { az: -Math.PI * 1.5 + 0.12, r: 2.75, y: 1.34, look: [0.3, 0, 1.18], fov: 40 },
} as const;
const BLEND_T = 1.8;
/** Mouse look limits: chase orbit bearing, camera elevation (same clamp as the on-foot orbit), first-person head turn. */
const LOOK_YAW = (150 * Math.PI) / 180;
const PITCH_MIN = -0.17, PITCH_MAX = 0.96;
const FPP_YAW = (100 * Math.PI) / 180, FPP_PITCH = Math.PI / 4;
/** Seconds without mouse input before the view eases back behind her / straight ahead. */
const LOOK_IDLE = 1.5;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const _Y = new THREE.Vector3(0, 1, 0), _X = new THREE.Vector3(1, 0, 0);

interface Polar {
  az: number;
  r: number;
  y: number;
  lf: number;
  lr: number;
  ly: number;
  fov: number;
}

/**
 * Third-person chase camera (low, behind, rider on the left-third line) with an eased blend into
 * a first-person view at her eye point. V toggles; `fpp` is the blend target (0 = TPP, 1 = FPP).
 * C cycles cinematic tracking shots; every switch swings around her on an arc (never through her).
 */
const _pv = new THREE.Vector3();
const _dir = new THREE.Vector3();

export class ChaseCam {
  /** Clearance queries for the mouse-look orbit (the on-foot explorer provides them). */
  clear: { obstruct(p: THREE.Vector3, dir: THREE.Vector3, dist: number): number; camFloor(x: number, z: number): number } | null = null;
  private capD = 1e9;
  private fast = 0;
  readonly cam: THREE.PerspectiveCamera;
  mode: CamMode = "chase";
  fpp = 0;
  /** "custom" mode eye / target, as offsets from the rider's ground position. */
  readonly customPos = new THREE.Vector3();
  readonly customLook = new THREE.Vector3();
  private blend = 0;
  private pos = new THREE.Vector3();
  private look = new THREE.Vector3();
  private yaw = 0;
  private init = false;
  private qT = new THREE.Quaternion();
  private qF = new THREE.Quaternion();
  private eye = new THREE.Vector3();
  private m4 = new THREE.Matrix4();
  /** Active arc transition: from-pose captured at the start, progress 0..1. */
  private tr: { from: Polar; k: number } | null = null;
  /** Mode to swing to once the first-person blend has fully backed out. */
  private pending: CamMode | null = null;
  private fov = TPP_FOV;
  /** Mouse look is off for scripted autoplay captures. */
  mouseLook = true;
  private lYaw = 0;
  private lPitch = 0;
  private lYawS = 0;
  private lPitchS = 0;
  private fYaw = 0;
  private fPitch = 0;
  private fYawS = 0;
  private fPitchS = 0;
  private lookIdle = 1e9;

  constructor(aspect: number) {
    this.cam = new THREE.PerspectiveCamera(TPP_FOV, aspect, TPP_NEAR, 4200);
  }

  toggle(): void {
    if (this.mode !== "chase" || this.tr) {
      // From a cinematic shot V goes straight to first person; V again returns to the chase cam.
      this.pos.copy(this.cam.position);
      this.look.copy(this.cam.position).add(new THREE.Vector3(0, 0, -4).applyQuaternion(this.cam.quaternion));
      this.mode = "chase";
      this.tr = null;
      this.pending = null;
      this.fpp = 1;
      return;
    }
    this.fpp = this.fpp > 0.5 ? 0 : 1;
  }

  /** C: chase → front → side → chase. From first person it backs out, then swings to the front shot. */
  cycle(): void {
    if (this.fpp > 0.5 || this.blend > 0.05) {
      this.fpp = 0;
      this.pending = "front";
      return;
    }
    const i = CYCLE.indexOf(this.mode);
    this.swingTo(CYCLE[(i < 0 ? 0 : i + 1) % CYCLE.length]);
  }

  /** Continue from wherever the camera is now (e.g. the on-foot orbit cam) with an arc into `mode`. */
  handoff(mode: CamMode = this.mode): void {
    this.fpp = 0;
    this.blend = 0;
    this.pending = null;
    this.swingTo(mode === "front" || mode === "flank" ? mode : "chase");
  }

  /** Snap out of first person (on-foot mode shows the whole body). */
  forceThirdPerson(rider: Rider): void {
    this.fpp = 0;
    this.blend = 0;
    this.pending = null;
    rider.setFirstPerson(false);
    rider.setSkirtHidden(false);
  }

  /**
   * Locked-mouse deltas (px). Chase: orbit around her; first person: turn the head. Cinematic
   * shots ignore the mouse.
   */
  lookBy(mx: number, my: number): void {
    if (!this.mouseLook || this.mode !== "chase" || this.tr) return;
    this.lookIdle = 0;
    if (this.fpp > 0.5) {
      this.fYaw = clamp(this.fYaw - mx * 0.0035, -FPP_YAW, FPP_YAW);
      this.fPitch = clamp(this.fPitch - my * 0.003, -FPP_PITCH, FPP_PITCH);
    } else {
      this.lYaw = clamp(this.lYaw - mx * 0.0045, -LOOK_YAW, LOOK_YAW);
      // Elevation offset from the chase pose (~0.07 rad), kept inside the absolute clamp.
      this.lPitch = clamp(this.lPitch + my * 0.0035, PITCH_MIN - 0.07, PITCH_MAX - 0.07);
    }
  }

  /** Current mouse-look offsets (test hook). */
  get lookState(): { yaw: number; pitch: number; fppYaw: number; fppPitch: number } {
    return { yaw: this.lYawS, pitch: this.lPitchS, fppYaw: this.fYawS, fppPitch: this.fPitchS };
  }

  private swingTo(mode: CamMode): void {
    this.mode = mode;
    this.tr = { from: { az: 0, r: 0, y: 0, lf: 0, lr: 0, ly: 0, fov: this.fov }, k: -1 };
  }

  /** Current first-person blend (eased), for hiding the head and tuning post. */
  get fppBlend(): number {
    return this.blend;
  }

  get cinematic(): boolean {
    return this.mode === "front" || this.mode === "flank" || this.tr !== null;
  }

  shift(dz: number): void {
    this.pos.z += dz;
    this.look.z += dz;
  }

  update(dt: number, c: Controller, t: number, rider: Rider): void {
    const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw);
    const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw); // rider's right
    if (!this.init) this.yaw = c.yaw;
    this.yaw = damp(this.yaw, c.yaw, 2.2, dt);
    const bx = Math.sin(this.yaw), bz = Math.cos(this.yaw);
    const cxr = Math.cos(this.yaw), czr = -Math.sin(this.yaw);
    const sway = Math.sin(t * 0.7) * 0.05 + Math.sin(t * 1.9) * 0.015;
    // Speed feel above cruise: FOV opens, the chase drops back a little, a faint shake near the top.
    this.fast = damp(this.fast, clamp((Math.abs(c.speed) - 9.5) / 4, 0, 1), 2, dt);
    const fs = this.fast * this.fast * (3 - 2 * this.fast);
    const shake = (Math.sin(t * 23.1) + Math.sin(t * 31.7 + 1.3)) * 0.006 * fs * fs;
    const bob = Math.sin(t * 1.1) * 0.025 + shake;
    const back = 4.2 + 0.4 * fs;
    if (this.pending && this.blend < 0.02) {
      const m = this.pending;
      this.pending = null;
      this.pos.copy(this.cam.position);
      this.swingTo(m);
    }
    let tp: THREE.Vector3;
    let tl: THREE.Vector3;
    let hard = this.mode !== "chase";
    const head = rider.eyeWorld(new THREE.Vector3());
    const chaseFov = TPP_FOV + 5.5 * fs;
    let fov = chaseFov;
    // Chase steady state (also the target of arcs back into the chase cam).
    const chaseP = () => new THREE.Vector3(c.x + bx * back + cxr * (sway + 0.35), 1.5 + bob, c.z + bz * back + czr * (sway + 0.35));
    const chaseL = () => new THREE.Vector3(c.x + fx * 7 + cxr * 1.9, 1.25, c.z + fz * 7 + czr * 1.9);
    // Bike-frame polar ↔ world, in the smoothed heading (so tracking shots glide through bends).
    const sfx = -bx, sfz = -bz;
    const toPolar = (p: THREE.Vector3, l: THREE.Vector3, fv: number): Polar => {
      const dx = p.x - c.x, dz = p.z - c.z;
      const lf = dx * sfx + dz * sfz, lr = dx * cxr + dz * czr;
      const ldx = l.x - c.x, ldz = l.z - c.z;
      return { az: Math.atan2(lr, -lf), r: Math.hypot(lf, lr), y: p.y, lf: ldx * sfx + ldz * sfz, lr: ldx * cxr + ldz * czr, ly: l.y, fov: fv };
    };
    const fromPolar = (q: Polar, p: THREE.Vector3, l: THREE.Vector3) => {
      const ca = Math.cos(q.az), sa = Math.sin(q.az);
      p.set(c.x + (bx * ca + cxr * sa) * q.r, q.y, c.z + (bz * ca + czr * sa) * q.r);
      l.set(c.x + sfx * q.lf + cxr * q.lr, q.ly, c.z + sfz * q.lf + czr * q.lr);
    };
    const rigPolar = (m: "front" | "flank"): Polar => {
```

### 3. `src/world/lights.ts`

- **原文件链接**: [src/world/lights.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/world/lights.ts) | **筛选评分**: 12 | **显示行数**: 19/19

```ts
import * as THREE from "three";
import { M, beam, box, merge, xf } from "./geo";

/**
 * Small road lamp clamped to a utility pole: a curved arm reaching toward the road (local -X)
 * with a flat shade and a panel underneath that glows at night (M.glow, driven by uNight).
 */
export function poleLamp(y = 5.4): THREE.BufferGeometry {
  const V = (x: number, yy: number) => new THREE.Vector3(x, yy, 0);
  const out = [
    xf(box(0.2, 0.16, 0.2, "#4a4a46", M.metal), -0.12, y, 0),
    beam(V(-0.15, y), V(-0.7, y + 0.28), 0.025, "#4a4a46", M.metal, 5),
    beam(V(-0.7, y + 0.28), V(-1.12, y + 0.22), 0.025, "#4a4a46", M.metal, 5),
    xf(box(0.44, 0.08, 0.24, "#5a5c58", M.metal), -1.2, y + 0.17, 0),
    xf(box(0.38, 0.04, 0.18, "#fff4dc", M.glow), -1.2, y + 0.115, 0),
  ];
  return merge(out);
}
```

### 4. `src/render/lightpasses.ts`

- **原文件链接**: [src/render/lightpasses.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/render/lightpasses.ts) | **筛选评分**: 9 | **显示行数**: 153/153

```ts
import * as THREE from "three";
import { G, REFL, shadowDepthMaterial } from "./materials";

/** Render layers: 0 = main view, 1 = casts sun shadow, 2 = appears in paddy reflections. */
export const LAYER_SHADOW = 1;
export const LAYER_REFLECT = 2;

export function onLayers(o: THREE.Object3D, ...layers: number[]): void {
  o.traverse((c) => {
    for (const l of layers) c.layers.enable(l);
  });
}

/**
 * One directional shadow map that follows the rider (centred ahead of her, where the camera
 * looks). Texel-snapped so shadows don't shimmer as the frustum slides.
 */
export class SunShadow {
  readonly rt: THREE.WebGLRenderTarget;
  readonly cam: THREE.OrthographicCamera;
  readonly mat = shadowDepthMaterial();
  private readonly size: number;
  private readonly half: number;
  /** Direction toward the light for the shadow camera; defaults to the shading sun `uSunDir`. */
  dir: THREE.Vector3 | null = null;
  private bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

  constructor(size = 2048, half = 55) {
    this.size = size;
    this.half = half;
    this.rt = new THREE.WebGLRenderTarget(size, size, {
      depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType),
      type: THREE.UnsignedByteType,
    });
    this.rt.depthTexture!.minFilter = THREE.NearestFilter;
    this.rt.depthTexture!.magFilter = THREE.NearestFilter;
    this.cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 320);
    this.cam.layers.set(LAYER_SHADOW);
    G.uShadowMap.value = this.rt.depthTexture;
    G.uShadowTexel.value.set(1 / size, 1 / size);
    G.uShadowRange.value = 319;
    G.uShadowHalf.value = half;
  }

  update(renderer: THREE.WebGLRenderer, scene: THREE.Scene, center: THREE.Vector3): void {
    const sun = this.dir ?? G.uSunDir.value;
    // Snap the centre to the texel grid in light space.
    const texel = (this.half * 2) / this.size;
    const lightRot = new THREE.Matrix4().lookAt(sun, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
    const inv = lightRot.clone().invert();
    const c = center.clone().applyMatrix4(inv);
    c.x = Math.round(c.x / texel) * texel;
    c.y = Math.round(c.y / texel) * texel;
    c.applyMatrix4(lightRot);
    this.cam.position.copy(c).addScaledVector(sun, 160);
    this.cam.up.set(0, 1, 0);
    this.cam.lookAt(c);
    this.cam.updateMatrixWorld();
    this.cam.updateProjectionMatrix();
    G.uShadowMat.value.copy(this.bias).multiply(this.cam.projectionMatrix).multiply(this.cam.matrixWorldInverse);
    G.uShadowCenter.value.copy(center);
    G.uShadowOn.value = 1;

    const prevOverride = scene.overrideMaterial;
    scene.overrideMaterial = this.mat;
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(scene, this.cam);
    scene.overrideMaterial = prevOverride;
    renderer.setRenderTarget(null);
  }
}

/**
 * Planar mirror for the flooded paddies (same maths as three's Reflector: mirrored virtual camera
 * + oblique near-plane clip), rendered at reduced resolution with only the reflect layer.
 */
export class PaddyReflection {
  readonly rt: THREE.WebGLRenderTarget;
  readonly cam = new THREE.PerspectiveCamera();
  private tex = new THREE.Matrix4();
  private readonly normal = new THREE.Vector3(0, 1, 0);

  constructor(w: number, h: number) {
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, count: 2 });
    this.cam.layers.set(LAYER_REFLECT);
    REFL.uRefl.value = this.rt.textures[0];
    REFL.uReflOn.value = 1;
  }

  setSize(w: number, h: number): void {
    this.rt.setSize(w, h);
  }

  /** Refresh every `every` frames; the texture keeps the projection it was rendered with. */
  every = 2;
  private tick = 0;

  update(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, planeY: number): boolean {
    if (this.tick++ % this.every !== 0) return false;
    const n = this.normal;
    const mirror = new THREE.Vector3(0, planeY, 0);
    mirror.x = camera.position.x;
    mirror.z = camera.position.z;
    const camPos = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    const view = new THREE.Vector3().subVectors(mirror, camPos);
    if (view.dot(n) > 0) return false;
    view.reflect(n).negate().add(mirror);
    const rot = new THREE.Matrix4().extractRotation(camera.matrixWorld);
    const look = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(camPos);
    const target = new THREE.Vector3().subVectors(mirror, look).reflect(n).negate().add(mirror);
    const vc = this.cam;
    vc.position.copy(view);
    vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(n);
    vc.lookAt(target);
    vc.far = camera.far;
    vc.near = camera.near;
    vc.updateMatrixWorld();
    vc.projectionMatrix.copy(camera.projectionMatrix);

    this.tex.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    this.tex.multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    REFL.uReflMat.value.copy(this.tex);
    REFL.uReflY.value = planeY;

    // Oblique clip plane: drop everything below the water surface.
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, mirror);
    plane.applyMatrix4(vc.matrixWorldInverse);
    const clip = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const pm = vc.projectionMatrix.elements;
    const q = new THREE.Vector4(
      (Math.sign(clip.x) + pm[8]) / pm[0],
      (Math.sign(clip.y) + pm[9]) / pm[5],
      -1,
      (1 + pm[10]) / pm[14],
    );
    clip.multiplyScalar(2 / clip.dot(q));
    pm[2] = clip.x;
    pm[6] = clip.y;
    pm[10] = clip.z + 1 - 0.003;
    pm[14] = clip.w;
    vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();

    renderer.setRenderTarget(this.rt);
    renderer.clear();
    G.uNoFringe.value = 1;
    renderer.render(scene, vc);
    G.uNoFringe.value = 0;
    renderer.setRenderTarget(null);
    return true;
  }
}
```

### 5. `src/core/input.ts`

- **原文件链接**: [src/core/input.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/core/input.ts) | **筛选评分**: 8 | **显示行数**: 49/49

```ts
export class Input {
  up = false;
  down = false;
  left = false;
  right = false;
  /** Shift held (sprint on the bike; the on-foot explorer reads Shift itself for running). */
  sprint = false;

  constructor(onFirst: () => void, onToggleView: () => void = () => {}) {
    const set = (code: string, v: boolean) => {
      switch (code) {
        case "KeyW":
        case "ArrowUp":
          this.up = v;
          return true;
        case "KeyS":
        case "ArrowDown":
          this.down = v;
          return true;
        case "KeyA":
        case "ArrowLeft":
          this.left = v;
          return true;
        case "KeyD":
        case "ArrowRight":
          this.right = v;
          return true;
        case "ShiftLeft":
        case "ShiftRight":
          this.sprint = v;
          return false;
      }
      return false;
    };
    addEventListener("keydown", (e) => {
      onFirst();
      if (e.code === "KeyV" && !e.repeat) onToggleView();
      if (set(e.code, true)) e.preventDefault();
    });
    addEventListener("keyup", (e) => {
      set(e.code, false);
    });
    addEventListener("pointerdown", onFirst);
    addEventListener("blur", () => {
      this.up = this.down = this.left = this.right = this.sprint = false;
    });
  }
}
```

### 6. `src/core/rng.ts`

- **原文件链接**: [src/core/rng.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/core/rng.ts) | **筛选评分**: 8 | **显示行数**: 19/19

```ts
export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const range = (r: Rng, a: number, b: number) => a + (b - a) * r();
export const pick = <T>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length) % arr.length];
export const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const damp = (a: number, b: number, k: number, dt: number) => b + (a - b) * Math.exp(-k * dt);
```

### 7. `src/render/materials.ts`

- **原文件链接**: [src/render/materials.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/render/materials.ts) | **筛选评分**: 8 | **显示行数**: 220/1107（已截断）

```ts
import * as THREE from "three";
import { TOD, TOD_GLSL } from "./todUniforms";

/**
 * Every visible surface uses one of the custom toon materials below. They all render into a
 * two-attachment target: location 0 = lit colour (linear HDR), location 1 = view normal.xy,
 * outline-group id and outline mask. The post pass derives ink lines from that + depth.
 *
 * Outline mask: > 0 line weight, 0 = passive (draws no line itself, neighbours may),
 * < 0 = excluded (never inked and ignored by neighbours: grass, rice, leaf cards, motes).
 */

const lin = (hex: string) => new THREE.Color(hex);

export const G = {
  uTime: { value: 0 },
  // Low golden sun from behind-left of the rider (~25° elevation): long shadows rake forward-right.
  uSunDir: { value: new THREE.Vector3(-0.55, 0.42, 0.72).normalize() },
  // Near-white sun so whites stay white; the golden warmth comes from ambient, rim and grade.
  uSunColor: { value: lin("#fff1dc") },
  uShadowTint: { value: lin("#8a90b0") },
  uSkyZenith: { value: lin("#0f6f7d") },
  uSkyMid: { value: lin("#2fa3c0") },
  uSkyHorizon: { value: lin("#bfe3e6") },
  uFogColor: { value: lin("#c6ddd8") },
  uFogDensity: { value: 0.00095 },
  uRimColor: { value: lin("#fff1d0") },
  uWindDir: { value: new THREE.Vector2(0.8, -0.6).normalize() },
  uShadowMap: { value: null as THREE.Texture | null },
  uShadowMat: { value: new THREE.Matrix4() },
  uShadowOn: { value: 0 },
  uShadowTexel: { value: new THREE.Vector2(1 / 2048, 1 / 2048) },
  uShadowRange: { value: 300 },
  uShadowCenter: { value: new THREE.Vector3() },
  uShadowHalf: { value: 55 },
  /** Set while rendering the paddy mirror: canopy fringe cards are skipped there. */
  uNoFringe: { value: 0 },
  /** Painted leaf atlas (see leafAtlas.ts); assigned once the renderer exists. */
  uLeafTex: { value: null as THREE.Texture | null },
  /** Street signage atlas (see signAtlas.ts). */
  uSignTex: { value: null as THREE.Texture | null },
  /** 1 while the scene pass has no MSAA: coverage-alpha surfaces dither instead (see writeOut). */
  uDither: { value: 0 },
  /** Grass parting around her feet when she walks: (x, z, radius, strength). */
  uPush: { value: new THREE.Vector4(0, 0, 0.8, 0) },
  ...TOD,
};

export const COMMON = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uShadowTint;
uniform vec3 uSkyZenith;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform vec3 uRimColor;
uniform vec2 uWindDir;
uniform float uNoFringe;
uniform sampler2D uLeafTex;
uniform sampler2D uSignTex;
uniform float uDither;
uniform vec4 uPush;
uniform sampler2D uShadowMap;
uniform mat4 uShadowMat;
uniform float uShadowOn;
uniform vec2 uShadowTexel;
uniform float uShadowRange;
uniform vec3 uShadowCenter;
uniform float uShadowHalf;
${TOD_GLSL}

float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float vnoise3(vec3 p){
  vec3 i = floor(p), f = fract(p); vec3 u = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1,0,0)), u.x), mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), u.x), u.y);
  float b = mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), u.x), mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), u.x), u.y);
  return mix(a, b, u.z);
}
float fbm2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }

vec3 skyColor(vec3 dir){
  float h = clamp(dir.y, 0.0, 1.0);
  vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.2, h));
  col = mix(col, uSkyZenith, smoothstep(0.14, 0.7, h));
  float sd = max(dot(dir, uSkySun), 0.0);
  col += uSunGlow * (pow(sd, 5.0) * uSunGlowAmt.x + pow(sd, 48.0) * uSunGlowAmt.y);
  if (uHorizGlowK.x > 0.0) {
    // Low sun: the horizon glows warm toward it (sunset band), fading around the sky.
    float az = dot(normalize(dir.xz + 1e-5), normalize(uSkySun.xz + 1e-5)) * 0.5 + 0.5;
    col = mix(col, uHorizGlow, clamp(exp(-h * uHorizGlowK.y) * az * az * uHorizGlowK.x, 0.0, 1.0));
  }
  // Warm aerial haze hugging the horizon.
  col = mix(col, uHaze, exp(-h * 26.0) * uHazeAmt);
  return col;
}

vec3 applyFog(vec3 col, vec3 wpos){
  col = col * uWorldTint + gEmit;
  vec3 d = wpos - cameraPosition;
  float dist = length(d);
  float f = 1.0 - exp(-max(dist - 70.0, 0.0) * uFogDensity);
  vec3 dir = d / max(dist, 0.001);
  vec3 fc = mix(uFogColor, skyColor(normalize(vec3(dir.x, 0.03, dir.z))), 0.45);
  fc *= vec3(1.03, 1.0, 0.95);
  return mix(col, fc, f * 0.9);
}

// Directional brush strokes that stick to the surface (world space, planar by dominant normal).
float brush(vec3 wp, vec3 n){
  vec3 an = abs(n);
  vec2 p = an.y > max(an.x, an.z) ? wp.xz : (an.x > an.z ? wp.zy : wp.xy);
  float ang = vnoise(p * 0.12) * 3.14159;
  float c = cos(ang), s = sin(ang);
  vec2 q = mat2(c, -s, s, c) * p;
  // Band-limited by pixel footprint: stroke octaves fade to their mean before they can alias.
  float fp = length(wp - cameraPosition) * 0.0011;
  float k1 = 1.0 - smoothstep(0.25, 0.6, fp * 6.0), k2 = 1.0 - smoothstep(0.25, 0.6, fp * 13.0);
  return 0.5 + (vnoise(q * vec2(1.1, 6.0)) - 0.5) * 0.6 * k1 + (vnoise(q * vec2(2.3, 13.0)) - 0.5) * 0.4 * k2;
}

// Toon-thresholded shadow map: 1 = sunlit, 0 = in shadow. Canopy shadows get sun flecks.
bool gFastShadow = false;
float shadowVis(vec3 wpos, vec3 N){
  if (uShadowOn < 0.5) return 1.0;
  vec2 rel = abs(wpos.xz - uShadowCenter.xz);
  float edge = smoothstep(uShadowHalf * 0.82, uShadowHalf * 0.98, max(rel.x, rel.y));
  if (edge >= 1.0) return 1.0;
  vec3 p = wpos + N * 0.05 + uSunDir * 0.04;
  vec4 sc = uShadowMat * vec4(p, 1.0);
  vec3 s = sc.xyz / sc.w;
  if (s.x <= 0.0 || s.x >= 1.0 || s.y <= 0.0 || s.y >= 1.0 || s.z >= 1.0) return 1.0;
  vec2 tc = s.xy / uShadowTexel - 0.5;
  vec2 f = fract(tc);
  vec2 b0 = (floor(tc) + 0.5) * uShadowTexel;
  if (gFastShadow) {
    // Foliage: one bilinear 2x2 tap is plenty under the leaf texture (and far cheaper on canopies).
    float l00 = step(s.z - 0.0008, texture(uShadowMap, b0).r);
    float l10 = step(s.z - 0.0008, texture(uShadowMap, b0 + vec2(uShadowTexel.x, 0.0)).r);
    float l01 = step(s.z - 0.0008, texture(uShadowMap, b0 + vec2(0.0, uShadowTexel.y)).r);
    float l11 = step(s.z - 0.0008, texture(uShadowMap, b0 + uShadowTexel).r);
    return mix(mix(mix(l00, l10, f.x), mix(l01, l11, f.x), f.y), 1.0, edge);
  }
  // 3x3 bilinear PCF from a 4x4 texel footprint: smooth, stair-free edges.
  float L[16];
  float gap = 0.0, n = 0.0;
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) {
    float d = texture(uShadowMap, b0 + vec2(float(i - 1), float(j - 1)) * uShadowTexel).r;
    float lit = step(s.z - 0.0008, d);
    L[j * 4 + i] = lit;
    gap += (1.0 - lit) * (s.z - d);
    n += 1.0 - lit;
  }
  float vis = 0.0;
  for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) {
    float a = mix(L[j * 4 + i], L[j * 4 + i + 1], f.x);
    float c = mix(L[(j + 1) * 4 + i], L[(j + 1) * 4 + i + 1], f.x);
    vis += mix(a, c, f.y);
  }
  vis /= 9.0;
  float g = n > 0.0 ? gap / n * uShadowRange : 0.0;
  // Dappled sunlight through leaves: only when the occluder is high above (canopy).
  float fl = vnoise(wpos.xz * 1.1 + vec2(uTime * 0.12, 0.0)) * 0.65 + vnoise(wpos.xz * 2.7) * 0.35;
  float fleck = smoothstep(0.62, 0.7, fl) * smoothstep(3.0, 5.0, g);
  vis = max(smoothstep(0.35, 0.65, vis), fleck);
  return mix(vis, 1.0, edge);
}

// Three-step cel lighting (lit / shadow / dark shadow), painterly terminator, rim light.
// Set by the skin branch: one crisp cel step on the form, but cast shadows (hair) stay soft.
float gSoftCast = 0.0;
// Rider cloth: gentle form shade where the blouse turns away from the camera.
float gForm = 0.0;
vec3 toonT(vec3 base, vec3 N, vec3 wpos, float jitter, float paint, float rimAmt, float soft, vec3 shTint){
  float br = brush(wpos, N);
  float t = dot(N, uSunDir) + (br - 0.5) * 0.32 * paint + jitter;
  float sv = shadowVis(wpos, N);
  // Skin (the only very soft material): cast shadows from hair/cap fall softly, no hard seams.
  if (soft > 0.12 || gSoftCast > 0.5) sv = mix(sv, 1.0, 0.45);
  float lit = smoothstep(0.02 - soft, 0.06 + soft, t) * sv;
  float mid = smoothstep(-0.5 - soft, -0.44 + soft, t);
  vec3 cLit = base * uSunColor;
  // High-albedo surfaces (blouse, plaster, socks) shade to a light, less saturated blue-grey so
  // they read as white-in-shade, never as holes or sky.
  float al = dot(base, vec3(0.2126, 0.7152, 0.0722));
  float chroma = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
  float whiteK = smoothstep(0.35, 0.75, al) * (1.0 - smoothstep(0.12, 0.3, chroma));
  vec3 cSh = base * mix(shTint, vec3(0.37, 0.4, 0.52), whiteK);
  vec3 cDk = cSh * vec3(0.7, 0.72, 0.84);
  vec3 col = mix(cDk, cSh, max(mid, 1.0 - sv));
  col = mix(col, cLit, lit);
  col += base * uSkyMid * 0.1 * (N.y * 0.5 + 0.5);
  // Warm bounce light from the sunlit ground (the golden-hour warmth, without yellowing whites).
  col += base * vec3(0.07, 0.045, 0.02) * (0.5 - N.y * 0.5) * (1.0 - lit);
  vec3 V = normalize(cameraPosition - wpos);
  float fr = 1.0 - max(dot(N, V), 0.0);
  float rim = smoothstep(0.58, 0.72, fr) * rimAmt;
  float sunSide = smoothstep(-0.3, 0.3, dot(N, uSunDir) + 0.2) * (0.3 + 0.7 * sv);
  col += uRimColor * base * rim * (0.2 + 0.8 * sunSide) * 0.8;
  // Skin turning away from the camera takes one soft cel shade (far cheek in 3/4, jaw edges).
  if (gSoftCast > 0.5) col = mix(col, cSh, smoothstep(0.46, 0.6, fr) * 0.75);
  if (gForm > 0.0) col = mix(col, cSh, smoothstep(0.42, 0.62, fr) * gForm);
  col *= 1.0 + (br - 0.5) * 0.14 * paint;
  return min(col, vec3(0.97));
}
vec3 toon(vec3 base, vec3 N, vec3 wpos, float jitter, float paint, float rimAmt, float soft){
  return toonT(base, N, wpos, jitter, paint, rimAmt, soft, uShadowTint);
}
`;

const OUT = /* glsl */ `
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gNormal;
```

### 8. `src/world/birds.ts`

- **原文件链接**: [src/world/birds.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/world/birds.ts) | **筛选评分**: 8 | **显示行数**: 220/330（已截断）

```ts
import * as THREE from "three";
import { ID, M, merge, prep } from "./geo";
import { roadX, roadYaw } from "./road";
import { uber } from "../render/materials";
import { LAYER_REFLECT } from "../render/lightpasses";
import { mulberry32, range } from "../core/rng";

/**
 * Birds, all CPU-animated instances (one body + two wing instances each, wings hinged at the
 * shoulder): loose flocks and a V of egrets drifting across the sky, a pair of swallows skimming
 * the paddies, a kite (tobi) circling high, and sparrows perched on the power lines ahead that
 * scatter when the bike or the walker comes close.
 */
type Kind = "flock" | "egret" | "swallow" | "kite" | "perch";

interface Bird {
  kind: Kind;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  scale: number;
  ph: number;
  /** flock / group index, or perch slot. */
  g: number;
  off: THREE.Vector3;
  /** perch: 0 sitting, 1 flying off, 2 gone (waiting for a new span). */
  mode: number;
  timer: number;
  face: number;
}

interface Flock {
  c: THREE.Vector3;
  dir: THREE.Vector3;
  speed: number;
  alt: number;
  kind: "flock" | "egret";
}

const POLE_SPACING = 40, POLE_U = 3.95, TIP_Y = 8.6 - 0.28, SAG = 0.55;
const TIPS = [-0.7, 0, 0.7];

function bodyGeo(): THREE.BufferGeometry {
  const body = new THREE.SphereGeometry(0.05, 8, 6);
  body.scale(1, 0.85, 2.6);
  const head = new THREE.SphereGeometry(0.036, 8, 6);
  head.translate(0, 0.02, 0.12);
  const beak = new THREE.ConeGeometry(0.012, 0.04, 4);
  beak.rotateX(Math.PI / 2);
  beak.translate(0, 0.015, 0.165);
  const tail = new THREE.BufferGeometry();
  tail.setAttribute("position", new THREE.Float32BufferAttribute([-0.05, 0, -0.2, 0.05, 0, -0.2, 0, 0.01, -0.1, -0.05, 0, -0.2, 0, 0.01, -0.1, 0.05, 0, -0.2], 3));
  tail.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(12).fill(0), 2));
  tail.computeVertexNormals();
  return merge([prep(body, "#ffffff", M.plain), prep(head, "#ffffff", M.plain), prep(beak, "#6a5a3a", M.plain), prep(tail, "#ffffff", M.plain)]);
}

/** Left-to-right tapered swept wing from the hinge at x = 0 to the tip at x = 0.3 (+x). */
function wingGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.05);
  s.lineTo(0.14, 0.035);
  s.lineTo(0.3, -0.05);
  s.lineTo(0.26, -0.085);
  s.lineTo(0.12, -0.07);
  s.lineTo(0, -0.06);
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(Math.PI / 2);
  return prep(g, "#ffffff", M.plain);
}

export class Birds {
  readonly group = new THREE.Group();
  private readonly birds: Bird[] = [];
  private readonly flocks: Flock[] = [];
  /** 0…1: share of flocks aloft (time of day thins them toward dusk; the kite leaves below 0.5). */
  activity = 1;
  private readonly body: THREE.InstancedMesh;
  private readonly wings: THREE.InstancedMesh;
  private readonly r = mulberry32(4242);
  private kiteC = new THREE.Vector3();
  private readonly perchSpans: { z: number; tip: number }[] = [];
  private readonly m4 = new THREE.Matrix4();
  private readonly w4 = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly s = new THREE.Vector3();
  private readonly tmp = new THREE.Vector3();

  constructor() {
    const r = this.r;
    const add = (kind: Kind, n: number, g: number, scale: [number, number], color: string) => {
      for (let i = 0; i < n; i++)
        this.birds.push({ kind, pos: new THREE.Vector3(), vel: new THREE.Vector3(0, 0, -1), scale: range(r, scale[0], scale[1]), ph: r() * 20, g, off: new THREE.Vector3(), mode: 2, timer: 0, face: r() > 0.5 ? 1 : -1, _c: color } as Bird & { _c: string });
    };
    this.flocks.push({ c: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 11, alt: 40, kind: "flock" });
    this.flocks.push({ c: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 12, alt: 28, kind: "flock" });
    this.flocks.push({ c: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 7.5, alt: 34, kind: "egret" });
    this.flocks.push({ c: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 10, alt: 55, kind: "flock" });
    add("flock", 11, 0, [1.7, 2.3], "#2b2d36");
    add("flock", 8, 1, [1.5, 2.0], "#33313a");
    add("egret", 7, 2, [3.2, 3.8], "#f4f2ea");
    add("flock", 14, 3, [1.8, 2.4], "#2b2d36");
    add("swallow", 2, 0, [1.05, 1.15], "#1c2438");
    add("kite", 1, 0, [4.2, 4.2], "#5a463a");
    add("perch", 12, 0, [0.95, 1.1], "#5a4a3e");
    const n = this.birds.length;
    const mat = uber(ID.wire, 0.8, THREE.DoubleSide);
    this.body = new THREE.InstancedMesh(bodyGeo(), mat, n);
    this.wings = new THREE.InstancedMesh(wingGeo(), mat, n * 2);
    const c = new THREE.Color();
    this.birds.forEach((b, i) => {
      c.set((b as Bird & { _c: string })._c);
      this.body.setColorAt(i, c);
      this.wings.setColorAt(i * 2, c);
      this.wings.setColorAt(i * 2 + 1, c);
      // Kite: pale underwing bands would be lost at distance; keep one flat brown.
    });
    for (const m of [this.body, this.wings]) {
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.layers.enable(LAYER_REFLECT);
      this.group.add(m);
    }
    this.flocks.forEach((f, i) => (f.c.set(1e6, 0, 0), (f.alt = [40, 26, 32, 58][i])));
    for (const b of this.birds) {
      if (b.kind === "egret") {
        const k = Math.ceil(b.ph % 7);
        b.off.set((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2.4, range(r, -0.3, 0.3), Math.ceil(k / 2) * 2.1);
      } else if (b.kind === "flock") b.off.set(range(r, -9, 9), range(r, -2.5, 2.5), range(r, -7, 7));
    }
  }

  /** Debug/capture: where things are (world coords). */
  info(): { flocks: number[][]; kite: number[]; perched: number[][]; flying: number } {
    return {
      flocks: this.flocks.map((f) => [f.c.x, f.c.y, f.c.z]),
      kite: [this.kiteC.x, 78, this.kiteC.z],
      perched: this.birds.filter((b) => b.kind === "perch" && b.mode === 0).map((b) => [b.pos.x, b.pos.y, b.pos.z]),
      flying: this.birds.filter((b) => b.kind === "perch" && b.mode === 1).length,
    };
  }

  /** The world wrapped by +dz (rider crossed the period): keep every bird where it is visually. */
  shift(dz: number): void {
    for (const b of this.birds) b.pos.z += dz;
    for (const f of this.flocks) f.c.z += dz;
    this.kiteC.z += dz;
    for (const s of this.perchSpans) s.z += dz;
    for (const b of this.birds) if (b.kind === "perch") b.off.x += dz;
  }

  update(dt: number, t: number, cam: THREE.Camera, actor: THREE.Vector3): void {
    const r = this.r;
    const cp = cam.position;
    const fwd = this.tmp.set(0, 0, -1).applyQuaternion(cam.quaternion);
    fwd.y = 0;
    if (fwd.lengthSq() < 1e-4) fwd.set(0, 0, -1);
    fwd.normalize();
    const fx = fwd.x, fz = fwd.z;
    const side = new THREE.Vector3(-fz, 0, fx);

    // Flocks: respawn off to one side, ahead of the camera, crossing the view.
    const aloft = Math.round(this.activity * this.flocks.length);
    for (const [fi, f] of this.flocks.entries()) {
      if (fi >= aloft) {
        f.c.set(1e6, 0, 0);
        continue;
      }
      if (f.c.distanceTo(cp) > 280) {
        const s = r() > 0.5 ? 1 : -1;
        const ahead = range(r, 70, 170);
        f.c.set(cp.x + fx * ahead + side.x * s * 150, f.alt + range(r, -6, 6), cp.z + fz * ahead + side.z * s * 150);
        f.dir.set(-side.x * s + fx * range(r, -0.3, 0.5), 0, -side.z * s + fz * range(r, -0.3, 0.5)).normalize();
      }
      f.c.addScaledVector(f.dir, f.speed * dt);
    }
    // Kite circles a slowly drifting centre ahead and to the left.
    const kt = new THREE.Vector3(cp.x + fx * 150 + side.x * -45, 0, cp.z + fz * 150 + side.z * -45);
    if (this.kiteC.distanceTo(kt) > 200) this.kiteC.copy(kt);
    this.kiteC.lerp(kt, 1 - Math.exp(-dt * 0.08));
    this.updatePerches(actor);

    let i = 0;
    for (const b of this.birds) {
      let flap = 0, amp = 1, fold = 1, bank = 0;
      const prev = this.s.copy(b.pos);
      if (b.kind === "flock" || b.kind === "egret") {
        const f = this.flocks[b.g];
        const w = t * 0.3 + b.ph;
        const ox = b.off.x + Math.sin(w) * 1.2, oy = b.off.y + Math.sin(w * 1.7) * 0.6, oz = b.off.z + Math.cos(w * 0.8) * 1.2;
        // Offsets in the flock's own frame (x = right of heading, z = behind).
        const dx = f.dir.x, dz = f.dir.z;
        b.pos.set(f.c.x - dz * ox - dx * oz, f.c.y + oy, f.c.z + dx * ox - dz * oz);
        if (b.kind === "egret") {
          flap = Math.sin(t * 2.6 * Math.PI * 2 * 0.45 + b.ph) * 0.75;
        } else {
          // Bounding flight: bursts of quick beats, then a short glide with wings spread.
          const cyc = (t * 0.9 + b.ph) % 1.6;
          flap = cyc < 1.0 ? Math.sin(t * 58 + b.ph * 5) * 0.9 : 0.12;
        }
      } else if (b.kind === "swallow") {
        // Low swoops over the paddies to the rider's left, never over the road itself.
        const k = b.ph;
        const a = t * 0.55 + k;
        const cx = actor.x - 12 + Math.sin(a * 0.4) * 3, cz = actor.z - 10;
        b.pos.set(cx + Math.sin(a) * 9 + Math.sin(a * 2.3) * 2.5, 1.3 + Math.sin(a * 1.9 + k) * 0.9 + Math.sin(a * 0.7) * 0.5, cz + Math.cos(a * 0.83) * 16);
        const burst = Math.sin(t * 1.4 + k * 3) > 0.35;
        flap = burst ? Math.sin(t * 60 + k) * 0.85 : -0.15;
        fold = burst ? 1 : 1.2;
      } else if (b.kind === "kite") {
        const a = t * 0.17;
        b.pos.set(this.kiteC.x + Math.cos(a) * 42, 78 + Math.sin(a * 0.5) * 4, this.kiteC.z + Math.sin(a) * 42);
        if (this.activity < 0.5) b.pos.x += 1e6;
        flap = 0.1 + Math.sin(t * 0.9) * 0.05;
        bank = -0.38;
      } else {
        this.perchStep(b, dt, t, actor);
        if (b.mode === 0) {
          flap = -1.25;
```

### 9. `src/world/fireflies.ts`

- **原文件链接**: [src/world/fireflies.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/world/fireflies.ts) | **筛选评分**: 8 | **显示行数**: 99/99

```ts
import * as THREE from "three";
import { G } from "../render/materials";
import { roadX } from "./road";
import { mulberry32, range } from "../core/rng";

/**
 * A few dozen fireflies drifting low over the paddies (left, -u) and the verge, around the rider.
 * One instanced draw of camera-facing quads; HDR colour so the bloom pass makes the glow. Wander
 * happens in the vertex shader; the CPU only recycles z once a fly falls behind.
 */
export class Fireflies {
  readonly mesh: THREE.Mesh;
  private readonly off: THREE.InstancedBufferAttribute;
  private readonly u: Float32Array;
  private readonly r = mulberry32(911);
  private readonly n: number;

  constructor(n = 110) {
    this.n = n;
    const quad = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = quad.index;
    g.setAttribute("position", quad.attributes.position);
    g.instanceCount = n;
    this.off = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.off.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("aOff", this.off);
    this.u = new Float32Array(n);
    for (let i = 0; i < n; i++) this.spawn(i, 0, true);

    const mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: { uTime: G.uTime, uNight: G.uNight },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uNight;
        in vec4 aOff;
        out vec2 vQ; out float vB;
        void main(){
          float ph = aOff.w, t = uTime;
          vec3 c = aOff.xyz + vec3(sin(t * 0.37 + ph) * 0.9 + sin(t * 1.3 + ph * 2.0) * 0.2,
                                   sin(t * 0.8 + ph * 1.7) * 0.28,
                                   cos(t * 0.29 + ph * 1.3) * 0.9);
          // Slow blink: long dark gaps, a soft pulse (some flies out of phase).
          float bl = sin(t * (0.9 + fract(ph) * 0.9) + ph * 5.0);
          vB = smoothstep(0.1, 0.8, bl) * uNight;
          float d = distance(c, cameraPosition);
          // Never smaller than ~7 px so they survive the paint filter.
          float s = max(0.09, d * 0.0075) * step(0.01, vB);
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vQ = position.xy * 2.0;
          gl_Position = projectionMatrix * viewMatrix * vec4(c + (right * position.x + up * position.y) * s, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        in vec2 vQ; in float vB;
        layout(location = 0) out vec4 gColor;
        layout(location = 1) out vec4 gNormal;
        void main(){
          float r = length(vQ);
          if (r > 1.0 || vB < 0.01) discard;
          float k = 1.0 - smoothstep(0.2, 1.0, r);
          gColor = vec4(mix(vec3(0.55, 0.9, 0.25), vec3(1.0, 1.0, 0.7), k) * (0.6 + 4.0 * k) * vB, 1.0);
          gNormal = vec4(0.5, 0.5, 0.0, -1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
  }

  private spawn(i: number, z: number, init: boolean): void {
    const r = this.r;
    // Mostly over the paddies, a few along the right verge and village edge.
    const u = r() < 0.8 ? range(r, -18, -6.2) : range(r, 4.2, 7);
    const zz = init ? z + range(r, -70, 8) : z - range(r, 45, 70);
    this.u[i] = u;
    const a = this.off.array as Float32Array;
    a[i * 4] = roadX(zz) + u;
    a[i * 4 + 1] = range(r, 0.35, 1.7);
    a[i * 4 + 2] = zz;
    a[i * 4 + 3] = r() * 100;
  }

  /** z = rider position; keeps the swarm spanning ~70 m ahead to ~10 m behind. */
  update(z: number, night: number): void {
    this.mesh.visible = night > 0.02;
    if (!this.mesh.visible) return;
    const a = this.off.array as Float32Array;
    let dirty = false;
    for (let i = 0; i < this.n; i++) {
      const fz = a[i * 4 + 2];
      if (fz > z + 12 || fz < z - 90) {
        this.spawn(i, z, fz < z - 90);
        dirty = true;
      }
    }
    if (dirty) this.off.needsUpdate = true;
  }
}
```

### 10. `src/world/geo.ts`

- **原文件链接**: [src/world/geo.ts](https://github.com/StarKnightt/summer-cycle/blob/master/src/world/geo.ts) | **筛选评分**: 8 | **显示行数**: 209/209

```ts
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { roadX } from "./road";

/** Surface pattern ids understood by the uber toon shader. */
export const M = {
  plain: 0, foliage: 1, planks: 2, roof: 3, shoji: 4, glass: 5, grass: 6, skin: 7, cloth: 8,
  bark: 9, metal: 10, ground: 11, butterfly: 12, stone: 13, lantern: 14, hair: 15, guard: 16,
  leafCard: 17, mote: 18, distant: 19, flower: 20,
  /** Leaf card on a canopy's outer rim: drawn like leafCard, but casts no sun shadow. */
  fringeCard: 21,
  /** Glasses acetate: flat clean toon, no brush texture, no rim light. */
  lacquer: 22,
  /** Canvas-painted signage (signAtlas uv); signGlow adds a soft self-lit panel. */
  sign: 23, signGlow: 24,
  /** White plaster with painted weathering. */
  plaster: 25,
  /** Panel that glows at night (lamp heads, vending fronts, sign lettering). */
  glow: 30,
  /** Stone-lantern fire box: plain dark stone by day, flame-lit at dusk. */
  fire: 31,
} as const;

/** Outline groups: lines are drawn where neighbouring pixels belong to different groups. */
export const ID = {
  sky: 0, ground: 1, water: 2, berm: 3, grass: 4, rice: 5, tree: 6, house: 7, pole: 8, wire: 9,
  fence: 10, sign: 11, bike: 12, rider: 13, hair: 14, hills: 15, flower: 16, butterfly: 17, skin: 18, eye: 19,
} as const;

type Geo = THREE.BufferGeometry;
const _c = new THREE.Color();

/**
 * Normalise a geometry to the uber attribute layout: indexed, position/normal/uv/color/aMat/aWind.
 * Pass color = null to keep an existing vertex-colour attribute.
 */
export function prep(g: Geo, color: THREE.ColorRepresentation | null, mat = 0, wind = 0): Geo {
  const n = g.attributes.position.count;
  if (!g.index) {
    const idx = new Uint32Array(n);
    for (let i = 0; i < n; i++) idx[i] = i;
    g.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  for (const k of Object.keys(g.attributes)) {
    if (k === "position" || k === "normal" || k === "uv") continue;
    if (k === "color" && color === null) continue;
    g.deleteAttribute(k);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (color !== null) {
    _c.set(color);
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      col[i * 3] = _c.r;
      col[i * 3 + 1] = _c.g;
      col[i * 3 + 2] = _c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  }
  g.setAttribute("aMat", new THREE.BufferAttribute(new Float32Array(n).fill(mat), 1));
  g.setAttribute("aWind", new THREE.BufferAttribute(new Float32Array(n).fill(wind), 1));
  g.clearGroups();
  g.morphAttributes = {};
  return g;
}

/** Wind weight grows with local height (call before transforming). */
export function windByHeight(g: Geo, h0: number, h1: number, amount: number, pow = 2): Geo {
  const p = g.attributes.position;
  const w = g.attributes.aWind as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, (p.getY(i) - h0) / (h1 - h0)));
    w.setX(i, Math.pow(t, pow) * amount);
  }
  return g;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export function xf(g: Geo, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): Geo {
  _e.set(rx, ry, rz, "YXZ");
  _q.setFromEuler(_e);
  _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
  g.applyMatrix4(_m);
  return g;
}

export function box(w: number, h: number, d: number, color: THREE.ColorRepresentation, mat = 0): Geo {
  return prep(new THREE.BoxGeometry(w, h, d), color, mat);
}

/** Box whose uvs are in metres on every face (for tile / shoji patterns). */
export function boxM(w: number, h: number, d: number, color: THREE.ColorRepresentation, mat = 0): Geo {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i));
    const su = nx > 0.5 ? d : w;
    const sv = ny > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  return prep(g, color, mat);
}

export function cyl(rt: number, rb: number, h: number, color: THREE.ColorRepresentation, mat = 0, seg = 8): Geo {
  return prep(new THREE.CylinderGeometry(rt, rb, h, seg, 1), color, mat);
}

export function sphere(r: number, color: THREE.ColorRepresentation, mat = 0, ws = 12, hs = 8): Geo {
  return prep(new THREE.SphereGeometry(r, ws, hs), color, mat);
}

const _up = new THREE.Vector3(0, 1, 0);
const _d = new THREE.Vector3();

/** Cylinder from a to b. */
export function beam(a: THREE.Vector3, b: THREE.Vector3, r: number, color: THREE.ColorRepresentation, mat = 0, seg = 6, r2 = r): Geo {
  _d.subVectors(b, a);
  const len = _d.length();
  const g = new THREE.CylinderGeometry(r2, r, len, seg, 1);
  g.translate(0, len / 2, 0);
  _q.setFromUnitVectors(_up, _d.normalize());
  _m.compose(a, _q, _s.set(1, 1, 1));
  g.applyMatrix4(_m);
  return prep(g, color, mat);
}

/** Sagging wire (parabolic catenary approximation) as a chain of thin cylinders. */
export function wire(a: THREE.Vector3, b: THREE.Vector3, sag: number, r: number, color: THREE.ColorRepresentation, segs = 12): Geo[] {
  const out: Geo[] = [];
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs;
    p0.lerpVectors(a, b, t0).y -= sag * 4 * t0 * (1 - t0);
    p1.lerpVectors(a, b, t1).y -= sag * 4 * t1 * (1 - t1);
    out.push(beam(p0.clone(), p1.clone(), r, color, M.metal, 4));
  }
  return out;
}

export function merge(list: Geo[]): Geo {
  const g = mergeGeometries(list, false);
  if (!g) throw new Error("mergeGeometries failed (attribute mismatch)");
  for (const x of list) x.dispose();
  return g;
}

/** Map road-aligned coordinates (x = u) to world: x += roadX(z). Recomputes normals. */
export function shear(g: Geo): Geo {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + roadX(p.getZ(i)));
  g.computeVertexNormals();
  return g;
}

/** Lumpy blob for foliage / clouds: displaced icosphere with smooth normals. */
export function blob(r: number, detail: number, amp: number, seed: number): Geo {
  let g: Geo = new THREE.IcosahedronGeometry(r, detail);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 1.7 / r + seed) * Math.sin(v.y * 2.3 / r + seed * 1.3) * Math.sin(v.z * 1.9 / r + seed * 0.7);
    const n2 = Math.sin(v.x * 4.1 / r + seed * 2.1) * Math.sin(v.z * 3.7 / r - seed);
    v.multiplyScalar(1 + amp * (n * 0.7 + n2 * 0.3));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Blend normals toward the direction from `c`: big-shape lighting for foliage/cloud clusters. */
export function spherize(g: Geo, c: THREE.Vector3, k: number, squashY = 1): Geo {
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(p, i).sub(c);
    a.y *= squashY;
    a.normalize();
    b.fromBufferAttribute(n, i).lerp(a, k).normalize();
    n.setXYZ(i, b.x, b.y, b.z);
  }
  return g;
}

export function tint(g: Geo, color: THREE.ColorRepresentation): Geo {
  _c.set(color);
  const c = g.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < c.count; i++) c.setXYZ(i, _c.r, _c.g, _c.b);
  return g;
}

export function setMat(g: Geo, mat: number): Geo {
  (g.attributes.aMat as THREE.BufferAttribute).array.fill(mat);
  return g;
}
```

