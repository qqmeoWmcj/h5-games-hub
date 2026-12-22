# earthwalker17/map-of-middle-earth

- **来源类型**: 扩展检索 (miniature_threejs)
- **仓库 URL**: https://github.com/earthwalker17/map-of-middle-earth
- **在线 Demo**: 无
- **Stars**: 63
- **最近更新**: 2026-10-06T10:33:52Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 风格化水面/岸边白沫；箱庭微缩景观构图；暖调半球光/柔和或接触阴影
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 6 (美学评分 6 (>=2))
- **仓库描述**: A cinematic floating miniature diorama of Middle-earth rendered with three.js WebGPU + TSL: terrain from community GIS data, atmosphere, vegetation, effects and 24 landmarks, captured deterministically for the film Journey Through Middle-Earth. Non-commercial fan project.
- **Topics**: cinematic, computer-graphics, deterministic, diorama, fan-project, fantasy-map, gis, heightmap, lord-of-the-rings, middle-earth, miniature, offline-rendering, procedural-generation, terrain-rendering, threejs, tolkien, tsl, typescript, vite, webgpu
- **技术特征标签**: `foam/water/wave` `shadowMap`
- **提取色值常量**: `0xCFC8B8` `0x5E5A4E` `0x3E3A35`

## 自动技术要点摘要

- 着色器与材质：foam/water/wave
- 阴影与色调映射：shadowMap
- 色板常量示例：0xCFC8B8, 0x5E5A4E, 0x3E3A35

## README 摘要

Map of Middle-Earth A cinematic floating miniature of Middle-earth, rendered with three.js WebGPU, and the world of the short film Journey Through Middle-Earth . ▶ Watch Journey Through Middle-Earth on YouTube The map at golden hour: 1,600 × 960 km of Middle-earth on a floatin...

## 核心源码片段（共提取 6 个文件）

### 1. `src/water/waterMaterial.ts`

