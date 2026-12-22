# jasonsturges/three-low-poly

- **来源类型**: 扩展检索 (tiltshift_lowpoly)
- **仓库 URL**: https://github.com/jasonsturges/three-low-poly
- **在线 Demo**: https://jasonsturges.com/three-low-poly/
- **Stars**: 63
- **最近更新**: 2026-10-17T07:07:46Z
- **License**: ISC
- **所属维度**: 光影
- **核心视觉亮点**: 暖调半球光/柔和或接触阴影
- **推荐复用方式**: 提取打光色温、阴影软度及核心渲染器参数作为场景模板复用
- **美学过滤评分**: 2 (美学评分 2 (>=2))
- **仓库描述**: Low poly modeling for Three.js
- **Topics**: 3d, low-poly, modeling, models, npm, package, threejs
- **技术特征标签**: `shadowMap`
- **提取色值常量**: `0xFFB347` `0xD9CDB2` `0x2B2622` `0x0A0B10` `#171A1F` `#FFB45A` `#D9CDB2` `0xB8BCC4` `0x07070B` `#FFB347`

## 自动技术要点摘要

- 阴影与色调映射：shadowMap
- 色板常量示例：0xFFB347, 0xD9CDB2, 0x2B2622, 0x0A0B10, #171A1F, #FFB45A

## README 摘要

Procedural tooling and parametric modeling for Three.js) _Example Library scene_ See the example gallery for the full catalog of geometry, factory, reference, and studies. Everything follows the same shape you already know from Three.js: construct with an options object, add i...

## 核心源码片段（共提取 10 个文件）

### 1. `src/factory/lighting/VotiveRack.ts`

- **原文件链接**: [src/factory/lighting/VotiveRack.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/factory/lighting/VotiveRack.ts) | **筛选评分**: 14 | **显示行数**: 220/380（已截断）

````ts
import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  Color,
  ColorRepresentation,
  CylinderGeometry,
  DataTexture,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { instancedBufferAttribute, instancedDynamicBufferAttribute, texture } from "three/tsl";
import { SpriteNodeMaterial } from "three/webgpu";
import { flameFlicker } from "../../effects/FlameFlickerEffect";
import { glowFalloffTexture } from "../../effects/GlowHalo";
import { createRandom } from "../../utils/Random";

export interface VotiveRackOptions {
  /** Seed for a reproducible layout. Omit for a different rack every run. */
  seed?: number;
  /** Shelves, bottom to top. Defaults to `4`. */
  rows?: number;
  /** Cups per shelf. Defaults to `8`. */
  columns?: number;
  /** Overall width of the frame. Defaults to `2.2`. */
  width?: number;
  /** Vertical rise per shelf. Defaults to `0.28`. */
  rowRise?: number;
  /**
   * Depth offset per shelf, so upper rows sit back. Defaults to `0.18`.
   *
   * The lowest shelf is the nearest to `+Z` and each row above steps away — stadium seating, so no row hides
   * behind the one in front. The rack stays centered on `z = 0` whatever the row count.
   */
  rowDepth?: number;
  /** Height of the lowest shelf. Defaults to `0.55`. */
  baseHeight?: number;
  /**
   * Fraction of cups holding a candle at all. Defaults to `0.9` — a rack in use has gaps.
   *
   * This is the first step of a **presence cascade**: a cup may be empty; a candle may be spent; only
   * what survives both is lit. Absence is the one thing a per-instance value cannot express, so it is
   * expressed by not allocating the instance.
   */
  density?: number;
  /** Fraction of *present* candles that are lit. Defaults to `0.72`. */
  litFraction?: number;
  /** Shortest candle. Defaults to `0.055`. */
  candleHeightMin?: number;
  /** Tallest candle. Defaults to `0.185`. */
  candleHeightMax?: number;
  /** Flame and glow tint. Defaults to `0xffb347`. */
  color?: ColorRepresentation;
  /** Wax color. Defaults to `0xd9cdb2`. */
  waxColor?: ColorRepresentation;
  /** Iron color. Defaults to `0x2b2622`. */
  ironColor?: ColorRepresentation;
  /** Halo card size in world units. Defaults to `0.48`. */
  glowSize?: number;
  /** Halo opacity at flicker peak. Defaults to `0.42`. */
  glowOpacity?: number;
  /**
   * Intensity of the rack's single {@link PointLight}. Defaults to `0`, which omits the light entirely —
   * the flames are unlit emissive geometry and the halos are additive, so the rack reads as a light
   * source while costing no light budget at all.
   *
   * Lights are a fixed budget capped independently of geometry; a hundred votives must never mean a
   * hundred lights. When set, one light serves the whole rack and its intensity follows the *mean* of
   * every fake flame, so it brightens when many happen to flare rather than tracking any one.
   */
  intensity?: number;
  /**
   * Supply a halo falloff instead of the library's canonical ramp — build one with
   * {@link createRadialGradientTexture} if you want different stops or easing.
   *
   * Deliberately a *texture* rather than stops-and-easing options: one ramp shared by the whole rack is
   * what keeps a large population cheap, and a per-asset easing dial would let a rack drift visually
   * away from a single {@link GlowHalo} standing beside it. The caller owns and disposes what it passes.
   */
  haloMap?: DataTexture;
  /** Override the iron material. */
  ironMaterial?: Material;
  /** Override the wax material. */
  waxMaterial?: Material;
}

interface Placement {
  x: number;
  y: number;
  z: number;
  height: number;
  phase: number;
  lit: boolean;
}

/**
 * A tiered rack of votive candles — tens or hundreds of them, in **four draw calls**.
 *
 * Whatever the population, the rack draws: one merged iron frame, one wax batch, one flame batch, one
 * halo batch. Raising the count multiplies triangles, not draws.
 *
 * **Per-instance variety without per-instance objects.** Candle heights vary, some cups are empty, some
 * candles are spent, and every flame flickers on its own phase — all of it carried in instance matrices
 * and instanced attributes rather than in separate `Mesh`es.
 *
 * The **presence cascade** (`density` → `litFraction`) is why the three batches have three different
 * counts: every present candle gets wax, only lit ones get a flame and a halo. Absence cannot be a
 * per-instance value, so the batches are sized to the survivors.
 *
 * **Per-candle flicker with one shared material** works because the halo blending is additive: folding
 * the flicker factor into per-instance *color* is mathematically identical to scaling opacity, so a
 * single material serves N independently guttering halos.
 *
 * > **Requires `WebGPURenderer`.** Screen-aligned instancing needs a node material
 * > (`SpriteNodeMaterial`) to build each halo's quad in the vertex shader. A single {@link GlowHalo} is
 * > renderer-agnostic; a *batch* of them is not.
 *
 * @example
 * ```typescript
 * const rack = new VotiveRack({ seed: 7, rows: 5, columns: 12, intensity: 1.4 });
 * scene.add(rack);
 *
 * function animate(elapsed: number) {
 *   rack.update(elapsed);
 *   renderer.render(scene, camera);
 * }
 * ```
 *
 * Call {@link dispose} when removing the rack.
 */
