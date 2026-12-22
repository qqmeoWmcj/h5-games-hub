# CarlesRojas/ha-diorama

- **来源类型**: 扩展检索 (diorama_miniature)
- **仓库 URL**: https://github.com/CarlesRojas/ha-diorama
- **在线 Demo**: 无
- **Stars**: 165
- **最近更新**: 2026-12-02T14:22:44Z
- **License**: MIT
- **所属维度**: 光影/着色器
- **核心视觉亮点**: 风格化水面/岸边白沫；箱庭微缩景观构图；暖调半球光/柔和或接触阴影
- **推荐复用方式**: 提取水面顶点波浪与深度差岸边白沫 Shader，替换场景水体材质
- **美学过滤评分**: 3 (美学评分 3 (>=2))
- **仓库描述**: Home Assistant card that turns your home into a clickable 3D model, with your devices bound to the pieces that stand for them
- **Topics**: custom-card, floorplan, hacs, home-assistant, lovelace, react, smart-home, threejs
- **本地预览图**: `../previews/CarlesRojas__ha-diorama.png`
- **技术特征标签**: `HemisphereLight` `DirectionalLight` `AmbientLight` `OrbitControls` `foam/water/wave` `shadowMap`

## 预览图

![CarlesRojas/ha-diorama preview](../previews/CarlesRojas__ha-diorama.png)

## 自动技术要点摘要

- 光源配置：检测到 HemisphereLight + DirectionalLight + AmbientLight
- 相机与后处理：OrbitControls
- 着色器与材质：foam/water/wave
- 阴影与色调映射：shadowMap

## README 摘要

A Home Assistant card that turns your home into a small 3D model you can click. Draw your rooms, furnish them and bind the pieces to your Home Assistant devices. The model shows what your home is doing right now: a lamp glows when its light is on, and a click on it turns it of...

## 核心源码片段（共提取 6 个文件）

### 1. `src/scene/Sky.tsx`