- **原文件链接**: [src/water/waterMaterial.ts](https://github.com/earthwalker17/map-of-middle-earth/blob/main/src/water/waterMaterial.ts) | **筛选评分**: 20 | **显示行数**: 220/510（已截断）

```ts
import { FrontSide, LessDepth, MeshStandardNodeMaterial, type DataTexture } from 'three/webgpu';
import { tsl, type TslNode } from '../materials/tsl.ts';
import { env } from '../materials/environment.ts';
import { atmosphere } from '../materials/atmosphere.ts';
import { coarseGroundAlbedo, groundLookTexture, groundPalette } from '../materials/looks.ts';
import type { QualityTier } from '../core/quality.ts';
import type { World } from '../world/World.ts';
import { spillGlint, spillIrradiance } from '../emission/spill.ts';
import type { ReflectorRecord } from '../landmarks/records.ts';

type N = TslNode;
type RGB = [number, number, number];

const {
  abs,
  attribute,
  cameraPosition,
  cameraViewMatrix,
  clamp,
  dot,
  exp,
  float,
  fwidth,
  length,
  max,
  min,
  mix,
  Fn,
  If,
  normalize,
  positionGeometry,
  pow,
  reflect,
  saturate,
  select,
  sin,
  smoothstep,
  sqrt,
  texture,
  uniform,
  vec2,
  vec3,
  vec4,
} = tsl;

export type WaterKind = 'sea' | 'lake' | 'river';

/** One scrolling octave of the shared wave-slope texture. */
export interface WaveLayer {
  /** tile size, km */
  scale: number;
  /** direction relative to the wind (sea/lakes) or the flow (rivers), degrees */
  angle: number;
  /** RMS slope this octave contributes (per axis) */
  slope: number;
  /** drift along its direction, km per effect-second */
  speed: number;
  /** > 1 elongates crests across the direction of travel */
  stretch?: number;
  /** drop this octave in the preview tier */
  heavy?: boolean;
}

/**
 * Parameters of one member of the water family. All colours are linear albedos.
 * Depths are world units below the surface (the bathymetry is exaggerated like the relief).
 */
export interface WaterParams {
  kind: WaterKind;
  /** in-scatter albedo of the water body where it is deep */
  deep: RGB;
  /** in-scatter albedo of the water body over the shallows */
  shallow: RGB;
  /** depth (units) over which in-scatter goes shallow → deep */
  scatterDepth: number;
  /** absorption per unit of optical path (r, g, b) — red dies first */
  absorb: RGB;
  /** bed albedo near the shore / deeper down */
  bedNear: RGB;
  bedFar: RGB;
  bedDepth: number;
  waves: WaveLayer[];
  /** GGX alpha of the calm surface (before ripple variance is added) */
  calmAlpha: number;
  /** scale on the Fresnel sky reflection */
  reflection: number;
  /** shoreline foam strength and band width (km) */
  foam: number;
  foamWidth: number;
  /** animated lapping lines (0 = none) */
  lap: number;
  /** large-scale colour / roughness variation amount */
  variation: number;
  /** depth pull toward the camera = min(dist · k, max) (km) — hides coarse-LOD terrain in thin water */
  pullK: number;
  pullMax: number;
  /** river flow speed along the ribbon (km per effect-second) */
  flowSpeed?: number;
  /** heightfield-traced terrain reflection steps (0 = sky only); scaled down in preview */
  traceSteps: number;
  traceStart: number;
  traceGrowth: number;
  /** cap of the sun-relief gain on the bed seen through shallows (default 1.8) */
  bedLightMax?: number;
  /**
   * S4 W4-S1 rivers: Fresnel floor of far water (footprint ≫ the ripples: sub-pixel facets tilted toward
   * the horizon raise the mean reflectance) — rivers read as silver-blue threads at regional range
   */
  farSheen?: number;
  /** S4 W4-S1 rivers: width of the ribbon's edge fade in pixels (default: the S3 fixed 28 % of the half width) */
  edgePx?: number;
  /**
   * S4 W4-S1 rivers: tint of the mirrored terrain (linear rgb, default none). A calm reach seen at a grazing
   * angle mirrored the lit hillside at nearly its own albedo and read as a grass trough; silt, the surface
   * film and the unresolved ripples' scatter make a river's mirror image a darker, cooler copy of its banks.
   */
  mirrorTint?: RGB;
}

export interface WaterMaterialOptions {
  world: World;
  waveTex: DataTexture;
  noiseTex: DataTexture;
  quality: QualityTier;
  params: WaterParams;
  /** upright reflection proxies (landmarkReflectors); tested in the reflection march of lakes and rivers */
  reflectors?: ReflectorRecord[];
}

/** linear albedo of a reflection proxy (weathered grey stone) */
const REFLECTOR_ALBEDO = 0.32;

const lin = (c: RGB): N => vec3(c[0], c[1], c[2]);

/**
 * alpha at or below which a lake / river fragment is discarded (no depth write): the lake skirt and the
 * ribbons' run-ons and edges (the open sea is never faded and skips the test)
 */
const WATER_ALPHA_TEST = 0.004;

/** deep-water scatter albedo of landmark pools (lake attribute waterPool = 1): dark peaty teal */
const POOL_DEEP: RGB = [0.007, 0.014, 0.016];

/** Debug view selector shared by all water materials (0 = beauty). Dev/QA only. */
export const waterDebug: N = uniform(0, 'int');

/**
 * The water material family: one factory for sea, lakes and rivers.
 *
 * Shading model ("resin water"): a lit MeshStandardNodeMaterial whose
 *  - albedo is the water body: bed colour × transmittance + in-scatter × (1 − transmittance), with
 *    per-channel absorption along a refracted path (depth from the HeightField, so shelves, lake
 *    beds and river channels show through the shallows);
 *  - normal is a sum of scrolling octaves of a LEAN wave-slope texture driven only by env.tFx,
 *    rotated into env.wind (or the river flow); the filtered slope variance becomes GGX roughness,
 *    so the sun (and at night the moon) light gives a sharp glint close up and a broad sheen far away;
 *  - emissive is the (roughness-aware) Fresnel reflection of an analytic sky (env sky/fog/sun/moon
 *    colours); where a short march of the reflected ray through the HeightField hits terrain, the
 *    hit point is shaded instead (normal, grass/rock/snow albedo, sun/sky/moon, haze), so hills and
 *    cliffs mirror in lakes and calm bays. The march is skipped where the Fresnel term is tiny;
 *  - shoreline foam / lapping lines from depth ÷ bed slope (≈ distance to shore in km);
 *  - opacity only for anti-aliased waterlines, lake outflows and river edges.
 * Shadows from the sun shadow map apply to both diffuse and glint (receiveShadow).
 */
export function createWaterMaterial(opts: WaterMaterialOptions): MeshStandardNodeMaterial {
  const { world, waveTex, noiseTex, quality, params: P } = opts;
  // the proxies: lakes and rivers, review / final (the sea has none standing in it)
  const reflectors = P.kind !== 'sea' && quality.id !== 'preview' ? (opts.reflectors ?? []) : [];
  const spec = world.spec;
  const hTex = world.heights.texture;
  const W = spec.width;
  const D = spec.depth;
  const e = world.heights.texel;
  const toUv = (xz: N): N => vec2(xz.x.sub(spec.xMin).div(W), xz.y.sub(spec.zMin).div(D));
  const heightAt = (xz: N): N => texture(hTex, toUv(xz)).r;
  const preview = quality.id === 'preview';

  const isRiver = P.kind === 'river';
  const flow = isRiver ? attribute('flow', 'vec4') : null; // along km, across −1..1, half width km, fade
  const flowDir = isRiver ? attribute('flowDir', 'vec4') : null; // dir.xz, rapid, lake share (rivers.ts)

  // ------------------------------------------------------------------ geometry / depth
  const pos = positionGeometry; // meshes live at identity → object space = world space
  const toCam = cameraPosition.sub(pos);
  const dist = length(toCam);
  const V = toCam.div(dist);
  const surfY = pos.y;
  const uv0 = toUv(pos.xz);
  const du = 1 / world.heights.width;
  const dv = 1 / world.heights.height;
  const h0 = texture(hTex, uv0).r;
  const hL = texture(hTex, uv0.sub(vec2(du, 0))).r;
  const hR = texture(hTex, uv0.add(vec2(du, 0))).r;
  const hU = texture(hTex, uv0.sub(vec2(0, dv))).r;
  const hD = texture(hTex, uv0.add(vec2(0, dv))).r;
  const grad = vec2(hR.sub(hL), hD.sub(hU)).div(2 * e);
  const gradLen = max(length(grad), 0.004);
  const depth0 = surfY.sub(h0);
  const footprint = max(length(fwidth(pos.xz)), 1e-4); // km per pixel

  // refracted view ray: where it meets the bed (one fixed-point step is plenty at these slopes)
  const cosV = clamp(V.y, 0.02, 1);
  const sinT = sqrt(float(1).sub(cosV.mul(cosV))).div(1.333);
  const cosT = sqrt(float(1).sub(sinT.mul(sinT)));
  const away = normalize(vec2(V.x, V.z).negate().add(vec2(1e-5, 0)));
  const bedXZ = pos.xz.add(away.mul(sinT.div(cosT)).mul(max(depth0, 0)));
  const depthB = max(surfY.sub(heightAt(bedXZ)), 0);
  const path = depthB.mul(float(1).add(float(1).div(cosT)));
  const T = exp(lin(P.absorb).negate().mul(path));

  // ------------------------------------------------------------------ variation (two noise fetches)
  // noise texture channels = value noise with 4/8/16/32 cells per tile
  const nLarge = texture(noiseTex, pos.xz.mul(1 / 560).add(vec2(0.13, 0.71))); // ~140/70/35/17 km
  const nSmall = texture(noiseTex, bedXZ.mul(1 / 9.2)); // ~2.3/1.15/0.57/0.29 km, on the bed
  const vN1 = nLarge.g.mul(2).sub(1);
  const vN2 = nLarge.a.mul(2).sub(1);
  const hueN = nLarge.r.mul(2).sub(1);
  const patch = clamp(float(1).add(vN1.mul(0.45 * P.variation)).add(vN2.mul(0.3 * P.variation)), 0.35, 1.8);

  // ------------------------------------------------------------------ waves (LEAN)
```

### 2. `src/water/WaterSystem.ts`

- **原文件链接**: [src/water/WaterSystem.ts](https://github.com/earthwalker17/map-of-middle-earth/blob/main/src/water/WaterSystem.ts) | **筛选评分**: 16 | **显示行数**: 127/127

```ts
import { Mesh, PlaneGeometry, type DataTexture } from 'three/webgpu';
import type { FrameContext, InitContext, System } from '../core/types.ts';
import type { World } from '../world/World.ts';
import type { PoolRecord, ReflectorRecord } from '../landmarks/records.ts';
import { createNoiseTexture, createWaveSlopeTexture } from './waveTexture.ts';
import { createWaterMaterial, waterDebug } from './waterMaterial.ts';
import { buildLakeGeometry, lakeInfos, poolInfos, type LakeInfo } from './lakes.ts';
import { buildRiverGeometry, type RiverStats } from './rivers.ts';
import { LAKE, RIVER, SEA } from './presets.ts';

/**
 * Water v1 — sea, lakes and rivers from one material family (waterMaterial.ts), three draws:
 *  - sea: one plane at sea level (0) over the whole frame; the terrain hides it on land;
 *  - lakes: earcut-triangulated polygons from world.lakes at their manifest levels;
 *  - rivers: one merged ribbon mesh following the carved channels (rivers.ts) — on bake v2 exactly the
 *    baked centrelines at their baked, monotone levels (the bake carved the channel and built the banks;
 *    the HeightField guard keeps landmark stamps off them), on v1 bakes a runtime level estimate.
 * Everything animated reads env.tFx / env.wind in the shader, so evaluate() is stateless.
 */
export class WaterSystem implements System {
  readonly id = 'water';
  sea!: Mesh;
  lakes!: Mesh;
  rivers!: Mesh;
  waveTex!: DataTexture;
  noiseTex!: DataTexture;
  lakeList: LakeInfo[] = [];
  riverStats!: RiverStats;
  /** debug view selector (0 = beauty), see waterMaterial.ts */
  readonly debug = waterDebug;
  private includeStreams = true;
  private heightsVersion = -1;

  private pools: PoolRecord[] = [];
  private reflectors: ReflectorRecord[] = [];

  constructor(private readonly world: World) {}

  /**
   * Landmark still-water pools (world space, from landmarkPools): the Sirannon pool at Moria, the
   * Water at Hobbiton, Henneth Annûn's basin. Call before init. They are triangulated into the lake
   * mesh (earcut at `level`, LAKE preset) — no extra draw; the rivers never see them (they are not
   * lakes of the hydrology).
   */
  setPools(pools: PoolRecord[]): void {
    this.pools = pools.map((p) => ({ ...p, ring: p.ring.map((q) => [q[0], q[1]] as [number, number]) }));
  }

  /**
   * Upright reflection proxies (world space, from landmarkReflectors): statues and rock spires standing in
   * the water, which the reflection march's HeightField cannot see. Call before init (baked into the lake and
   * river shaders as constants).
   */
  setReflectors(reflectors: ReflectorRecord[]): void {
    this.reflectors = reflectors.map((r) => ({ ...r }));
  }

  getPools(): readonly PoolRecord[] {
    return this.pools;
  }

  init(ctx: InitContext): void {
    const { world } = this;
    const spec = world.spec;
    const quality = ctx.quality;
    this.waveTex = createWaveSlopeTexture();
    this.noiseTex = createNoiseTexture();
    const mat = (params: typeof SEA) => createWaterMaterial({ world, waveTex: this.waveTex, noiseTex: this.noiseTex, quality, params, reflectors: this.reflectors });

    const seaGeo = new PlaneGeometry(spec.width, spec.depth, 32, 20);
    seaGeo.rotateX(-Math.PI / 2);
    seaGeo.translate((spec.xMin + spec.xMax) / 2, 0, (spec.zMin + spec.zMax) / 2);
    this.sea = new Mesh(seaGeo, mat(SEA));
    this.sea.name = 'water-sea';
    this.sea.renderOrder = 1;

    this.lakeList = lakeInfos(world);
    this.lakes = new Mesh(buildLakeGeometry([...this.lakeList, ...poolInfos(this.pools)]), mat(LAKE));
    this.lakes.name = 'water-lakes';
    this.lakes.renderOrder = 2;

    this.includeStreams = quality.density >= 0.5;
    this.rivers = new Mesh(this.buildRivers(), mat(RIVER));
    this.rivers.name = 'water-rivers';
    this.rivers.renderOrder = 3;

    for (const m of [this.sea, this.lakes, this.rivers]) {
      m.castShadow = false;
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      ctx.scene.add(m);
    }
  }

  private buildRivers() {
    const r = buildRiverGeometry(this.world, this.lakeList, { includeStreams: this.includeStreams, widthScale: this.world.spec.json.rivers.ribbonScale, marginKm: this.world.spec.json.rivers.ribbonMarginKm });
    this.riverStats = r.stats;
    this.heightsVersion = this.world.heights.texture.version;
    return r.geometry;
  }

  /**
   * Nothing animates on the CPU (waves/flow/foam read env.tFx in the shaders). The only work is a
   * one-off rebuild of the river ribbons when the HeightField stamp layer changed after init
   * (landmark stamps): the ribbons are a pure function of the baked river data and the composite
   * heights, so this stays deterministic and order-independent.
   */
  evaluate(_frame: FrameContext): void {
    if (this.world.heights.texture.version !== this.heightsVersion) {
      const old = this.rivers.geometry;
      this.rivers.geometry = this.buildRivers();
      old.dispose();
    }
  }

  dispose(): void {
    for (const m of [this.sea, this.lakes, this.rivers]) {
      m?.removeFromParent();
      m?.geometry.dispose();
      (m?.material as { dispose?: () => void } | undefined)?.dispose?.();
    }
    this.waveTex?.dispose();
    this.noiseTex?.dispose();
  }
}
```

### 3. `src/environment/sky.ts`

- **原文件链接**: [src/environment/sky.ts](https://github.com/earthwalker17/map-of-middle-earth/blob/main/src/environment/sky.ts) | **筛选评分**: 13 | **显示行数**: 220/467（已截断）

```ts
import { BackSide, Color, Matrix3, Matrix4, Mesh, MeshBasicNodeMaterial, SphereGeometry, Vector3 } from 'three/webgpu';
import { tsl, type TslNode } from '../materials/tsl.ts';
import { env } from '../materials/environment.ts';
import { atmosphere, DECK_FAR_LIFT, DECK_HAZE_CHROMA } from '../materials/atmosphere.ts';
import { celestialPole, type Daylight } from './timeOfDay.ts';
import { HALO_RAY_KM, spillInScatter } from '../emission/spill.ts';

type N = TslNode;

const {
  Fn,
  If,
  acos,
  cameraPosition,
  clamp,
  cos,
  cross,
  dot,
  exp,
  float,
  floor,
  fract,
  fwidth,
  length,
  max,
  min,
  mix,
  mx_noise_float,
  normalize,
  positionWorld,
  pow,
  sin,
  smoothstep,
  sqrt,
  step,
  uniform,
  vec2,
  vec3,
  vec4,
} = tsl;

// Preetham constants (three.js Sky / SkyMesh)
const TOTAL_RAYLEIGH = new Vector3(5.804542996261093e-6, 1.3562911419845635e-5, 3.0265902468824876e-5);
const MIE_CONST = new Vector3(1.8399918514433978e14, 2.7798023919660528e14, 4.0790479543861094e14);
const CUTOFF = 1.6110731556870734;
const STEEPNESS = 1.5;
const EE = 1000;

/** angular radii (radians) — both a little larger than life, as a film would frame them */
const SUN_RADIUS = 0.0082;
const MOON_RADIUS = 0.0118;
/** the sun disc fades out over this ash-deck cover at the camera (atmosphere.eyeDeck) */
const SUN_DECK_HIDE = [0.25, 0.6] as const;

/**
 * Star field (S4: the S3 field read "too dense and crisp"): two lattice layers with these presence
 * densities and gains, magnitude = hash^STAR_MAG_EXP (a steeper power law: few bright stars, a faint
 * crowd), and atmospheric extinction towards the horizon exp(−STAR_EXTINCTION·(1/sin h − 1)).
 */
// (S4 W4-S2: sparser — 0.3 / 0.25 → 0.22 / 0.15)
const STAR_LAYERS: [scale: number, density: number, gain: number, seed: number][] = [
  [95, 0.22, 6, 0],
  [230, 0.15, 2.2, 71.3],
];
const STAR_MAG_EXP = 9;
const STAR_EXTINCTION = 0.12;
/** the overcast dome's virtual ceiling above the eye (km) and its mottling scales (km) */
const OVERCAST_CEILING = 30;
const OVERCAST_SCALES = [28, 9] as const;

/**
 * Haze shoulder: the horizon / in-scatter colour keeps its value up to KNEE (luminance) and rolls
 * off towards LMAX above it — haze towards a low sun glows but never whites out the land.
 */
const HAZE_KNEE = 0.35;
const HAZE_LMAX = 0.85;

const _pole = new Vector3();

/** Reinhard-style shoulder on luminance, hue-preserving: c / (1 + L / lmax). */
function compress(c: N, lmax: number): N {
  return c.div(float(1).add(dot(c, vec3(0.2126, 0.7152, 0.0722)).div(lmax)));
}
const _m4 = new Matrix4();
const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/**
 * Analytic sky: Preetham daylight (ported so it can be evaluated anywhere, e.g. for fog) + a
 * parametric twilight/night layer (blue hour, afterglow, Belt of Venus) + stars, moon and sun disc
 * on the dome, and a softly lit studio void below the horizon for the floating diorama.
 * Every input is a uniform written from SceneState — no wall-clock time anywhere.
 *
 * The horizon and everything below it come from the shared atmosphere's in-scatter LUT, which is
 * this model's CPU mirror (`radianceCPU`): terrain hazed to infinity, the sky at the horizon and
 * the top of the void are one colour, so there is no seam where land meets sky.
 */
export class SkyModel {
  readonly u = {
    betaR: uniform(new Vector3()),
    betaM: uniform(new Vector3()),
    sunE: uniform(0),
    mieG: uniform(0.78),
    gain: uniform(0.12),
    dayWeight: uniform(1),
    twiZenith: uniform(new Color()),
    twiHorizon: uniform(new Color()),
    twiGlow: uniform(new Color()),
    twiBelt: uniform(new Color()),
    glowPower: uniform(3),
    glowHeight: uniform(0.12),
    /** moonlit sky brightening */
    moonSky: uniform(new Color()),
    /** depth (in −sin elevation) at which the haze band has fully become the void */
    voidFalloff: uniform(0.3),
    /** studio void level relative to the horizon haze (time of day) */
    voidLevel: uniform(0.14),
    stars: uniform(0),
    starMatrix: uniform(new Matrix3()),
    sunDisc: uniform(30),
    sunAureole: uniform(1),
    /** wide warm glow around a low sun */
    sunGlow: uniform(0.1),
    moonDisc: uniform(2),
    moonGlow: uniform(0.3),
  };

  turbidity = 3;
  rayleigh = 1.25;
  mieCoefficient = 0.0045;
  /** CPU mirror state of the last update (see radianceCPU) */
  private readonly sunDir = new Vector3(0, 1, 0);

  /** Update the uniforms from the daylight model (CPU, once per evaluate). */
  update(dl: Daylight, sunDir: Vector3, siderealRad: number, moonSky: number): void {
    const u = this.u;
    this.sunDir.copy(sunDir);
    const zen = Math.acos(Math.min(1, Math.max(-1, sunDir.y)));
    u.sunE.value = EE * Math.max(0, 1 - Math.exp(-(CUTOFF - zen) / STEEPNESS));
    this.turbidity = dl.turbidity;
    u.betaR.value.copy(TOTAL_RAYLEIGH).multiplyScalar(this.rayleigh);
    u.betaM.value.copy(MIE_CONST).multiplyScalar(0.434 * 0.2 * this.turbidity * 1e-17 * this.mieCoefficient);
    u.gain.value = dl.skyGain;
    u.dayWeight.value = dl.dayWeight;
    u.twiZenith.value.copy(dl.twiZenith);
    u.twiHorizon.value.copy(dl.twiHorizon);
    u.twiGlow.value.copy(dl.twiGlow);
    u.twiBelt.value.copy(dl.twiBelt);
    u.glowPower.value = dl.glowPower;
    u.glowHeight.value = dl.glowHeight;
    u.moonSky.value.setRGB(0.0045, 0.0075, 0.016).multiplyScalar(moonSky);
    // stars: dimmed by the moonlit sky, hidden under an ash deck (env.deck is set before update)
    u.stars.value = dl.stars * (1 - 0.55 * moonSky) * (1 - env.deck.value);
    u.sunDisc.value = dl.sunDisc;
    u.sunAureole.value = dl.dayWeight;
    u.sunGlow.value = (0.08 + 0.4 * dl.golden) * dl.dayWeight;
    u.moonDisc.value = 0.3 + 0.62 * dl.night;
    u.moonGlow.value = 0.15 + 0.85 * dl.night;
    u.voidLevel.value = dl.voidLevel;
    // stars turn about the celestial pole once per sidereal day
    celestialPole(_pole);
    _m4.makeRotationAxis(_pole, -siderealRad);
    u.starMatrix.value.setFromMatrix4(_m4);
  }

  /**
   * Exact key of every input radianceCPU reads (for the atmosphere's LUT memo): full-precision
   * values (JS number → string round-trips exactly), including the derived Rayleigh / Mie
   * coefficients, so a runtime change to `rayleigh`, `mieCoefficient` or `turbidity` — or any sun
   * direction, however close — never reuses a stale table. Equal key ⇔ identical table.
   */
  radianceKey(): string {
    const u = this.u;
    const v = (x: Vector3) => `${x.x},${x.y},${x.z}`;
    const c = (x: Color) => `${x.r},${x.g},${x.b}`;
    return [v(this.sunDir), v(u.betaR.value), v(u.betaM.value), u.mieG.value, u.sunE.value, u.gain.value, u.dayWeight.value, c(u.twiHorizon.value), c(u.twiGlow.value), c(u.twiBelt.value), u.glowPower.value, c(u.moonSky.value)].join('|');
  }

  /**
   * CPU mirror of the sky's in-scatter for a view direction at or below the horizon: Preetham with
   * the horizon's optical depth but the TRUE sun phase angle (a downward ray toward a low sun
   * still sees the Mie forward lobe, one looking away sees the dimmer, bluer anti-solar air),
   * + the twilight layer and moonlit sky at the horizon, with the haze shoulder. At dir.y = 0 this
   * is exactly the dome's horizon (skyBase), so the LUT, the fog and the dome agree. Call after
   * update().
   */
  radianceCPU(dir: Vector3, out: Color): Color {
    const u = this.u;
    const bR = u.betaR.value;
    const bM = u.betaM.value;
    const g = u.mieG.value;
    const sunE = u.sunE.value;
    const s = this.sunDir;
    // horizon optical length (zenith angle 90°)
    const inv = 1 / (Math.cos(Math.PI / 2) + 0.15 * Math.pow(93.885 - 90, -1.253));
    const br = [bR.x, bR.y, bR.z];
    const bm = [bM.x, bM.y, bM.z];
    const cosTheta = dir.x * s.x + dir.y * s.y + dir.z * s.z;
    const c = cosTheta * 0.5 + 0.5;
    const rPhase = 0.05968310365946075 * (1 + c * c);
    const mPhase = (0.07957747154594767 * (1 - g * g)) / Math.pow(1 - 2 * g * cosTheta + g * g, 1.5);
    const mixF = Math.min(1, Math.max(0, Math.pow(Math.min(2, Math.max(0, 1 - s.y)), 5)));
    const day = [0, 1, 2].map((i) => {
      const Fex = Math.exp(-(br[i] * inv * 8400 + bm[i] * inv * 1250));
      const ratio = (br[i] * rPhase + bm[i] * mPhase) / (br[i] + bm[i]);
      let lin = Math.pow(Math.max(0, sunE * ratio * (1 - Fex)), 1.5);
      lin *= 1 + (Math.sqrt(Math.max(0, sunE * ratio * Fex)) - 1) * mixF;
      return ((lin + Fex * 0.1) * 0.04 + [0, 0.0003, 0.00075][i]) * u.gain.value * u.dayWeight.value;
    });
    // twilight layer at h = 0 in the azimuth of dir
    const dh = Math.hypot(dir.x, dir.z + 1e-5) || 1;
    const sh = Math.hypot(s.x, s.z + 1e-5) || 1;
    const cosAz = Math.max(-1, Math.min(1, (dir.x * s.x + (dir.z + 1e-5) * (s.z + 1e-5)) / (dh * sh)));
    const anti = Math.max(0, -cosAz);
    const beltW = Math.exp(-((0.075 / 0.055) ** 2)) * (anti * 0.7 + 0.3);
    const shadow = 1 - anti * 0.35 * (u.twiBelt.value.r > 0.0001 ? 1 : 0);
    const glowW = Math.pow(Math.max(0, Math.min(1, cosAz * 0.5 + 0.5)), u.glowPower.value);
    const tw = (ch: 'r' | 'g' | 'b') => u.twiHorizon.value[ch] * shadow + u.twiBelt.value[ch] * beltW + u.twiGlow.value[ch] * glowW;
    let r = day[0] + tw('r') + u.moonSky.value.r;
    let gg = day[1] + tw('g') + u.moonSky.value.g;
    let b = day[2] + tw('b') + u.moonSky.value.b;
```

### 4. `src/vegetation/foliageMaterial.ts`

- **原文件链接**: [src/vegetation/foliageMaterial.ts](https://github.com/earthwalker17/map-of-middle-earth/blob/main/src/vegetation/foliageMaterial.ts) | **筛选评分**: 13 | **显示行数**: 220/699（已截断）

```ts
import { MeshStandardNodeMaterial, PhysicalLightingModel, type Data3DTexture } from 'three/webgpu';
import { tsl, type TslNode } from '../materials/tsl.ts';
import { env } from '../materials/environment.ts';
import type { World } from '../world/World.ts';
import { spillIrradiance } from '../emission/spill.ts';
import { Arch, archReach } from './archetypes.ts';
import { RING, RNOM, TRUNK_LIMB, TRUNK_RING, WHOLE } from './clumpGeometry.ts';
import { HERO_TRUNK } from './authored.ts';
import { createFoamTexture, FOAM_PERIOD } from './foamTexture.ts';
import { Kind, KIND_COUNT, LORIEN_TRUNK_K } from './placement.ts';

type N = TslNode;

const {
  Fn,
  If,
  abs,
  attribute,
  cameraViewMatrix,
  clamp,
  cos,
  cross,
  diffuseColor,
  dot,
  float,
  floor,
  fract,
  hash,
  int,
  length,
  max,
  min,
  mix,
  normalView,
  normalize,
  output,
  positionViewDirection,
  positionWorld,
  pow,
  select,
  sin,
  smoothstep,
  texture,
  texture3D,
  uint,
  uniform,
  uniformArray,
  varying,
  vec2,
  vec3,
  vec4,
} = tsl;

/** Emission spill on the foliage (P4; inert until W2-D fills spill.ts). */
const SPILL_ON = true;
/**
 * Single-tree hemisphere / ground-bounce fill through the emissive (S4 W2-C, OFF): in the fix round's
 * renders neither this emissive term (even a flat magenta) nor the lighting model's skyFill addition
 * changed a single pixel, while an albedo change did — the foliage's additive paths need a look before
 * this (and the spill on foliage) can do anything. The shaded trees are lifted through the albedo / AO
 * instead (treeF below).
 */
const TREE_FILL_ON = false;

/** Per-kind shader parameters, indexed by `Kind`. */
function perKind(values: Partial<Record<Kind, number>>, fallback: number): N {
  const arr: number[] = [];
  for (let k = 0; k < KIND_COUNT; k++) arr.push(values[k as Kind] ?? fallback);
  return uniformArray(arr, 'float');
}

/** float kind node == K (kinds travel as floats; avoids int/float literal mixing in WGSL) */
function kindIs(kindNode: N, k: number): N {
  return abs(kindNode.sub(k)).lessThan(0.5);
}

/** sRGB hex → linear vec3 constant */
function srgb(hex: number): N {
  const c = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return vec3(c((hex >> 16) & 255), c((hex >> 8) & 255), c(hex & 255));
}

/**
 * Foliage lighting: a soft "wrap" diffuse (light bleeding round the clump — the soft,
 * subsurface-like read of foam clump foliage) and view-dependent back-translucency so crowns glow
 * when back-lit at golden hour. No microfacet specular: a leaf mass is a matte scatterer, and
 * Fresnel sheen on thousands of bump normals turned the canopy chalky. Every direct term uses the
 * shadowed light colour, so canopies in a mountain's shadow stay dark. Indirect (hemisphere)
 * light comes from the inherited physical model, plus a per-kind sky fill (a leaf mass transmits
 * and multiply-scatters the sky light, so a shaded canopy never crushes to black at golden hour,
 * dawn or night), both attenuated by `aoNode`.
 */
class FoliageLightingModel extends PhysicalLightingModel {
  constructor(private readonly foliage: FoliageNodeMaterial) {
    super();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  override direct(input: any): void {
    const { lightDirection, lightColor, reflectedLight } = input;
    const m = this.foliage;
    const nl = normalView.dot(lightDirection);
    const w = m.wrapNode;
    const wrapped = nl.add(w).div(w.add(1)).clamp();
    reflectedLight.directDiffuse.addAssign(wrapped.mul(lightColor).mul(diffuseColor.rgb).mul(1 / Math.PI));

    const scatter = normalize(lightDirection.add(normalView.mul(m.transDistortionNode)));
    const back = pow(positionViewDirection.dot(scatter.negate()).clamp(), m.transPowerNode);
    const rim = float(1).sub(normalView.dot(positionViewDirection).clamp()).mul(0.75).add(0.25);
    reflectedLight.directDiffuse.addAssign(back.mul(rim).mul(m.transColorNode).mul(lightColor));

    // glossy evergreen leaves (holly): a tight sheen speckled by the bumped leaf-cluster normals
    // (only on faces turned to the light: a grazing back-light's half-vector can lie near a face turned away)
    const H = normalize(lightDirection.add(positionViewDirection));
    const spec = pow(normalView.dot(H).clamp(), 28).mul(nl.clamp()).mul(m.glossNode);
    reflectedLight.directSpecular.addAssign(spec.mul(lightColor));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  override indirectDiffuse(builder: any): void {
    super.indirectDiffuse(builder);
    const { irradiance, reflectedLight } = builder.context;
    reflectedLight.indirectDiffuse.addAssign(irradiance.mul(diffuseColor.rgb).mul(this.foliage.skyFillNode).mul(1 / Math.PI));
  }
}

export class FoliageNodeMaterial extends MeshStandardNodeMaterial {
  /** wrap-diffuse amount w in (N·L + w) / (1 + w) */
  wrapNode: N = float(0.45);
  /** translucency colour (already multiplied by strength) */
  transColorNode: N = vec3(0);
  transDistortionNode: N = float(0.35);
  transPowerNode: N = float(4);
  /** extra hemisphere (sky + ground bounce) response of the leaf mass, × albedo */
  skyFillNode: N = float(0);
  /** glossy-leaf sheen strength (holly; 0 = matte leaf mass) */
  glossNode: N = float(0);
  /**
   * Foliage albedo. Deliberately NOT `colorNode`: the renderer folds `colorNode.a` into the
   * shadow-pass fragment shader, which dragged the whole micro-structure graph into every
   * shadow-map texel. Assigned in setupDiffuseColor instead.
   */
  albedoNode: N = vec3(0.1);

  override setupDiffuseColor(): void {
    diffuseColor.assign(vec4(this.albedoNode, 1));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  override setupLightingModel(): any {
    return new FoliageLightingModel(this);
  }
}

export interface FoliageMaterialParts {
  material: FoliageNodeMaterial;
  /** screen pixels per km at 1 km distance (viewportHeight / (2 tan(fov/2))) — set per frame */
  pxPerKm: { value: number };
  /** per-kind tuning arrays (uniform arrays; edit `.array[kind]` for live look-dev) */
  kindParams: Record<'trans' | 'glow' | 'grain' | 'dens' | 'fill' | 'tone' | 'hue', { array: number[] }>;
}

/** Feature switches (quality tier / perf experiments; defaults are the production look). */
export interface FoliageOptions {
  /**
   * fragment micro structure: foam-clump texture taps (0 = none, 1 = clumps, 2 = clumps + fine
   * porosity). The preview tier uses 1, stills and film 2.
   */
  microTaps?: 0 | 1 | 2;
  /** emission spill on the leaves (review / final; the preview tier leaves it out of the graph) */
  spill?: boolean;
  /** shared foam texture (built once per system; created here when omitted) */
  foam?: Data3DTexture;
}

/**
 * Foliage material family (all trees, hedges and forest canopy in the project).
 *
 * Instances are drawn with a plain InstancedBufferGeometry (clumpGeometry.ts — a cluster of seven
 * sub-crowns): `iA` = (x, z, hr, vr), `iB` = (trunk, kind*8 + yaw, aspect, spread + 2·gapQ),
 * `iC` = sRGB albedo + sub-crown height variation (unorm8x4). The vertex stage lays the cluster
 * out per instance — each sub-crown gets a hashed size, height, offset and tone, and is dropped
 * with probability gap (canopy gaps, broken hedges) — scales, rotates, sits it on the HeightField
 * texture (always consistent with the terrain, stamps included) and sways it with `env.tFx`. The
 * fragment stage adds the clump micro structure from a precomputed tileable 3D foam field (one tap
 * per scale, faded out by screen size), crown-scale self shadowing and per-kind tone.
 */
export function createFoliageMaterial(world: World, opts: FoliageOptions = {}): FoliageMaterialParts {
  const taps = opts.microTaps ?? 2;
  const spec = world.spec;
  const hTex = world.heights.texture;
  const pxPerKm = uniform(1000);

  const iA = attribute('iA', 'vec4');
  const iB = attribute('iB', 'vec4');
  const iC = attribute('iC', 'vec4');
  const lp = attribute('position', 'vec3');
  const ln = attribute('normal', 'vec3');
  const sub = attribute('sub', 'vec4');
  const meta = attribute('clumpMeta', 'vec3');
  const part = meta.x;
  const cavity = meta.y;
  const relief = meta.z;

  const kind = floor(iB.y.div(8));
  const yaw = iB.y.sub(kind.mul(8));
  const seed = fract(yaw.mul(7.31).add(iA.x.mul(0.0137)).add(iA.y.mul(0.0071)));
  const ik = int(kind).toVar();
  const hr = iA.z;
  const vr = iA.w;
  const trunk = iB.x;
  const aspect = iB.z;
  // shape field: spread + 2·gapQ + 128·arch (placement.ts; archetypes.ts)
  const archF = floor(iB.w.div(128));
  const shapeLo = iB.w.sub(archF.mul(128));
  const gapQ = floor(shapeLo.div(2));
  const spread = shapeLo.sub(gapQ.mul(2));
```

### 5. `src/camera/shots.ts`

- **原文件链接**: [src/camera/shots.ts](https://github.com/earthwalker17/map-of-middle-earth/blob/main/src/camera/shots.ts) | **筛选评分**: 12 | **显示行数**: 58/58

```ts
import type { CameraState } from '../core/types.ts';
import type { ShotSpec } from '../core/Timeline.ts';
import type { World } from '../world/World.ts';

export interface OrbitSpec {
  place?: string;
  /** ME-GIS km [x, y] */
  targetKm?: [number, number];
  distanceKm: number;
  elevationDeg: number;
  /** compass direction from target to camera (0 = north, 90 = east, 180 = south) */
  azimuthDeg: number;
  fov?: number;
  /** extra height of the look-at point above ground */
  lift?: number;
  /** aim offset from the place / target, ME-GIS km [east, north] (off-centre framing, rule of thirds) */
  aimKm?: [number, number];
  /** camera roll around the view axis, degrees */
  roll?: number;
}

export type ShotCamera = CameraState | { orbit: OrbitSpec };

export interface ShotSpecInput extends Omit<ShotSpec, 'camera'> {
  camera: ShotCamera;
}

export function orbitCamera(world: World, o: OrbitSpec): CameraState {
  let x: number;
  let z: number;
  if (o.place) {
    const p = world.place(o.place);
    x = p.x;
    z = p.z;
  } else if (o.targetKm) {
    [x, z] = world.spec.kmToWorld(o.targetKm[0], o.targetKm[1]);
  } else throw new Error('orbit needs place or targetKm');
  if (o.aimKm) {
    x += o.aimKm[0];
    z -= o.aimKm[1];
  }
  const ty = Math.max(0, world.heights.sample(x, z)) + (o.lift ?? 0);
  const el = (o.elevationDeg * Math.PI) / 180;
  const az = (o.azimuthDeg * Math.PI) / 180;
  const hd = o.distanceKm * Math.cos(el);
  return {
    position: [x + Math.sin(az) * hd, ty + o.distanceKm * Math.sin(el), z - Math.cos(az) * hd],
    target: [x, ty, z],
    fov: o.fov ?? 35,
    ...(o.roll ? { roll: o.roll } : {}),
  };
}

export function resolveShot(world: World, s: ShotSpecInput): ShotSpec {
  const cam = 'orbit' in s.camera ? orbitCamera(world, s.camera.orbit) : s.camera;
  return { ...s, camera: cam };
}
```

### 6. `src/water/lakes.ts`

- **原文件链接**: [src/water/lakes.ts](https://github.com/earthwalker17/map-of-middle-earth/blob/main/src/water/lakes.ts) | **筛选评分**: 12 | **显示行数**: 195/195

```ts
import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Uint32BufferAttribute, Vector2 } from 'three/webgpu';
import type { World } from '../world/World.ts';
import type { PoolRecord } from '../landmarks/records.ts';

export interface LakeInfo {
  key: string;
  name: string | null;
  /** surface level, world units (the baked terrain is flattened below it) */
  level: number;
  /** open ring in world [x, z] */
  ring: [number, number][];
  bbox: [number, number, number, number];
}

/** Lakes with a known level (manifest first, then lakes.json). Lakes without one are skipped. */
export function lakeInfos(world: World): LakeInfo[] {
  const levels = new Map(world.spec.manifest.lakes.map((l) => [l.key, l.level]));
  const out: LakeInfo[] = [];
  for (const l of world.lakes) {
    const level = levels.get(l.key) ?? l.level;
    if (level === null || level === undefined || !Number.isFinite(level)) continue;
    const ring = l.ring.slice();
    const [fx, fz] = ring[0];
    const [lx, lz] = ring[ring.length - 1];
    if (Math.hypot(fx - lx, fz - lz) < 1e-6) ring.pop();
    if (ring.length < 3) continue;
    let x0 = Infinity;
    let z0 = Infinity;
    let x1 = -Infinity;
    let z1 = -Infinity;
    for (const [x, z] of ring) {
      x0 = Math.min(x0, x);
      z0 = Math.min(z0, z);
      x1 = Math.max(x1, x);
      z1 = Math.max(z1, z);
    }
    out.push({ key: l.key, name: l.name, level, ring, bbox: [x0, z0, x1, z1] });
  }
  return out;
}

/**
 * Landmark pools (world space) as lake polygons for the lake mesh: the ring is opened (a repeated
 * closing point dropped), degenerate rings are skipped. Keys are `pool:<landmark>:<index>`.
 */
export function poolInfos(pools: readonly PoolRecord[]): LakeInfo[] {
  const out: LakeInfo[] = [];
  pools.forEach((p, i) => {
    const ring = p.ring.map(([x, z]) => [x, z] as [number, number]);
    if (ring.length > 1 && Math.hypot(ring[0][0] - ring[ring.length - 1][0], ring[0][1] - ring[ring.length - 1][1]) < 1e-6) ring.pop();
    if (ring.length < 3 || !Number.isFinite(p.level)) return;
    const xs = ring.map((q) => q[0]);
    const zs = ring.map((q) => q[1]);
    out.push({ key: `pool:${p.landmark}:${i}`, name: null, level: p.level, ring, bbox: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] });
  });
  return out;
}

/** Distance from (x, z) to a lake's shore ring (negative inside). */
export function lakeSignedDistance(lake: LakeInfo, x: number, z: number): number {
  const r = lake.ring;
  let best = Infinity;
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, az] = r[j];
    const [bx, bz] = r[i];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    const ex = bx - ax;
    const ez = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
    best = Math.min(best, Math.hypot(x - (ax + ex * t), z - (az + ez * t)));
  }
  return inside ? -best : best;
}

/** The lake (if any) whose shore is within `radius` km of (x, z) or which contains it. */
export function lakeNear(lakes: LakeInfo[], x: number, z: number, radius: number): LakeInfo | null {
  let best: LakeInfo | null = null;
  let bd = radius;
  for (const l of lakes) {
    const [x0, z0, x1, z1] = l.bbox;
    if (x < x0 - radius || x > x1 + radius || z < z0 - radius || z > z1 + radius) continue;
    const d = lakeSignedDistance(l, x, z);
    if (d <= bd) {
      bd = d;
      best = l;
    }
  }
  return best;
}

/** Push triangle (a, b, c) with an upward (+Y) facing winding. */
export function pushUpTri(idx: number[], pos: ArrayLike<number>, a: number, b: number, c: number): void {
  const ax = pos[a * 3];
  const az = pos[a * 3 + 2];
  const bx = pos[b * 3] - ax;
  const bz = pos[b * 3 + 2] - az;
  const cx = pos[c * 3] - ax;
  const cz = pos[c * 3 + 2] - az;
  // (b − a) × (c − a) · ŷ = bz·cx − bx·cz
  if (bz * cx - bx * cz >= 0) idx.push(a, b, c);
  else idx.push(a, c, b);
}

/**
 * S4 W4-S1 (the lake-town-close black shelf): a baked lake's surface reaches this far (km) beyond its
 * ring. The ring is the coarse ME-GIS polygon (the Long Lake: 34 points, 3–5 km chords) and the bake's
 * flattened lake bed does not follow it: between a chord and the true shore the bed lies below the lake
 * level with no water over it, painted the dark channel colour by the terrain (a hard-edged black
 * polygon in the lake-town-close foreground, and a straight seam where the Forest River's ribbon ran over
 * it). The skirt covers that strip; the lake material's baked-mask fade and waterline anti-aliasing cut
 * the true shore, and its alpha test keeps the invisible rest (over land, outflow valleys below the level)
 * out of the depth buffer.
 */
export const LAKE_SKIRT_KM = 1.2;

/** Push a skirt band `width` km outside an open ring at `level` (mitred offset, capped at concave folds). */
function pushSkirt(ring: [number, number][], level: number, width: number, pos: number[], idx: number[], pool: number[]): void {
  const n = ring.length;
  if (n < 3 || width <= 0) return;
  let a2 = 0;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % n];
    a2 += x0 * z1 - x1 * z0;
  }
  // outward unit normal of the edge i → i+1 (shoelace orientation of the (x, z) polygon)
  const sgn = a2 > 0 ? 1 : -1;
  const edgeN = (i: number): [number, number] => {
    const [x0, z0] = ring[i];
    const [x1, z1] = ring[(i + 1) % n];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const L = Math.hypot(dx, dz) || 1;
    return [(sgn * dz) / L, (-sgn * dx) / L];
  };
  const base = pos.length / 3;
  for (let i = 0; i < n; i++) {
    const na = edgeN((i - 1 + n) % n);
    const nb = edgeN(i);
    let mx = na[0] + nb[0];
    let mz = na[1] + nb[1];
    const ml = Math.hypot(mx, mz);
    if (ml < 1e-6) {
      mx = nb[0];
      mz = nb[1];
    } else {
      mx /= ml;
      mz /= ml;
    }
    // mitre length 1 / cos(half the turn), capped (sharp corners)
    const k = width / Math.max(0.4, mx * nb[0] + mz * nb[1]);
    const [x, z] = ring[i];
    pos.push(x, level, z, x + mx * k, level, z + mz * k);
    pool.push(0, 0);
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ri = base + 2 * i;
    const rj = base + 2 * j;
    pushUpTri(idx, pos, ri, rj, rj + 1);
    pushUpTri(idx, pos, ri, rj + 1, ri + 1);
  }
}

/**
 * All lakes as one flat, earcut-triangulated mesh (each polygon at its own level). `waterPool` is 1 on
 * landmark pools (keys `pool:…`), 0 on baked lakes: the lake material fades baked lakes by the baked
 * lake mask, pools only by their waterline. Baked lakes get a skirt of LAKE_SKIRT_KM beyond the ring.
 */
export function buildLakeGeometry(lakes: LakeInfo[], skirtKm = LAKE_SKIRT_KM): BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const pool: number[] = [];
  for (const l of lakes) {
    const base = pos.length / 3;
    const contour = l.ring.map(([x, z]) => new Vector2(x, z));
    const isPool = l.key.startsWith('pool:') ? 1 : 0;
    for (const [x, z] of l.ring) {
      pos.push(x, l.level, z);
      pool.push(isPool);
    }
    const tris = ShapeUtils.triangulateShape(contour, []);
    for (const [a, b, c] of tris) pushUpTri(idx, pos, base + a, base + b, base + c);
    if (!isPool) pushSkirt(l.ring, l.level, skirtKm, pos, idx, pool);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('waterPool', new Float32BufferAttribute(pool, 1));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  g.computeBoundingBox();
  return g;
}
```