export class VotiveRack extends Group {
  /** Every present candle. */
  readonly waxInstances: InstancedMesh;
  /** Only the lit ones. */
  readonly flameInstances: InstancedMesh;
  /** Only the lit ones — screen-aligned, one draw call. */
  readonly haloInstances: InstancedMesh;
  /** The rack's single light, when `intensity > 0`. */
  readonly light?: PointLight;

  readonly #placements: Placement[];
  readonly #lit: Placement[];
  readonly #materials: Material[] = [];
  readonly #geometries: BufferGeometry[] = [];
  readonly #haloScales: Float32Array;
  readonly #haloColors: Float32Array;
  readonly #haloScaleAttribute: InstancedBufferAttribute;
  readonly #haloColorAttribute: InstancedBufferAttribute;
  readonly #tint: Color;
  readonly #glowSize: number;
  readonly #peakIntensity: number;
  readonly #dummy = new Object3D();

  constructor({
    seed,
    rows = 4,
    columns = 8,
    width = 2.2,
    rowRise = 0.28,
    rowDepth = 0.18,
    baseHeight = 0.55,
    density = 0.9,
    litFraction = 0.72,
    candleHeightMin = 0.055,
    candleHeightMax = 0.185,
    color = 0xffb347,
    waxColor = 0xd9cdb2,
    ironColor = 0x2b2622,
    glowSize = 0.48,
    glowOpacity = 0.42,
    intensity = 0,
    haloMap,
    ironMaterial,
    waxMaterial,
  }: VotiveRackOptions = {}) {
    super();

    const source = createRandom(seed);
    this.#tint = new Color(color);
    this.#glowSize = glowSize;
    this.#peakIntensity = intensity;

    // --- iron frame: merged, so the whole fixture is one draw call ------------
    const iron = ironMaterial ?? new MeshStandardMaterial({ color: new Color(ironColor), flatShading: true });
    this.#materials.push(iron);

    const topY = baseHeight + (rows - 1) * rowRise;

    // Z of a shelf, centered so the rack still straddles z=0 whatever the row count. Row 0 is the LOWEST shelf
    // and sits FORWARD; each row above steps back by `rowDepth` — stadium seating, so every candle is visible
    // and reachable over the row in front of it. Shared by the frame and the candle placement below: the two
    // must agree exactly, since the candles stand on these shelves.
    const shelfZ = (row: number) => ((rows - 1) / 2 - row) * rowDepth;

    const frameParts: BufferGeometry[] = [];
    for (const x of [-width / 2, width / 2]) {
      frameParts.push(new CylinderGeometry(0.045, 0.045, topY, 6).translate(x, topY / 2, 0));
    }
    frameParts.push(new BoxGeometry(width + 0.16, 0.065, 0.065).translate(0, topY, 0));
    for (let row = 0; row < rows; row++) {
      const y = baseHeight + row * rowRise;
      frameParts.push(new BoxGeometry(width + 0.1, 0.045, 0.25).translate(0, y, shelfZ(row)));
    }
    const frameGeometry = mergeGeometries(frameParts, false) as BufferGeometry;
    frameParts.forEach((part) => part.dispose());
    this.#geometries.push(frameGeometry);
    const frame = new Mesh(frameGeometry, iron);
    frame.castShadow = true;
    this.add(frame);
````

### 2. `src/geometry/lighting/barBetween.ts`

- **原文件链接**: [src/geometry/lighting/barBetween.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/geometry/lighting/barBetween.ts) | **筛选评分**: 14 | **显示行数**: 14/14

```ts
import { BoxGeometry, Quaternion, Vector3 } from "three";

const Y_AXIS = new Vector3(0, 1, 0);

/** Thin box aligned between two points — for open iron lantern cages. */
export function barBetween(from: Vector3, to: Vector3, thickness: number): BoxGeometry {
  const direction = to.clone().sub(from);
  const length = direction.length();
  const geometry = new BoxGeometry(thickness, length, thickness);
  geometry.applyQuaternion(new Quaternion().setFromUnitVectors(Y_AXIS, direction.normalize()));
  const midpoint = from.clone().add(to).multiplyScalar(0.5);
  geometry.translate(midpoint.x, midpoint.y, midpoint.z);
  return geometry;
}
```

### 3. `src/geometry/lighting/CoachLanternGeometry.ts`

- **原文件链接**: [src/geometry/lighting/CoachLanternGeometry.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/geometry/lighting/CoachLanternGeometry.ts) | **筛选评分**: 14 | **显示行数**: 220/406（已截断）

````ts
import { BufferGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { linePath } from "../../modeling/paths/LinePath";
import { circleProfile } from "../../modeling/profiles/Profiles";
import { miterFrames } from "../../modeling/surfaces/MiterFrames";
import { sweep } from "../../modeling/surfaces/Sweep";
import { createGeometryBuffers, pushQuad, toBufferGeometry, type Vec3 } from "../../modeling/mesh/GeometryBuffers";

const UP = /*@__PURE__*/ new Vector3(0, 1, 0);
/** The cage's own axis — the glass panes face ±X and ±Z, so a square bar squares up to this. */
const CAGE_AXIS = /*@__PURE__*/ new Vector3(1, 0, 0);

export interface CoachLanternGeometryOptions {
  /** Distance from the hang point down to the top of the cage. Defaults to `0.42`. */
  drop?: number;
  /** Half-width of the cage at its base. Defaults to `0.15`. */
  width?: number;
  /** Cage height, cap underside to floor plate. Defaults to `0.4`. */
  height?: number;
  /**
   * How far the cage narrows toward the top, as a fraction of `width`. Defaults to `0.72`.
   *
   * `1` gives straight sides; smaller values rake the posts inward, which is what reads as a coach
   * lantern rather than a box.
   */
  taper?: number;
  /** Post bar radius. Defaults to `0.015`. */
  barWidth?: number;
  /** Pyramidal cap height. Defaults to `0.15`. */
  capHeight?: number;
  /**
   * Pyramid cap size as a multiple of the **roof plate**. Defaults to `1.4`.
   *
   * Measured against the plate rather than `width` so the two are directly comparable, which makes `1` the
   * boundary between the lantern's two roof styles:
   *
   * - **above `1`** — the cap oversails the plate and reads as a **roof** over the whole lantern. The plate
   *   vanishes beneath it, and a consumer need not know it is there.
   * - **below `1`** — the cap sits inset on a flat roof and reads as a centered **gable**. This is the
   *   country-lantern look.
   *
   * The cap always stands *on* the plate, so it cannot intersect or pass through it at any value.
   */
  capSpread?: number;
  /**
   * Roof plate size as a multiple of the cage's **top** corner distance. Defaults to `1.05` — just proud of
   * the top corners, so the plate closes the cage rather than leaving a gap you can see through.
   *
   * Measured at the top so it tracks {@link CoachLanternGeometryOptions.taper} automatically and does not
   * need re-tuning whenever the cage is re-raked.
   */
  roofSpread?: number;
  /** Roof plate thickness as a multiple of `barWidth`. Defaults to `2`. */
  roofThickness?: number;
  /** The ring at the hang point that a chain or hook passes through. Defaults to `true`. */
  bail?: boolean;
  /**
   * Bail ring radius as a multiple of `barWidth`. Defaults to `3`.
   *
   * This is what a chain or hook has to fit through, so it is the one dimension a consumer may need to match
   * against something else. Raising it also lowers the cap, since the rod starts below the ring.
   */
  bailRadius?: number;
  /** Bail wire thickness as a multiple of `barWidth`. Defaults to `0.8` — slightly lighter than the bars. */
  bailThickness?: number;
  /**
   * Segments around the bail's ring — its roundness. Defaults to `10`. Minimum `3`.
   *
   * **The bail is the only round part of this geometry**, so it is the only place a segment count changes
   * anything. The cap, roof plate, and floor plate are 4-sided because 4 *is* the square they are meant to
   * be, not because they are coarse approximations of a circle.
   */
  bailSegments?: number;
  /** Sides on the bail's wire cross-section. Defaults to `6`. Minimum `3`. */
  bailSides?: number;
  /**
   * Floor plate size, as a multiple of the distance from center to the cage's bottom corners.
   * Defaults to `1.15` — just proud of the posts, so the plate closes the cage rather than leaving a
   * gap you can see the interior through.
   *
   * `1` lands exactly on the corner centerlines (the bars' outer halves stay proud). Raise past `1.3`
   * for a plate that oversails the cage like a country lantern's tray.
   */
  plateSpread?: number;
  /**
   * Floor plate thickness as a multiple of `barWidth`. Defaults to `2`, matching
   * {@link CoachLanternGeometryOptions.roofThickness}.
   *
   * The plate **stacks below** the lower rail, mirroring the roof plate stacking above the upper rail, so no
   * thickness can bury the cage — both plates sit outside it and the frame stays fully visible. Thickening
   * this one grows it downward and leaves the candle where it is.
   */
  plateThickness?: number;
  /** The dropped spike beneath the floor plate. Defaults to `true`. */
  finial?: boolean;
  /** A candle standing on the floor plate. Defaults to `true`. */
  candle?: boolean;
  /** Candle height as a fraction of `height`. Defaults to `0.5`. */
  candleHeight?: number;
}

/**
 * Wrought-iron coach lantern — a tapered four-sided cage under a pyramidal cap, glazed on all four
 * faces, with a candle standing on the floor plate.
 *
 * Material groups: `0` iron (bail, rod, cap, roof plate, posts, rails, floor plate, finial), `1` glass
 * (four panes), `2` wax (the candle). Group `2` is absent when `candle` is `false`.
 *
 * Local frame: **origin at the hang point** — the topmost metal of the bail, so the lantern hangs into −Y
 * and `drop` lengthens the rod without moving where it attaches. That is the point a consumer positions
 * against a ceiling or a bracket, and it is also the natural pivot if the lantern swings.
 *
 * {@link wickY} is where a flame, glow, and light belong. The flame is deliberately **not** part of this
 * geometry: welded into the vertices it could not move, and a flame that cannot move is not a flame.
 * Position it at `wickY` and let it pivot there.
 *
 * @example
 * ```typescript
 * const lantern = new Mesh(new CoachLanternGeometry({ drop: 0.6 }), [iron, glass, wax]);
 * ```
 */
export class CoachLanternGeometry extends BufferGeometry {
  readonly drop: number;
  readonly width: number;
  readonly height: number;
  /**
   * Y of the cage top — the upper rail's centerline. The roof plate rests on that rail and the pyramid cap
   * rests on the plate, so both sit *above* this.
   */
  readonly capY: number;
  /** Y of the cage bottom — the lower rail's centerline, and the floor plate's centerline. */
  readonly baseY: number;
  /**
   * Y of the floor plate's upper face — the surface the candle stands on. The plate stacks below the lower
   * rail, so this is flush with that rail's underside and does **not** move with
   * {@link CoachLanternGeometryOptions.plateThickness}.
   */
  readonly trayY: number;
  /** Y of the candle's wick. Attach the flame, glow, and light here. */
  readonly wickY: number;

  constructor({
    drop = 0.42,
    width = 0.15,
    height = 0.4,
    taper = 0.72,
    barWidth = 0.015,
    capHeight = 0.15,
    capSpread = 1.4,
    roofSpread = 1.05,
    roofThickness = 2,
    plateSpread = 1.15,
    plateThickness = 2,
    bail = true,
    bailRadius = 3,
    bailThickness = 0.8,
    bailSegments = 10,
    bailSides = 6,
    finial = true,
    candle = true,
    candleHeight = 0.5,
  }: CoachLanternGeometryOptions = {}) {
    super();

    this.drop = drop;
    this.width = width;
    this.height = height;

    const capY = -drop;
    const baseY = capY - height;
    const top = width * taper;
    const bottom = width;

    const floorPlate = barWidth * plateThickness;

    this.capY = capY;
    this.baseY = baseY;
    // `trayY` and `wickY` depend on where the lower rail's underside actually is, so they are assigned once
    // the rails exist rather than predicted from `baseY`.

    const iron: BufferGeometry[] = [];

    // --- bail and rod ---------------------------------------------------------
    // The bail is a real ring rather than an implied hole, so a chain or hook has something to pass
    // through and the joint is visible instead of assumed.
    const ringRadius = barWidth * bailRadius;
    const ringTube = barWidth * bailThickness;
    let rodTop = 0;
    if (bail) {
      const ring = new TorusGeometry(
        ringRadius,
        ringTube,
        Math.max(3, bailSides),
        Math.max(3, bailSegments),
      ).rotateY(Math.PI / 2);

      // Drop the ring so its topmost metal lands exactly on the origin, which is what the anchor claims and
      // what `bail: false` already does. Tessellation decides where that is: a 10-segment ring's highest
      // VERTEX sits below the analytic `radius + tube` because the polygon cuts the corner, so lifting by
      // `radius + tube` leaves it hanging a few thousandths low — and the error changes with `bailSegments`.
      ring.computeBoundingBox();
      const lift = -ring.boundingBox!.max.y;
      ring.translate(0, lift, 0);
      iron.push(ring);

      // The rod starts at the ring's centerline bottom so the two overlap rather than butt.
      rodTop = ringRadius - lift;
    }
    // The rod is pushed further down, once the roof it disappears into has been placed.

    // --- posts and the rails closing the cage top and bottom ------------------
    // Every bar is a profile swept along a line — the same kernel the arches and scrollwork use, which
    // is why the corners meet cleanly instead of interpenetrating.
    const cornerAt = (radius: number, y: number, index: number) => {
      const angle = (index / 4) * Math.PI * 2 + Math.PI / 4;
      return new Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    };
    const corner = (halfWidth: number, y: number, index: number) =>
      cornerAt(halfWidth * Math.SQRT2, y, index);
    // A post is raked, so a frame perpendicular to its own axis cuts its ends on a slant: one lip buries
````

### 4. `src/geometry/lighting/HangingLanternGeometry.ts`

- **原文件链接**: [src/geometry/lighting/HangingLanternGeometry.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/geometry/lighting/HangingLanternGeometry.ts) | **筛选评分**: 14 | **显示行数**: 147/147

```ts
import { BoxGeometry, BufferGeometry, OctahedronGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { barBetween } from "./barBetween";

export interface HangingLanternGeometryOptions {
  /** Chain length from the hang point. Defaults to `3`. */
  drop?: number;
  /** Chain link cross-section. Defaults to `0.05`. */
  chainWidth?: number;
  /** Cap width (X). Defaults to `0.18`. */
  capWidth?: number;
  /** Cap height (Y). Defaults to `0.16`. */
  capHeight?: number;
  /** Cap depth (Z). Defaults to `0.18`. */
  capDepth?: number;
  /** Cap center offset below the chain bottom. Defaults to `0.02`. */
  capOffset?: number;
  /** Cage vertex radius before stretch. Defaults to `0.42`. */
  cageRadius?: number;
  /** Vertical stretch on the cage. Defaults to `1.4`. */
  cageStretch?: number;
  /** Extra downward offset below the cap-center cage attach. Defaults to `0`. */
  cageGap?: number;
  /** Cage strut thickness. Defaults to `0.03`. */
  cageBarWidth?: number;
  /** Inner lamp scale relative to the cage (inset to sit inside struts). Defaults to `0.96`. */
  innerScale?: number;
  /** Include the solid inner octahedron lamp volume. Defaults to `true`. */
  inner?: boolean;
}

/**
 * Wrought-iron hanging lantern frame — chain, cap, and open octahedron cage
 * built from edge struts.
 *
 * Material groups: `0` mount (chain + cap), `1` cage struts, `2` inner lamp
 * (solid octahedron).
 *
 * Local frame: origin at the chain top (hang point). The cage top vertex
 * attaches at the cap center, optionally lowered by `cageGap`.
 */
export class HangingLanternGeometry extends BufferGeometry {
  readonly drop: number;
  readonly chainWidth: number;
  readonly capWidth: number;
  readonly capHeight: number;
  readonly capDepth: number;
  readonly capOffset: number;
  readonly cageRadius: number;
  readonly cageStretch: number;
  readonly cageGap: number;
  readonly cageBarWidth: number;
  readonly innerScale: number;
  readonly inner: boolean;
  /** Y of the cage center in local space (negative, below the hang point). */
  readonly cageCenterY: number;

  constructor({
    drop = 3,
    chainWidth = 0.05,
    capWidth = 0.18,
    capHeight = 0.16,
    capDepth = 0.18,
    capOffset = 0.02,
    cageRadius = 0.42,
    cageStretch = 1.4,
    cageGap = 0,
    cageBarWidth = 0.03,
    innerScale = 0.96,
    inner = true,
  }: HangingLanternGeometryOptions = {}) {
    super();

    this.drop = drop;
    this.chainWidth = chainWidth;
    this.capWidth = capWidth;
    this.capHeight = capHeight;
    this.capDepth = capDepth;
    this.capOffset = capOffset;
    this.cageRadius = cageRadius;
    this.cageStretch = cageStretch;
    this.cageGap = cageGap;
    this.cageBarWidth = cageBarWidth;
    this.innerScale = innerScale;
    this.inner = inner;

    const capCenterY = -drop + capOffset;
    this.cageCenterY = capCenterY - cageRadius * cageStretch - cageGap;

    const mount: BufferGeometry[] = [];

    const chain = new BoxGeometry(chainWidth, drop, chainWidth);
    chain.translate(0, -drop / 2, 0);
    mount.push(chain);

    const cap = new BoxGeometry(capWidth, capHeight, capDepth);
    cap.translate(0, -drop + capOffset, 0);
    mount.push(cap);

    const cy = this.cageCenterY;
    const r = cageRadius;
    const top = new Vector3(0, cy + r * cageStretch, 0);
    const bottom = new Vector3(0, cy - r * cageStretch, 0);
    const px = new Vector3(r, cy, 0);
    const nx = new Vector3(-r, cy, 0);
    const pz = new Vector3(0, cy, r);
    const nz = new Vector3(0, cy, -r);

    const cageEdges: [Vector3, Vector3][] = [
      [top, px],
      [top, nx],
      [top, pz],
      [top, nz],
      [bottom, px],
      [bottom, nx],
      [bottom, pz],
      [bottom, nz],
      [px, pz],
      [pz, nx],
      [nx, nz],
      [nz, px],
    ];

    const cage = cageEdges.map(([from, to]) => barBetween(from, to, cageBarWidth));

    const mountMerged = mergeGeometries(
      mount.map((part) => part.toNonIndexed()),
      false,
    ) as BufferGeometry;
    const cageMerged = mergeGeometries(
      cage.map((part) => part.toNonIndexed()),
      false,
    ) as BufferGeometry;

    const parts = [mountMerged, cageMerged];

    if (inner) {
      const lamp = new OctahedronGeometry(cageRadius * innerScale, 0);
      lamp.scale(1, cageStretch, 1);
      lamp.translate(0, cy, 0);
      parts.push(lamp.toNonIndexed());
    }

    this.copy(mergeGeometries(parts, true) as BufferGeometry);
    this.computeBoundingSphere();
  }
}
```

### 5. `src/geometry/lighting/WallSconceGeometry.ts`

- **原文件链接**: [src/geometry/lighting/WallSconceGeometry.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/geometry/lighting/WallSconceGeometry.ts) | **筛选评分**: 14 | **显示行数**: 155/155

```ts
import { BoxGeometry, BufferGeometry, CylinderGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export interface WallSconceGeometryOptions {
  /** Wall-plate thickness (X). Defaults to `0.05`. */
  plateThickness?: number;
  /** Wall-plate height (Y). Defaults to `0.22`. */
  plateHeight?: number;
  /** Wall-plate depth (Z). Defaults to `0.28`. */
  plateDepth?: number;
  /** Wall-plate center X (negative = into the wall). Defaults to `-0.055`. */
  plateOffsetX?: number;
  /** Bracket length into the room (X). Defaults to `0.1`. */
  bracketLength?: number;
  /** Bracket height (Y). Defaults to `0.05`. */
  bracketHeight?: number;
  /** Bracket depth (Z). Defaults to `0.07`. */
  bracketDepth?: number;
  /** Bracket center X. Defaults to `-0.005`. */
  bracketOffsetX?: number;
  /** Bracket center Y. Defaults to `0.1`. */
  bracketOffsetY?: number;
  /** Chimney / lamp body center X. Defaults to `0.06`. */
  bodyOffsetX?: number;
  /** Chimney height. Defaults to `0.3`. */
  chimneyHeight?: number;
  /** Chimney top radius. Defaults to `0.1`. */
  chimneyTopRadius?: number;
  /** Chimney bottom radius. Defaults to `0.105`. */
  chimneyBottomRadius?: number;
  /** Chimney center Y. Defaults to `-0.05`. */
  chimneyCenterY?: number;
  /** Cap radius. Defaults to `0.115`. */
  capRadius?: number;
  /** Cap height. Defaults to `0.05`. */
  capHeight?: number;
  /** Cap center Y. Defaults to `0.12`. */
  capCenterY?: number;
  /** Bowl top radius. Defaults to `0.09`. */
  bowlTopRadius?: number;
  /** Bowl bottom radius. Defaults to `0.11`. */
  bowlBottomRadius?: number;
  /** Bowl height. Defaults to `0.05`. */
  bowlHeight?: number;
  /** Bowl center Y. Defaults to `-0.22`. */
  bowlCenterY?: number;
  /** Radial segments on cylinders. Defaults to `8`. */
  radialSegments?: number;
  /** Glass chimney scale relative to the frame opening. Defaults to `0.96`. */
  innerScale?: number;
  /** Include the emissive glass chimney. Defaults to `true`. */
  inner?: boolean;
}

/**
 * Wall-mounted oil-lamp sconce — iron mount, cap, and bowl framing an emissive
 * glass chimney.
 *
 * Material groups: `0` mount (plate + bracket), `1` iron frame (cap + bowl),
 * `2` glass chimney.
 *
 * Local frame: faces +X from a −X wall; lamp center at
 * `(bodyOffsetX, chimneyCenterY, 0)`.
 */
export class WallSconceGeometry extends BufferGeometry {
  readonly bodyOffsetX: number;
  readonly chimneyCenterY: number;
  readonly innerScale: number;
  readonly inner: boolean;
  readonly lightCenterX: number;
  readonly lightCenterY: number;
  readonly lightCenterZ: number;

  constructor({
    plateThickness = 0.05,
    plateHeight = 0.22,
    plateDepth = 0.28,
    plateOffsetX = -0.055,
    bracketLength = 0.1,
    bracketHeight = 0.05,
    bracketDepth = 0.07,
    bracketOffsetX = -0.005,
    bracketOffsetY = 0.1,
    bodyOffsetX = 0.06,
    chimneyHeight = 0.3,
    chimneyTopRadius = 0.1,
    chimneyBottomRadius = 0.105,
    chimneyCenterY = -0.05,
    capRadius = 0.115,
    capHeight = 0.05,
    capCenterY = 0.12,
    bowlTopRadius = 0.09,
    bowlBottomRadius = 0.11,
    bowlHeight = 0.05,
    bowlCenterY = -0.22,
    radialSegments = 8,
    innerScale = 0.96,
    inner = true,
  }: WallSconceGeometryOptions = {}) {
    super();

    this.bodyOffsetX = bodyOffsetX;
    this.chimneyCenterY = chimneyCenterY;
    this.innerScale = innerScale;
    this.inner = inner;
    this.lightCenterX = bodyOffsetX;
    this.lightCenterY = chimneyCenterY;
    this.lightCenterZ = 0;

    const mount: BufferGeometry[] = [];

    const plate = new BoxGeometry(plateThickness, plateHeight, plateDepth);
    plate.translate(plateOffsetX, 0, 0);
    mount.push(plate);

    const bracket = new BoxGeometry(bracketLength, bracketHeight, bracketDepth);
    bracket.translate(bracketOffsetX, bracketOffsetY, 0);
    mount.push(bracket);

    const frame: BufferGeometry[] = [];

    const cap = new CylinderGeometry(capRadius, capRadius, capHeight, radialSegments);
    cap.translate(bodyOffsetX, capCenterY, 0);
    frame.push(cap);

    const bowl = new CylinderGeometry(bowlTopRadius, bowlBottomRadius, bowlHeight, radialSegments);
    bowl.translate(bodyOffsetX, bowlCenterY, 0);
    frame.push(bowl);

    const mountMerged = mergeGeometries(
      mount.map((part) => part.toNonIndexed()),
      false,
    ) as BufferGeometry;
    const frameMerged = mergeGeometries(
      frame.map((part) => part.toNonIndexed()),
      false,
    ) as BufferGeometry;

    const parts = [mountMerged, frameMerged];

    if (inner) {
      const glass = new CylinderGeometry(
        chimneyTopRadius * innerScale,
        chimneyBottomRadius * innerScale,
        chimneyHeight * innerScale,
        radialSegments,
      );
      glass.translate(bodyOffsetX, chimneyCenterY, 0);
      parts.push(glass.toNonIndexed());
    }

    this.copy(mergeGeometries(parts, true) as BufferGeometry);
    this.computeBoundingSphere();
  }
}
```

### 6. `src/geometry/foliage/EllipticLeafGeometry.ts`

- **原文件链接**: [src/geometry/foliage/EllipticLeafGeometry.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/geometry/foliage/EllipticLeafGeometry.ts) | **筛选评分**: 12 | **显示行数**: 44/44

```ts
import { BufferGeometry, Float32BufferAttribute } from "three";

export class EllipticLeafGeometry extends BufferGeometry {
  constructor(size = 0.1) {
    super();

    const vertices = [];
    const indices = [];

    // Define vertices to approximate a simple, elongated, oval leaf shape
    const leafPoints = [
      [0, 1],         // Top point
      [0.5, 0.75],    // Right upper middle
      [0.75, 0.25],   // Right lower middle
      [0.5, -0.5],    // Right bottom middle
      [0, -1],        // Bottom point
      [-0.5, -0.5],   // Left bottom middle
      [-0.75, 0.25],  // Left lower middle
      [-0.5, 0.75],   // Left upper middle
    ];

    // Add vertices to the geometry, scaling them with the `size` parameter
    for (let i = 0; i < leafPoints.length; i++) {
      const [x, y] = leafPoints[i];
      vertices.push(x * size, y * size, 0);
    }

    // Define indices to form triangular faces of the leaf
    // Create a fan-like structure connecting the top vertex (index 0) to other neighboring vertices
    for (let i = 1; i < leafPoints.length - 1; i++) {
      indices.push(0, i, i + 1);
    }
    // Close the fan with the last triangle
    indices.push(0, leafPoints.length - 1, 1);

    // Convert the vertices and indices to buffer attributes
    const positionAttribute = new Float32BufferAttribute(vertices, 3);
    this.setAttribute('position', positionAttribute);
    this.setIndex(indices);

    this.computeVertexNormals();
  }
}
```

### 7. `src/geometry/foliage/LeafGeometry.ts`

- **原文件链接**: [src/geometry/foliage/LeafGeometry.ts](https://github.com/jasonsturges/three-low-poly/blob/main/src/geometry/foliage/LeafGeometry.ts) | **筛选评分**: 12 | **显示行数**: 67/67

```ts
import { BufferGeometry, Float32BufferAttribute } from "three";

export interface LeafGeometryOptions {
  /** Overall leaf scale. Defaults to `0.13`. */
  size?: number;
  /** Midrib rise above the rim as a fraction of size. Defaults to `0.22`. */
  lift?: number;
}

/**
 * Low-poly folded leaf — a pointed ellipse with a gently raised midrib so it
 * catches rim light instead of reading as a flat sliver. Spine vertices sit
 * slightly above the mirrored rim outline, giving a soft V cross-section under
 * flat shading.
 *
 * Local frame: tip at +Y, base at −Y, fold rises along +Z.
 */
export class LeafGeometry extends BufferGeometry {
  readonly size: number;
  readonly lift: number;

  constructor({ size = 0.13, lift = 0.22 }: LeafGeometryOptions = {}) {
    super();

    this.size = size;
    this.lift = lift;

    // Outline pairs (rim) running tip → base down each side, plus a raised spine.
    const half: [number, number][] = [
      [0.0, 1.0],
      [0.34, 0.55],
      [0.42, 0.05],
      [0.3, -0.45],
      [0.0, -1.0],
    ];

    const verts: number[] = [];
    const idx: number[] = [];

    const spine: number[] = [];
    for (let i = 0; i < half.length; i++) {
      const [, y] = half[i];
      spine.push(verts.length / 3);
      verts.push(0, y * size, lift * size * (1 - Math.abs(y)));
    }

    const left: number[] = [];
    const right: number[] = [];
    for (let i = 0; i < half.length; i++) {
      const [x, y] = half[i];
      right.push(verts.length / 3);
      verts.push(x * size, y * size, 0);
      left.push(verts.length / 3);
      verts.push(-x * size, y * size, 0);
    }

    for (let i = 0; i < half.length - 1; i++) {
      idx.push(spine[i], right[i], right[i + 1], spine[i], right[i + 1], spine[i + 1]);
      idx.push(spine[i], spine[i + 1], left[i + 1], spine[i], left[i + 1], left[i]);
    }

    this.setAttribute("position", new Float32BufferAttribute(verts, 3));
    this.setIndex(idx);
    this.computeVertexNormals();
    this.computeBoundingSphere();
  }
}
```

### 8. `app/examples/factory/lighting/coach-lantern.ts`

- **原文件链接**: [app/examples/factory/lighting/coach-lantern.ts](https://github.com/jasonsturges/three-low-poly/blob/main/app/examples/factory/lighting/coach-lantern.ts) | **筛选评分**: 10 | **显示行数**: 152/152

```ts
import GUI from "lil-gui";
import { AxesHelper, Color, DoubleSide, Mesh, MeshStandardMaterial } from "three";
import { CoachLanternGeometry, type CoachLanternGeometryOptions } from "three-low-poly";
import { createScene } from "../../../framework/createScene";

export const meta = {
  title: "Coach Lantern",
  description:
    "A BufferGeometry with three material groups — 0 iron, 1 glass, 2 wax — and the consumer owning the " +
    "materials. Origin is the hang point at the top of the bail, so the lantern hangs into −Y and `drop` " +
    "lengthens the rod without moving where it attaches. Color edits mutate materials in place and never " +
    "rebuild geometry.",
};

export default function (container: HTMLElement) {
  const { scene, controls, dispose } = createScene(container, {
    background: 0x0a0b10,
    cameraPosition: [0.9, -0.5, 1.2],
  });
  controls.target.set(0, -0.6, 0);
  controls.update();

  // The origin is the hang point, so the lantern hangs below it — no ground grid, and axes at the
  // origin show exactly where a ceiling or bracket would attach.
  const axes = new AxesHelper(0.25);
  scene.add(axes);

  const geometryParams: Required<CoachLanternGeometryOptions> = {
    drop: 0.42,
    width: 0.15,
    height: 0.4,
    taper: 0.72,
    barWidth: 0.015,
    capHeight: 0.15,
    capSpread: 1.4,
    roofSpread: 1.05,
    roofThickness: 2,
    plateSpread: 1.15,
    plateThickness: 2,
    bail: true,
    bailRadius: 3,
    bailThickness: 0.8,
    bailSegments: 10,
    bailSides: 6,
    finial: true,
    candle: true,
    candleHeight: 0.5,
  };

  const colors = { iron: "#171a1f", glass: "#ffb45a", wax: "#d9cdb2" };

  const ironMaterial = new MeshStandardMaterial({
    color: new Color(colors.iron),
    metalness: 0.7,
    roughness: 0.5,
    flatShading: true,
  });
  // Lit from inside rather than reflecting — which is what an old lantern's glass actually does at night.
  const glassMaterial = new MeshStandardMaterial({
    color: new Color(colors.glass),
    emissive: new Color(colors.glass),
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.32,
    side: DoubleSide,
    depthWrite: false,
    roughness: 0.4,
  });
  // Faintly emissive: wax is translucent and glows when lit from within, so its flanks don't go black.
  const waxMaterial = new MeshStandardMaterial({
    color: new Color(colors.wax),
    emissive: new Color(colors.glass),
    emissiveIntensity: 0.35,
    roughness: 0.9,
    flatShading: true,
  });

  const lantern = new Mesh(new CoachLanternGeometry(geometryParams), [
    ironMaterial,
    glassMaterial,
    waxMaterial,
  ]);
  lantern.castShadow = true;
  scene.add(lantern);

  const rebuild = () => {
    lantern.geometry.dispose();
    lantern.geometry = new CoachLanternGeometry(geometryParams);
  };

  const gui = new GUI();
  gui.title("Coach Lantern Geometry");

  const cage = gui.addFolder("Cage");
  cage.add(geometryParams, "width", 0.05, 0.4, 0.005).name("Width").onChange(rebuild);
  cage.add(geometryParams, "height", 0.1, 1, 0.01).name("Height").onChange(rebuild);
  // 1 gives straight sides; lower rakes the posts inward, which is what reads as a coach lantern.
  cage.add(geometryParams, "taper", 0.4, 1, 0.01).name("Taper").onChange(rebuild);
  cage.add(geometryParams, "barWidth", 0.005, 0.05, 0.001).name("Bar Width").onChange(rebuild);
  cage.open();

  const mount = gui.addFolder("Mount");
  mount.add(geometryParams, "drop", 0.1, 2, 0.01).name("Drop").onChange(rebuild);
  mount.add(geometryParams, "bail").name("Bail Ring").onChange(rebuild);
  mount.add(geometryParams, "bailRadius", 1.5, 8, 0.1).name("Bail Radius").onChange(rebuild);
  mount.add(geometryParams, "bailThickness", 0.3, 2, 0.05).name("Bail Thickness").onChange(rebuild);
  // The bail is the ONLY round part here, so these two are the only segment counts that change anything.
  // The cap, collar, and plate are 4-sided because 4 is the square they are meant to be.
  mount.add(geometryParams, "bailSegments", 3, 24, 1).name("Bail Segments").onChange(rebuild);
  mount.add(geometryParams, "bailSides", 3, 12, 1).name("Bail Sides").onChange(rebuild);
  const roof = gui.addFolder("Roof");
  // The plate tracks `taper`, so it stays fitted to the cage top as you re-rake it.
  roof.add(geometryParams, "roofSpread", 0.6, 1.6, 0.01).name("Roof Spread").onChange(rebuild);
  roof.add(geometryParams, "roofThickness", 0.5, 5, 0.1).name("Roof Thickness").onChange(rebuild);
  roof.add(geometryParams, "capHeight", 0.02, 0.4, 0.005).name("Cap Height").onChange(rebuild);
  // 1 is the boundary: above it the cap oversails the plate as a ROOF, below it the cap sits inset on a flat
  // roof as a centered GABLE — the country-lantern look. The cap stands ON the plate, so it never intersects.
  roof.add(geometryParams, "capSpread", 0.3, 2.5, 0.05).name("Cap Spread").onChange(rebuild);
  roof.open();

  const detail = gui.addFolder("Detail");
  // 1 lands on the corner centerlines; past 1.3 the plate oversails the cage like a country lantern.
  detail.add(geometryParams, "plateSpread", 0.8, 1.8, 0.01).name("Plate Spread").onChange(rebuild);
  // Grows downward — the plate stacks BELOW the cage, so no thickness can bury the bottom rail.
  detail.add(geometryParams, "plateThickness", 0.5, 5, 0.1).name("Plate Thickness").onChange(rebuild);
  detail.add(geometryParams, "finial").name("Finial").onChange(rebuild);
  detail.add(geometryParams, "candle").name("Candle").onChange(rebuild);
  detail.add(geometryParams, "candleHeight", 0.2, 0.9, 0.01).name("Candle Height").onChange(rebuild);

  // No rebuild — geometry is untouched by any of these.
  const materials = gui.addFolder("Materials");
  materials.addColor(colors, "iron").name("Iron").onChange(() => ironMaterial.color.set(colors.iron));
  materials.addColor(colors, "glass").name("Glass").onChange(() => {
    glassMaterial.color.set(colors.glass);
    glassMaterial.emissive.set(colors.glass);
  });
  materials.addColor(colors, "wax").name("Wax").onChange(() => waxMaterial.color.set(colors.wax));
  // Bound straight to the material — the glass is already `transparent`, so this only needs the value.
  // Wind it up and the panes go milky; wind it down and you read the candle through them.
  materials.add(glassMaterial, "opacity", 0, 1, 0.01).name("Glass Opacity");

  return () => {
    gui.destroy();
    lantern.geometry.dispose();
    ironMaterial.dispose();
    glassMaterial.dispose();
    waxMaterial.dispose();
    axes.dispose();
    dispose();
  };
}
```

### 9. `app/examples/factory/lighting/hanging-lantern.ts`

- **原文件链接**: [app/examples/factory/lighting/hanging-lantern.ts](https://github.com/jasonsturges/three-low-poly/blob/main/app/examples/factory/lighting/hanging-lantern.ts) | **筛选评分**: 10 | **显示行数**: 144/144

```ts
import GUI from "lil-gui";
import { AxesHelper, Color, DoubleSide, Mesh, MeshStandardMaterial } from "three";
import { HangingLanternGeometry, type HangingLanternGeometryOptions } from "three-low-poly";
import { createScene } from "../../../framework/createScene";

export const meta = {
  title: "Hanging Lantern",
  description:
    "A BufferGeometry with three material groups — 0 mount (chain + cap), 1 cage struts, 2 inner lamp — " +
    "and the consumer owning the materials, exactly as the Coach Lantern does. Origin is the HANG POINT " +
    "at the top of the chain, so the lantern hangs into −Y and `drop` lengthens the chain downward " +
    "without moving where it attaches to the ceiling. That is why the axes sit at the origin and the " +
    "camera looks up from below, rather than the lantern being nudged into view. Color and emissive " +
    "edits mutate materials in place and never rebuild geometry.",
};

export default function (container: HTMLElement) {
  const { scene, controls, dispose } = createScene(container, {
    background: 0xb8bcc4,
    cameraPosition: [3.2, -1.2, 4.4],
  });

  // The origin is the hang point, so the lantern hangs below it — no ground grid, and axes at the
  // origin show exactly where a ceiling or bracket would attach.
  const axes = new AxesHelper(0.6);
  scene.add(axes);

  const geometryParams: Required<
    Pick<
      HangingLanternGeometryOptions,
      "drop" | "chainWidth" | "cageRadius" | "cageStretch" | "cageGap" | "cageBarWidth" | "innerScale"
    >
  > = {
    drop: 3,
    chainWidth: 0.05,
    cageRadius: 0.42,
    cageStretch: 1.4,
    cageGap: 0,
    cageBarWidth: 0.03,
    innerScale: 0.96,
  };

  const colors = { iron: "#171a1f", glass: "#ffb45a" };

  const glass = new Color(colors.glass);

  // Group 0 — mount: the chain and the cap it hangs from.
  const mountMaterial = new MeshStandardMaterial({
    color: new Color(colors.iron),
    metalness: 0.7,
    roughness: 0.5,
    flatShading: true,
  });

  // Group 1 — the open cage struts. Separate from the mount so the two can be tinted apart, even
  // though they default to the same iron.
  const cageMaterial = new MeshStandardMaterial({
    color: new Color(colors.iron),
    metalness: 0.7,
    roughness: 0.5,
    flatShading: true,
  });

  // Group 2 — the inner lamp, which in the iron/glass/wax vocabulary IS the glass: lit from inside
  // rather than reflecting, the same read as the Coach Lantern's panes. `toneMapped: false` keeps the
  // emissive from being crushed by the renderer's tone curve; DoubleSide because the octahedron is
  // read from both faces.
  const glassMaterial = new MeshStandardMaterial({
    color: glass,
    emissive: glass,
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.88,
    roughness: 0.35,
    metalness: 0,
    flatShading: true,
    side: DoubleSide,
    toneMapped: false,
  });

  const materials = [mountMaterial, cageMaterial, glassMaterial];

  const lantern = new Mesh(new HangingLanternGeometry(geometryParams), materials);
  scene.add(lantern);

  // Aim HALFWAY down the drop, derived from the geometry's own cage anchor. Aiming straight at the
  // cage would push the origin marker out to the frame edge — at the default drop the cage sits 3.5
  // units below the hang point — and the whole point of this example is that you can see both: the
  // fixed attachment at 0,0,0 and the lantern hanging off it. The lantern stays put and the CAMERA
  // moves, which is what keeps the origin meaningful. Aimed once: re-aiming per rebuild would steal
  // the viewer's orbit every time `drop` changed.
  controls.target.set(0, lantern.geometry.cageCenterY / 2, 0);
  controls.update();

  const rebuild = () => {
    lantern.geometry.dispose();
    lantern.geometry = new HangingLanternGeometry(geometryParams);
  };

  const gui = new GUI();
  gui.title("Hanging Lantern");

  const frameFolder = gui.addFolder("Frame");
  // The hang point does not move — this lengthens the chain downward from it.
  frameFolder.add(geometryParams, "drop", 0.5, 6, 0.1).name("Drop").onChange(rebuild);
  frameFolder.add(geometryParams, "chainWidth", 0.02, 0.15, 0.01).name("Chain Width").onChange(rebuild);
  frameFolder.add(geometryParams, "cageRadius", 0.15, 0.8, 0.01).name("Cage Radius").onChange(rebuild);
  frameFolder.add(geometryParams, "cageStretch", 0.8, 2.5, 0.05).name("Cage Stretch").onChange(rebuild);
  frameFolder.add(geometryParams, "cageGap", 0, 0.5, 0.01).name("Cage Gap").onChange(rebuild);
  frameFolder.add(geometryParams, "cageBarWidth", 0.01, 0.08, 0.005).name("Cage Bar Width").onChange(rebuild);
  frameFolder.add(geometryParams, "innerScale", 0.8, 1, 0.01).name("Inner Scale").onChange(rebuild);
  frameFolder.open();

  // No rebuild — geometry is untouched by any of these. Same grouping as the Coach Lantern: one
  // control per material group, named for the material rather than the part it happens to cover.
  const materialsFolder = gui.addFolder("Materials");
  // Mount and cage are separate groups but default to the same iron, so one control drives both.
  materialsFolder
    .addColor(colors, "iron")
    .name("Iron")
    .onChange(() => {
      mountMaterial.color.set(colors.iron);
      cageMaterial.color.set(colors.iron);
    });
  materialsFolder
    .addColor(colors, "glass")
    .name("Glass")
    .onChange(() => {
      glassMaterial.color.set(colors.glass);
      glassMaterial.emissive.set(colors.glass);
    });
  // Bound straight to the material — the glass is already `transparent`, so this only needs the value.
  materialsFolder.add(glassMaterial, "opacity", 0, 1, 0.01).name("Glass Opacity");
  materialsFolder.open();

  return () => {
    gui.destroy();
    lantern.geometry.dispose();
    materials.forEach((m) => m.dispose());
    axes.dispose();
    dispose();
  };
}
```

### 10. `app/examples/factory/lighting/votive-rack.ts`

- **原文件链接**: [app/examples/factory/lighting/votive-rack.ts](https://github.com/jasonsturges/three-low-poly/blob/main/app/examples/factory/lighting/votive-rack.ts) | **筛选评分**: 10 | **显示行数**: 95/95

```ts
import GUI from "lil-gui";
import { GroundGrid, VotiveRack } from "three-low-poly";
import { createScene } from "../../../framework/createScene";

export const meta = {
  title: "Votive Rack",
  description:
    "A tiered rack of votive candles in four draw calls, whatever the population: one merged iron frame, " +
    "one wax batch, one flame batch, one halo batch. Candle heights vary, some cups are empty, some " +
    "candles are spent — all carried in instance data. Raise rows and columns and watch the draw count " +
    "hold while triangles climb.",
};

export default function (container: HTMLElement) {
  const { scene, renderer, controls, onFrame, dispose } = createScene(container, {
    background: 0x07070b,
    cameraPosition: [2.1, 1.75, 2.8],
  });
  controls.target.set(0, 0.9, 0);
  controls.update();

  // The frame's posts run from y=0, so the rack stands on the floor rather than floating at its base shelf.
  const ground = new GroundGrid({ size: 6, divisions: 6 });
  scene.add(ground);

  const params = {
    seed: 7,
    rows: 4,
    columns: 8,
    density: 0.9,
    litFraction: 0.72,
    color: "#ffb347",
    glowSize: 0.48,
    glowOpacity: 0.42,
    intensity: 0,
  };

  const measured = { candles: 0, lit: 0, drawCalls: 0, triangles: 0 };

  // The renderer clears `info` at the top of its own animation loop — i.e. before this callback — so
  // reading it there always yields zero unless we take over the reset.
  renderer.info.autoReset = false;

  let rack = new VotiveRack(params);
  scene.add(rack);

  const rebuild = () => {
    scene.remove(rack);
    rack.dispose();
    rack = new VotiveRack(params);
    scene.add(rack);
    measured.candles = rack.candleCount;
    measured.lit = rack.litCount;
  };
  measured.candles = rack.candleCount;
  measured.lit = rack.litCount;

  onFrame(() => {
    measured.drawCalls = renderer.info.render.drawCalls;
    measured.triangles = renderer.info.render.triangles;
    renderer.info.reset();

    rack.update(performance.now() * 0.001);
  });

  const gui = new GUI();
  gui.title("Votive Rack");
  gui.add(params, "seed", 0, 100, 1).name("Seed").onChange(rebuild);
  gui.add(params, "rows", 1, 12, 1).name("Rows").onChange(rebuild);
  gui.add(params, "columns", 1, 24, 1).name("Columns").onChange(rebuild);
  // The presence cascade: a cup may be empty, then a present candle may be spent.
  gui.add(params, "density", 0, 1, 0.01).name("Cup Density").onChange(rebuild);
  gui.add(params, "litFraction", 0, 1, 0.01).name("Lit Fraction").onChange(rebuild);
  gui.addColor(params, "color").name("Flame Color").onChange(rebuild);
  gui.add(params, "glowSize", 0.1, 1.5, 0.01).name("Glow Size").onChange(rebuild);
  gui.add(params, "glowOpacity", 0, 1, 0.01).name("Glow Opacity").onChange(rebuild);
  // Zero omits the light entirely — hundreds of votives must never mean hundreds of lights.
  gui.add(params, "intensity", 0, 4, 0.1).name("Light Intensity").onChange(rebuild);

  const measuredFolder = gui.addFolder("Measured");
  measuredFolder.add(measured, "candles").name("Candles").disable().listen();
  measuredFolder.add(measured, "lit").name("Lit").disable().listen();
  measuredFolder.add(measured, "drawCalls").name("Draw Calls").disable().listen();
  measuredFolder.add(measured, "triangles").name("Triangles").disable().listen();
  measuredFolder.open();

  return () => {
    gui.destroy();
    scene.remove(rack);
    rack.dispose();
    ground.dispose();
    dispose();
  };
}
```