- **原文件链接**: [src/scene/Sky.tsx](https://github.com/CarlesRojas/ha-diorama/blob/main/src/scene/Sky.tsx) | **筛选评分**: 16 | **显示行数**: 192/192

```tsx
import { DAYLIGHT_EASE_S, SUN_DIRECTION_DEG, SUN_ELEVATION_DEG, SUN_SHADOW_MAP_PX, SUN_SHADOW_RADIUS } from '#/constants.ts'
import { backdropLightness } from '#/scene/backdrop.ts'
import { daylight, sunElevation } from '#/scene/daylight.ts'
import { planBounds } from '#/scene/framing.ts'
import {
  DAY_AMBIENT_INTENSITY,
  DAY_GROUND_COLOR,
  DAY_HEMISPHERE_INTENSITY,
  DAY_SKY_COLOR,
  DAY_SUN_COLOR,
  DAY_SUN_INTENSITY,
  HORIZON_GROUND_COLOR,
  LIGHT_BACKDROP_AMBIENT_BOOST,
  LIGHT_BACKDROP_HEMISPHERE_BOOST,
  HORIZON_SKY_COLOR,
  HORIZON_SUN_COLOR,
  NIGHT_AMBIENT_INTENSITY,
  NIGHT_GROUND_COLOR,
  NIGHT_HEMISPHERE_INTENSITY,
  NIGHT_SKY_COLOR,
  NIGHT_SUN_COLOR,
  NIGHT_SUN_INTENSITY,
} from '#/theme.ts'
import { lean as isLean, useDevSettings } from '#/lib/devSettings.ts'
import type { HomeAssistant, RoomConfig } from '#/types.ts'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, MathUtils, Object3D, type AmbientLight, type DirectionalLight, type HemisphereLight } from 'three'

// What the room is lit as: whatever the sun at the home says, or an hour of
// a plain day, which is what the editor's time of day slider picks.
export type SkyMode = 'auto' | number

// The light the room sits in, which follows the sun at the user's home. It
// is one soft warm wash: a sky above and a floor bounce below, with a gentle
// sun on top of them whose shadows are blurred wide rather than cut sharp.
// At night the wash drops to a dim warm glow and the lamps carry the room.
export default function Sky({
  hass,
  rooms = [],
  mode = 'auto',
  direction = SUN_DIRECTION_DEG,
}: {
  hass: HomeAssistant | null
  rooms?: RoomConfig[]
  mode?: SkyMode
  // Compass bearing the sun comes from, clockwise from the top of the plan.
  direction?: number
}) {
  const lean = isLean(useDevSettings())
  const target = daylight(sunElevation(hass, mode === 'auto' ? undefined : mode))
  const level = useRef(target.level)
  const height = useRef(target.height)
  const ambient = useRef<AmbientLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)

  // The sun stands over the middle of the flat and covers exactly it, so its
  // shadow map stays fine enough not to speckle a tabletop.
  const { center, reach } = useMemo(() => planBounds(rooms), [rooms])
  const aim = useMemo(() => new Object3D(), [])
  const extent = Math.max(reach * 1.2 + 1, 3)
  // The shadow camera's edges are set as props, and three only rebuilds its
  // projection when told, so a plan that grew kept the old, smaller map.
  useLayoutEffect(() => {
    sun.current?.shadow.camera.updateProjectionMatrix()
  }, [extent])
  // The sun stands on its bearing, at the height it keeps all day, far
  // enough out that its shadow camera clears the flat.
  const where = useMemo(() => {
    const bearing = MathUtils.degToRad(direction)
    const climb = MathUtils.degToRad(SUN_ELEVATION_DEG)
    const away = Math.max(reach * 2 + 8, 14)
    const flat = Math.cos(climb) * away
    return [center[0] + Math.sin(bearing) * flat, Math.sin(climb) * away, center[2] - Math.cos(bearing) * flat] as [
      number,
      number,
      number,
    ]
  }, [center, reach, direction])

  // Night, the horizon and overhead. The light blends along the sun's climb
  // first, from golden to near white, and then fades from night into that.
  const colors = useMemo(
    () => ({
      sky: [new Color(NIGHT_SKY_COLOR), new Color(HORIZON_SKY_COLOR), new Color(DAY_SKY_COLOR)],
      ground: [new Color(NIGHT_GROUND_COLOR), new Color(HORIZON_GROUND_COLOR), new Color(DAY_GROUND_COLOR)],
      sun: [new Color(NIGHT_SUN_COLOR), new Color(HORIZON_SUN_COLOR), new Color(DAY_SUN_COLOR)],
      lit: new Color(),
      mix: new Color(),
    }),
    [],
  )

  // Eased, so sunset arrives as a fade and not as a switch. Frames are
  // drawn on request, so the sun moving asks for one, and the fade asks
  // for the next until it has arrived.
  const invalidate = useThree(state => state.invalidate)
  useEffect(() => {
    invalidate()
  }, [target.level, target.height, invalidate])

  // How light the dashboard behind the card is, read again whenever Home
  // Assistant changes theme. The fill is raised with it, see theme.ts.
  const canvas = useThree(state => state.gl.domElement)
  const themes = hass?.themes
  const backdrop = useMemo(() => backdropLightness(canvas, themes?.darkMode ?? false), [canvas, themes])
  // Starts where the dashboard is, so the card never opens with a fade.
  const lift = useRef(backdrop)
  useEffect(() => {
    invalidate()
  }, [backdrop, invalidate])

  const settled = useRef(false)
  useFrame((_, delta) => {
    // Once the light has arrived it is left alone until the sun moves.
    const arrived =
      Math.abs(target.level - level.current) < 1e-4 &&
      Math.abs(target.height - height.current) < 1e-4 &&
      Math.abs(backdrop - lift.current) < 1e-4
    if (arrived && settled.current) return
    settled.current = arrived
    if (!arrived) invalidate()
    const k = 1 - Math.exp(-delta / DAYLIGHT_EASE_S)
    level.current += (target.level - level.current) * k
    height.current += (target.height - height.current) * k
    lift.current += (backdrop - lift.current) * k
    const day = level.current
    const up = height.current
    const between = (night: number, light: number) => night + (light - night) * day
    const raised = (boost: number) => 1 + (boost - 1) * lift.current
    // Golden along the horizon, near white overhead, then faded toward the
    // night wash as the sun goes down.
    const tint = (set: Color[]) => colors.mix.lerpColors(set[0], colors.lit.lerpColors(set[1], set[2], up), day)
    if (ambient.current) {
      ambient.current.intensity =
        between(NIGHT_AMBIENT_INTENSITY, DAY_AMBIENT_INTENSITY) * raised(LIGHT_BACKDROP_AMBIENT_BOOST)
      ambient.current.color.copy(tint(colors.sky))
    }
    if (hemi.current) {
      hemi.current.intensity =
        between(NIGHT_HEMISPHERE_INTENSITY, DAY_HEMISPHERE_INTENSITY) * raised(LIGHT_BACKDROP_HEMISPHERE_BOOST)
      hemi.current.color.copy(tint(colors.sky))
      hemi.current.groundColor.copy(tint(colors.ground))
    }
    if (sun.current) {
      sun.current.intensity = between(NIGHT_SUN_INTENSITY, DAY_SUN_INTENSITY)
      sun.current.color.copy(tint(colors.sun))
    }
  })
  // The light is aimed at the middle of the flat rather than at the
  // scene's origin, which a flat drawn off to one side is not.
  useLayoutEffect(() => {
    aim.position.set(center[0], center[1], center[2])
    aim.updateMatrixWorld()
    if (sun.current) sun.current.target = aim
  }, [aim, center])

  return (
    <>
      <ambientLight ref={ambient} intensity={DAY_AMBIENT_INTENSITY} color={DAY_SKY_COLOR} />
      <hemisphereLight
        ref={hemi}
        intensity={DAY_HEMISPHERE_INTENSITY}
        color={DAY_SKY_COLOR}
        groundColor={DAY_GROUND_COLOR}
      />
      <directionalLight
        ref={sun}
        position={where}
        intensity={DAY_SUN_INTENSITY}
        color={DAY_SUN_COLOR}
        // Performance mode, on a phone or tablet, leaves the sun without one.
        castShadow={!lean}
        // The map is fitted to the flat and kept coarse on purpose, which is
        // what softens daylight: a piece gets a soft pool under it rather
        // than a hard outline of itself.
        shadow-mapSize={[SUN_SHADOW_MAP_PX, SUN_SHADOW_MAP_PX]}
        shadow-radius={SUN_SHADOW_RADIUS}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={0.5}
        shadow-camera-far={extent * 2 + 24}
      />
    </>
  )
}
```

### 2. `src/scene/decor/foliage.ts`

- **原文件链接**: [src/scene/decor/foliage.ts](https://github.com/CarlesRojas/ha-diorama/blob/main/src/scene/decor/foliage.ts) | **筛选评分**: 16 | **显示行数**: 220/243（已截断）

```ts
import type { Vec3 } from '#/scene/decor/points.ts'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Matrix4, TubeGeometry, Vector3 } from 'three'

// Plants are built from many small parts, so each is gathered into one
// geometry per color and drawn as a single mesh: a palm's few hundred
// leaflets cost one draw, not one each.

// A leaf blade, laid out from its base along +z, across x, with its face up
// +y. The outline is the half width along the length, from base to tip.
export type Blade = {
  length: number
  width: number
  // Half width over the full width, at t from 0 at the base to 1 at the tip.
  outline: (t: number) => number
  rows?: number
  // Columns each side of the midrib.
  cols?: number
  // The two halves lifted along the midrib, as a rise per unit across.
  fold?: number
  // How far the tip drops below the base, in meters. Negative lifts it.
  droop?: number
  // How far the edges drop below the midrib, in meters.
  curl?: number
  // A heart shaped base: how far back the lobes reach past the stalk, as a
  // share of the length.
  sinus?: number
  // A leaf held at its middle, like a pilea's, rather than at its base.
  centered?: boolean
  // The margin waves up and down this far, in meters.
  wave?: number
  // Turns about its length from base to tip, in radians.
  twist?: number
  // Keeps a cell by where its middle falls, u across from -1 to 1 and t
  // along. A monstera's splits and holes are the cells it leaves out.
  keep?: (u: number, t: number) => boolean
  // Lifts the whole blade off its face, to lay markings over another.
  lift?: number
}

// A small steady random, so a plant looks the same every time it is drawn.
export function random(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// An outline through points of t and half width, eased between them.
export function outline(points: [number, number][]) {
  return (t: number) => {
    for (let i = 1; i < points.length; i++) {
      const [t1, w1] = points[i]
      if (t <= t1) {
        const [t0, w0] = points[i - 1]
        const k = (t - t0) / (t1 - t0 || 1)
        const s = k * k * (3 - 2 * k)
        return w0 + (w1 - w0) * s
      }
    }
    return points[points.length - 1][1]
  }
}

const UP = new Vector3(0, 1, 0)

// A placement at `at`, with the part's +z along `forward` and its +y as
// near `up` as it can be.
export function place(at: Vec3 | Vector3, forward: Vector3, up: Vector3 = UP): Matrix4 {
  const z = forward.clone().normalize()
  let x = new Vector3().crossVectors(up, z)
  if (x.lengthSq() < 1e-8) x = new Vector3().crossVectors(new Vector3(1, 0, 0), z)
  x.normalize()
  const y = new Vector3().crossVectors(z, x)
  const m = new Matrix4().makeBasis(x, y, z)
  const p = at instanceof Vector3 ? at : new Vector3(...at)
  return m.setPosition(p)
}

// A direction from a compass turn about y, where 0 faces +z, and a rise
// above level, both in radians.
export function heading(turn: number, rise: number) {
  return new Vector3(Math.sin(turn) * Math.cos(rise), Math.sin(rise), Math.cos(turn) * Math.cos(rise))
}

// Where a blade's midrib ends and which way it points there, in the
// blade's own frame, for a part that carries on from its tip.
export function bladeTip(blade: Blade): Matrix4 {
  const droop = blade.droop ?? 0
  const slope = Math.atan2(-2 * droop, blade.length)
  return new Matrix4().makeRotationX(-slope).setPosition(0, -droop, blade.length)
}

export class Foliage {
  private positions: number[] = []
  private indices: number[] = []
  private at = new Vector3()

  private vertex(m: Matrix4, x: number, y: number, z: number) {
    this.at.set(x, y, z).applyMatrix4(m)
    this.positions.push(this.at.x, this.at.y, this.at.z)
    return this.positions.length / 3 - 1
  }

  blade(b: Blade, m: Matrix4) {
    const rows = b.rows ?? 12
    const cols = b.cols ?? 3
    const droop = b.droop ?? 0
    const fold = b.fold ?? 0
    const curl = b.curl ?? 0
    const sinus = b.sinus ?? 0
    const wave = b.wave ?? 0
    const twist = b.twist ?? 0
    const lift = b.lift ?? 0
    const shift = b.centered ? -b.length / 2 : 0
    const first = this.positions.length / 3
    const across = cols * 2 + 1
    for (let r = 0; r <= rows; r++) {
      const t = r / rows
      const half = (b.width / 2) * b.outline(t)
      const spin = twist * t
      for (let c = -cols; c <= cols; c++) {
        const u = c / cols
        let x = u * half
        let z = t * b.length + shift - sinus * b.length * Math.abs(u) ** 1.5 * (1 - t) ** 3
        let y = fold * Math.abs(x) - droop * t * t - curl * u * u + lift
        y += wave * u * u * Math.sin(t * 19 + u * 3)
        if (spin) {
          const cx = x * Math.cos(spin) - y * Math.sin(spin)
          y = x * Math.sin(spin) + y * Math.cos(spin)
          x = cx
        }
        z = Math.max(z, shift - sinus * b.length)
        this.vertex(m, x, y, z)
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < across - 1; c++) {
        if (b.keep) {
          const u = (c + 0.5 - cols) / cols
          const t = (r + 0.5) / rows
          if (!b.keep(u, t)) continue
        }
        const a = first + r * across + c
        const d = a + across
        this.indices.push(a, d, a + 1, a + 1, d, d + 1)
      }
    }
  }

  // Any geometry, placed by `m`.
  add(geometry: BufferGeometry, m?: Matrix4) {
    const g = geometry
    const pos = g.getAttribute('position')
    const first = this.positions.length / 3
    for (let i = 0; i < pos.count; i++) {
      this.at.fromBufferAttribute(pos, i)
      if (m) this.at.applyMatrix4(m)
      this.positions.push(this.at.x, this.at.y, this.at.z)
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.indices.push(first + g.index.getX(i))
    else for (let i = 0; i < pos.count; i++) this.indices.push(first + i)
    geometry.dispose()
  }

  // A stem through the points, tapering from r0 to r1.
  stem(points: Vec3[], r0: number, r1 = r0, m?: Matrix4, sides = 6) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)))
    const segments = Math.max(4, Math.round(curve.getLength() / 0.03))
    const tube = new TubeGeometry(curve, Math.min(segments, 48), 1, sides, false)
    const pos = tube.getAttribute('position')
    const center = new Vector3()
    const count = Math.min(segments, 48)
    for (let i = 0; i <= count; i++) {
      curve.getPointAt(i / count, center)
      const r = r0 + (r1 - r0) * (i / count)
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j
        this.at.fromBufferAttribute(pos, k).sub(center).multiplyScalar(r).add(center)
        pos.setXYZ(k, this.at.x, this.at.y, this.at.z)
      }
    }
    this.add(tube, m)
  }

  get empty() {
    return this.indices.length === 0
  }

  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}

// Turns a part about its own +z, the way a leaf rolls on its stalk.
export function roll(m: Matrix4, angle: number) {
  return m.clone().multiply(new Matrix4().makeRotationZ(angle))
}

// A frame moved along its own axes.
export function along(m: Matrix4, x: number, y: number, z: number) {
  return m.clone().multiply(new Matrix4().makeTranslation(x, y, z))
}

// A stalk that leaves at `from` radians above level, turning in the one
// vertical plane toward `to` at its end, the way a palm frond arches over.
// The bend says how late it turns: above one it rises straight for longer.
export function arch(start: Vector3, turn: number, from: number, to: number, length: number, bend = 1.3, steps = 16) {
  const points = [start.clone()]
  const tangents: Vector3[] = []
  let at = start.clone()
  for (let i = 0; i <= steps; i++) {
```

### 3. `src/scene/decor/lightMaterials.tsx`

- **原文件链接**: [src/scene/decor/lightMaterials.tsx](https://github.com/CarlesRojas/ha-diorama/blob/main/src/scene/decor/lightMaterials.tsx) | **筛选评分**: 16 | **显示行数**: 75/75

```tsx
import { useEased } from '#/scene/decor/ease.ts'
import { Material } from '#/scene/decor/parts.tsx'
import type { ItemState } from '#/scene/decor/state.ts'
import { useMemo } from 'react'
import { Color } from 'three'

export type LightState = ItemState

// Materials of the light family. The shade glows when on: an emissive tint
// scaled by level, plus a point light so the room picks it up.
export function ShadeMaterial({
  color,
  material = 'matte',
  state,
  solid = false,
}: {
  color: string
  material?: string
  state: LightState | null
  // Painted metal glows with the light it catches but never turns see
  // through.
  solid?: boolean
}) {
  const glow = state?.glow ?? [1, 1, 1]
  // Eased, so a lamp fades up and down and follows a dimmer smoothly
  // instead of stepping with each update.
  const lit = useEased(state?.on ? (state.level ?? 1) : 0, 9)
  // A colored light on a chalky shade was barely a tint, since the shade's
  // own color carried the surface. The shade takes the light's color as it
  // comes up, so a green lamp reads green from across the room.
  const [gr, gg, gb] = glow
  const tint = useMemo(
    () => new Color(color).lerp(new Color(gr, gg, gb), 0.85 * lit).getStyle(),
    [color, gr, gg, gb, lit],
  )
  return (
    <Material
      material={material}
      color={tint}
      doubleSide
      // Parchment and opal glass are not walls. A lit shade turns slightly
      // translucent, so the bulb shows through it, and it still stops enough
      // of the light to throw a shadow.
      opacity={solid ? 1 : 1 - 0.22 * lit}
      emissive={[glow[0], glow[1], glow[2]]}
      // Kept under one: past that the tone mapping rolls a bright color off
      // toward white, which is what made a colored lamp read as pale.
      emissiveIntensity={lit * (0.15 + lit * 0.35)}
    />
  )
}

// Colored glass the bulb shines through, like a banker's lamp's green shade.
// It glows its own color when on rather than taking the light's, so a lit
// shade still reads green instead of going dark against the lit inside.
export function TintedGlassMaterial({
  color,
  material = 'ceramic',
  state,
}: {
  color: string
  material?: string
  state: LightState | null
}) {
  const lit = useEased(state?.on ? (state.level ?? 1) : 0, 9)
  const glow = useMemo(() => new Color(color), [color])
  return (
    <Material material={material} color={color} emissive={[glow.r, glow.g, glow.b]} emissiveIntensity={lit * 0.6} />
  )
}

export function BaseMaterial({ color, material = 'matte' }: { color: string; material?: string }) {
  return <Material material={material} color={color} />
}
```

### 4. `src/tiles/cards/Camera.tsx`

- **原文件链接**: [src/tiles/cards/Camera.tsx](https://github.com/CarlesRojas/ha-diorama/blob/main/src/tiles/cards/Camera.tsx) | **筛选评分**: 13 | **显示行数**: 91/91

```tsx
import { entityName, formatState, moreInfo, runAction, type TileEnv } from '#/tiles/actions.ts'
import { useTileGestures } from '#/tiles/gestures.ts'
import type { TileConfig } from '#/tiles/host.tsx'
import { useEffect, useState } from 'react'

export type CameraConfig = TileConfig & {
  camera_view?: 'auto' | 'live'
  // Width to height, like 16:9. Used while the card's height follows its
  // content, which it does unless grid_options sets a number of rows.
  aspect_ratio?: string
}

type Helpers = { createCardElement: (config: Record<string, unknown>) => HTMLElement }
declare global {
  interface Window {
    loadCardHelpers?: () => Promise<Helpers>
  }
}

// Home Assistant's picture element is only loaded once a card that needs it
// is. Building a picture entity card that is never shown loads it.
function useImageElement() {
  const [ready, setReady] = useState(() => customElements.get('hui-image') !== undefined)
  useEffect(() => {
    if (ready) return
    let live = true
    customElements.whenDefined('hui-image').then(() => live && setReady(true))
    window
      .loadCardHelpers?.()
      .then(helpers => helpers.createCardElement({ type: 'picture-entity', entity: 'camera.none' }))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [ready])
  return ready
}

type Props = { env: TileEnv; config: CameraConfig }

// A camera picture, or an image entity's, that fills the tile, with its
// name and its state under it over a dark fade at the bottom. A tap or a
// hold opens it bigger.
export default function Camera({ env, config }: Props) {
  const entity = env.hass.states[config.entity!]
  const ready = useImageElement()
  const open = () => moreInfo(env.host, config.entity)
  const { pressed, handlers } = useTileGestures({
    haptics: config.haptic !== false,
    onTap: () => runAction(env, config.tap_action, open),
    onHold: () => runAction(env, config.hold_action, open),
    onDoubleTap:
      config.double_tap_action && config.double_tap_action.action !== 'none'
        ? () => runAction(env, config.double_tap_action, open)
        : undefined,
  })
  // An image entity is a still picture that changes now and then.
  const still =
    config.entity?.startsWith('image.') && typeof entity?.attributes.entity_picture === 'string'
      ? entity.attributes.entity_picture
      : null
  const fixed = typeof config.grid_options?.rows === 'number'
  const ratio = (config.aspect_ratio ?? '16:9').replace(':', '/')
  return (
    <div
      {...handlers}
      role="button"
      tabIndex={0}
      aria-label={entityName(config, entity)}
      data-pressed={pressed || undefined}
      className="dio-tile dio-camera"
      style={fixed ? undefined : { aspectRatio: ratio, height: 'auto' }}
    >
      {ready && (
        <hui-image
          className="dio-camera-image"
          hass={env.hass}
          cameraImage={still ? undefined : config.entity}
          image={still ?? undefined}
          cameraView={config.camera_view ?? 'auto'}
          fitMode="cover"
        />
      )}
      <div className="dio-camera-overlay">
        <div className="dio-name">{entityName(config, entity)}</div>
        {entity && <div className="dio-state">{formatState(env.hass, entity)}</div>}
      </div>
    </div>
  )
}
```

### 5. `src/tiles/features/light.tsx`

- **原文件链接**: [src/tiles/features/light.tsx](https://github.com/CarlesRojas/ha-diorama/blob/main/src/tiles/features/light.tsx) | **筛选评分**: 13 | **显示行数**: 205/205

```tsx
import { callService, formatState } from '#/tiles/actions.ts'
import {
  domainOf,
  listOf,
  MenuPill,
  numberOf,
  optionWord,
  press,
  SlimSlider,
  TogglePill,
  type FeatureProps,
} from '#/tiles/features/parts.tsx'
import { kelvinToRgb } from '#/signals.ts'
import type { EntityState } from '#/types.ts'
import type { CSSProperties } from 'react'
import { t } from '#/tiles/i18n.ts'

// The features of a light, and the switch any on and off entity can have.

const COLOR_MODES = ['hs', 'xy', 'rgb', 'rgbw', 'rgbww']

const colorModes = (entity: EntityState) => listOf(entity, 'supported_color_modes')
export const dims = (entity: EntityState) => colorModes(entity).some(mode => mode !== 'onoff')
export const warms = (entity: EntityState) => colorModes(entity).includes('color_temp')
export const colors = (entity: EntityState) => colorModes(entity).some(mode => COLOR_MODES.includes(mode))

// Whether the light shines in a color or in a white right now. Home
// Assistant still gives a hue for a white, and a white for some colors, so
// only the mode says which one it is in.
const mode = (entity: EntityState) => entity.attributes.color_mode
export const inColor = (entity: EntityState) => COLOR_MODES.includes(mode(entity) as string)
export const inWhite = (entity: EntityState) => mode(entity) === 'color_temp'

// The color a white of so many kelvin looks like.
export const rgb = (kelvin: number) => `rgb(${kelvinToRgb(kelvin).map(c => Math.round(c * 255))})`

// How warm or cool its white is, along a slim bar beside the icon that
// runs from candle light to daylight.
export function ColorTemp({ env, entity, onPreview }: FeatureProps) {
  const min = numberOf(entity, 'min_color_temp_kelvin') ?? 2000
  const max = numberOf(entity, 'max_color_temp_kelvin') ?? 6500
  const kelvin = numberOf(entity, 'color_temp_kelvin') ?? Math.round((min + max) / 2)
  const stops = [0, 0.25, 0.5, 0.75, 1].map(t => `${rgb(min + (max - min) * t)} ${t * 100}%`)
  const format = kelvinText
  return (
    <SlimSlider
      label={t('Color temperature')}
      value={kelvin}
      min={min}
      max={max}
      step={50}
      track={`linear-gradient(90deg, ${stops.join(', ')})`}
      format={format}
      idle={inColor(entity)}
      onMove={(v, sent) => onPreview?.(v === null ? null : { state: format(v), color: rgb(v), sent })}
      onChange={v => callService(env.hass, 'light.turn_on', { entity_id: entity.entity_id, color_temp_kelvin: v })}
    />
  )
}

// What a light's white says on its tile, in kelvin.
export const kelvinText = (v: number) => `${Math.round(v / 50) * 50} K`

const NAMES: [number, string][] = [
  [15, 'Red'],
  [40, 'Orange'],
  [65, 'Yellow'],
  [150, 'Green'],
  [195, 'Cyan'],
  [255, 'Blue'],
  [290, 'Purple'],
  [335, 'Pink'],
  [360, 'Red'],
]

// The name of the hue a light shines in, for its tile.
export const hueText = (hue: number) => t(NAMES.find(([upTo]) => hue <= upTo)?.[1] ?? 'Red')

// What a light's white or color reads on its tile, while it shines in it.
export const tempState = (entity: EntityState) => {
  const kelvin = numberOf(entity, 'color_temp_kelvin')
  return kelvin == null || inColor(entity) ? undefined : kelvinText(kelvin)
}
export const hueState = (entity: EntityState) => {
  const hs = entity.attributes.hs_color
  return Array.isArray(hs) && typeof hs[0] === 'number' && !inWhite(entity) ? hueText(hs[0]) : undefined
}

// The hue a light's hue looks like, as the angle of the color in OKLCH.
function perceivedHue(hue: number) {
  const [r, g, b] = [0, 8, 4].map(n => {
    const k = (n + hue / 30) % 12
    const c = 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return (Math.atan2(bb, a) * 180) / Math.PI
}

// A hue drawn at the same lightness and a moderate strength as every
// other, so none, like the greens and yellows, glares brighter than the rest.
const soft = (hue: number) => `oklch(0.71 0.175 ${perceivedHue(hue).toFixed(1)})`

const HUES = Array.from({ length: 13 }, (_, i) => i * 30)
  .map(h => `${soft(h)} ${(h / 360) * 100}%`)
  .join(', ')

// The hue it shines in, along a slim rainbow beside the icon.
export function Hue({ env, entity, onPreview }: FeatureProps) {
  const hs = entity.attributes.hs_color
  const hue = Array.isArray(hs) ? Math.round(hs[0]) : 0
  const saturation = Array.isArray(hs) && hs[1] > 20 ? hs[1] : 100
  const format = hueText
  return (
    <SlimSlider
      label={t('Color')}
      value={hue}
      min={0}
      max={360}
      track={`linear-gradient(90deg, ${HUES})`}
      format={format}
      idle={inWhite(entity)}
      onMove={(v, sent) =>
        onPreview?.(v === null ? null : { state: format(v), color: `hsl(${v} 100% ${100 - saturation / 2}%)`, sent })
      }
      onChange={v => callService(env.hass, 'light.turn_on', { entity_id: entity.entity_id, hs_color: [v, saturation] })}
    />
  )
}

type Swatch = { label: string; color: string; data: Record<string, unknown> }

// A few colors a press away: warm, neutral and cool white for a light that
// has whites, and a handful of hues for one that has colors.
export function ColorFavorites({ env, entity }: FeatureProps) {
  const whites: Swatch[] = warms(entity)
    ? [2700, 4000, 6000].map(k => ({ label: `${k} K`, color: rgb(k), data: { color_temp_kelvin: k } }))
    : []
  const hues: Swatch[] = colors(entity)
    ? [
        ['Red', 0],
        ['Orange', 30],
        ['Green', 130],
        ['Blue', 220],
        ['Purple', 280],
      ].map(([label, h]) => ({
        label: t(label as string),
        color: soft(h as number),
        data: { hs_color: [h, 100] },
      }))
    : []
  const swatches = [...whites, ...hues].slice(0, 7)
  return (
    <div className="dio-swatches" role="group" aria-label={t('Favorite colors')}>
      {swatches.map(swatch => (
        <button
          key={swatch.label}
          type="button"
          aria-label={swatch.label}
          title={swatch.label}
          className="dio-swatch"
          style={{ '--_swatch': swatch.color } as CSSProperties}
          {...press(() => callService(env.hass, 'light.turn_on', { entity_id: entity.entity_id, ...swatch.data }))}
        />
      ))}
    </div>
  )
}

// One of the light's effects, from a menu.
export function Effect({ env, entity }: FeatureProps) {
  const effect = typeof entity.attributes.effect === 'string' ? entity.attributes.effect : null
  return (
    <MenuPill
      icon="ph:magic-wand"
      label={t('Effect')}
      options={listOf(entity, 'effect_list')}
      current={effect}
      word={option => optionWord(env.hass, entity, option, 'effect')}
      onPick={option => callService(env.hass, 'light.turn_on', { entity_id: entity.entity_id, effect: option })}
    />
  )
}

const ON_STATES = ['on', 'open', 'opening']

// A pill to turn it on or off, under the dial, pressed while it is on.
export function Toggle({ env, entity }: FeatureProps) {
  const domain = domainOf(entity)
  const on = ON_STATES.includes(entity.state)
  const service = domain === 'valve' ? (on ? 'close_valve' : 'open_valve') : on ? 'turn_off' : 'turn_on'
  return (
    <TogglePill
      icon="ph:power"
      label={formatState(env.hass, entity)}
      on={on}
      onToggle={() => callService(env.hass, `${domain}.${service}`, { entity_id: entity.entity_id })}
    />
  )
}
```

### 6. `src/scene/CameraRig.tsx`

- **原文件链接**: [src/scene/CameraRig.tsx](https://github.com/CarlesRojas/ha-diorama/blob/main/src/scene/CameraRig.tsx) | **筛选评分**: 12 | **显示行数**: 220/703（已截断）

```tsx
import {
  CAMERA_FIT_MARGIN,
  CAMERA_FLIGHT_S,
  CAMERA_NARROW_PX,
  CAMERA_ROOM_FIT_MARGIN,
  CAMERA_SPILL,
  CAMERA_TURN_S,
} from '#/constants.ts'
import { passageFootprint, passagesOf } from '#/geometry/passages.ts'
import { pieceOutline } from '#/lib/floors.ts'
import { held } from '#/scene/drags.ts'
import { flights } from '#/scene/flights.ts'
import { fitView, frameRooms, sceneHeight } from '#/scene/framing.ts'
import { multiTouchSince, sent } from '#/scene/touches.ts'
import type { CameraView, DecorationConfig, RoomConfig } from '#/types.ts'
import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, type RefObject } from 'react'
import { MathUtils, Spherical, Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three/examples/jsm/controls/OrbitControls.js'

// What the outside can ask of the camera: where it is now, as a view that
// can be saved, to travel to a saved view, and to go back to the view it
// opened with. It also says where it would stand to look at one room alone,
// which is the view of a room that has none saved, and where it stands to
// show a room in this card, its saved view fitted to the card's shape.
export type CameraHandle = {
  view: () => CameraView
  frame: (room?: RoomConfig) => CameraView
  show: (room: RoomConfig) => CameraView
  flyTo: (view: CameraView) => void
  reset: () => void
}

type Props = {
  rooms: RoomConfig[]
  decorations: DecorationConfig[]
  // Whether the wheel zooms. In a card on a dashboard that scrolls it
  // scrolls the page instead.
  wheelZoom?: boolean
  // The angle to open with, closer in when the whole plan fits. Without one
  // the camera frames the plan from the standard side.
  view?: CameraView
  // The rooms the view of the whole home frames, as room ids. Every room
  // when empty or none of them is there.
  framed?: string[]
  // The room the card has flown to, which the camera keeps fitted to the
  // card as it changes shape until the viewer moves it.
  focus?: string | null
  // The floor of the home in view. On another one the camera starts over,
  // landing on its whole floor or on the room in focus, with no flight.
  floor?: string | null
  handle?: RefObject<CameraHandle | null>
  // Told when the camera leaves the view it opened with, and when it is
  // back there.
  onAway?: (away: boolean) => void
}

// How far the pointer has to come, in pixels, before a press is a drag.
const DRAG_SLOP_PX = 6
// How far two fingers have to spread or slide before they are read as a
// pinch or a drag.
const PAIR_SLOP_PX = 12
// How fast a finger turns the camera, against a mouse at 1.
const TOUCH_ROTATE_SPEED = 0.5
// How far the mouse drags with the wheel pressed to halve or double the
// camera's distance. The controls would step the zoom by a fixed part on
// every move event, whatever the distance dragged, which is quick or wild
// depending on the mouse, so the drag is measured here instead.
const MOUSE_ZOOM_HALVE_PX = 400

// Scratch for the flight, so no frame allocates.
const A = new Vector3()
const B = new Vector3()
const C = new Vector3()
const D = new Vector3()
const S = new Spherical()

// Where the camera stands around what it looks at: how far, how high up
// and which way round. A flight moves each on its own, so a view from the
// other side of the home is reached by going round it, at the height the
// camera is at, rather than straight across, which passed over the top.
type Stance = { radius: number; phi: number; theta: number }

const stance = (view: CameraView): Stance => {
  S.setFromVector3(A.set(...view.position).sub(B.set(...view.target)))
  return { radius: S.radius, phi: S.phi, theta: S.theta }
}

// A flight under way: where from, where to, the stance at each end, how far
// round to turn, how long it takes and how far along it is, 0 to 1. A flight
// home lands the camera back on the view it opened with.
type Flight = {
  from: CameraView
  to: CameraView
  a: Stance
  b: Stance
  around: number
  duration: number
  t: number
  // When the flight last moved, in milliseconds. Frames are drawn only when
  // asked for, so the frame that starts a flight may come seconds after the
  // one before it, and the time between the two is not time flown: counted
  // as such, the camera jumped most of the way and only flew the rest.
  last: number
  home: boolean
}

// The most a single frame may carry a flight forward, in seconds. A stall
// mid flight picks up where it was rather than skipping ahead.
const MAX_STEP_S = 0.1

// The shortest way round from one heading to another, in radians.
const turn = (from: number, to: number) => MathUtils.euclideanModulo(to - from + Math.PI, 2 * Math.PI) - Math.PI

const round = (v: number) => Math.round(v * 100) / 100
const triple = (v: Vector3): [number, number, number] => [round(v.x), round(v.y), round(v.z)]

// Puts the camera at its view on mount and whenever the plan or the viewport
// change. No animation. Once the viewer has orbited, panned or zoomed, the
// camera is theirs and is never moved again, so editing the plan does not
// throw the view away. A flight to a saved view is the one exception, and
// the camera is the viewer's again the moment it lands.
export default function CameraRig({
  rooms,
  decorations,
  view,
  framed,
  focus,
  floor = null,
  handle,
  onAway,
  wheelZoom = false,
}: Props) {
  const camera = useThree(state => state.camera)
  const size = useThree(state => state.size)
  const controls = useThree(state => state.controls) as OrbitControlsImpl | null
  const invalidate = useThree(state => state.invalidate)
  // Where the scene hears its pointer events: the element around the
  // canvas that three fiber listens on.
  const canvas = useThree(state => (state.events.connected as HTMLElement | undefined) ?? state.gl.domElement)
  const moved = useRef(false)
  // Whether the camera stands where it was last sent, untouched since.
  const resting = useRef(true)
  const flight = useRef<Flight | null>(null)
  // The fade around a focused room reads how long the flight there takes.
  useLayoutEffect(() => {
    flights.set(camera, flight)
  }, [camera])
  // Whether the camera has left the view it opened with. Only a change is
  // reported, and to whatever was passed last.
  const away = useRef(false)
  const latestAway = useRef(onAway)
  useLayoutEffect(() => {
    latestAway.current = onAway
  })
  const setAway = (value: boolean) => {
    if (away.current === value) return
    away.current = value
    latestAway.current?.(value)
  }

  const place = useCallback(
    (position: Vector3, target: Vector3) => {
      camera.position.copy(position)
      camera.lookAt(target)
      camera.updateProjectionMatrix()
      if (controls) {
        controls.target.copy(target)
        controls.update()
      }
    },
    [camera, controls],
  )

  // The target is what the controls orbit around. Without controls the
  // camera looks a fixed way, and a point ahead of it stands in.
  const current = (): CameraView => {
    const target = controls ? controls.target : camera.getWorldDirection(new Vector3()).add(camera.position)
    return { position: triple(camera.position), target: triple(target) }
  }

  // A saved view, or none, fitted to the card's shape around these rooms:
  // kept when they all show in it, and otherwise backed off along its angle
  // until they do. Either way the angle then frames them closely, so they
  // fill the card. With no view they are framed from the standard side.
  // A narrow card, as on a phone, has the home and a room spill a little
  // past its sides so they fill it. A wider one frames them right to its
  // edges, whole.
  const narrow = size.width < CAMERA_NARROW_PX
  const spill = narrow ? CAMERA_SPILL : 1
  const homeMargin = narrow ? CAMERA_FIT_MARGIN : 1

  const fit = (
    saved: CameraView | undefined,
    shown: RoomConfig[],
    items: DecorationConfig[],
    margin = homeMargin,
    whole: RoomConfig[] = [],
  ): CameraView => {
    const aspect = size.width / size.height
    const height = sceneHeight(items)
    const { position, target } = saved
      ? fitView(saved, shown, aspect, height, margin, true, spill, whole)
      : frameRooms(shown, aspect, height, undefined, margin, true, spill, whole)
    return { position: triple(position), target: triple(target) }
  }

  // What the view of the whole home frames: the chosen rooms and what is
  // in them, or all of it.
  const chosen = rooms.filter(room => framed?.includes(room.id))
  const homeRooms = chosen.length > 0 ? chosen : rooms
  const homeItems =
    chosen.length > 0 ? decorations.filter(item => chosen.some(room => room.id === item.room)) : decorations

  // The view the camera opened with.
  const home = () => fit(view, homeRooms, homeItems)

  // One room alone, filling the picture, looked at from the same side and
  // height as the opening view, so flying there only closes in.
  // With no room, the whole plan from the standard side, which is the view
```

