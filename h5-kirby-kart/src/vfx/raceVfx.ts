import * as THREE from 'three';
import { SeededRng } from '../core/rng';
import { KartController } from '../entities/kartController';

interface SparkParticle {
  alive: boolean;
  age: number;
  life: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  scale: number;
  color: THREE.Color;
  spin: number;
}

const MAX_PARTICLES = 360;

// 三档漂移火花饱满饱和配色（避免过度加色混合洗成纯白，蓝 → 橙 → 紫三档肉眼一秒分明！）
const COLOR_TIER_0 = new THREE.Color(0.85, 0.94, 1.05);
const COLOR_TIER_1 = new THREE.Color(0.06, 0.72, 1.85); // 1 档：浓郁电光蓝火花
const COLOR_TIER_2 = new THREE.Color(1.85, 0.52, 0.04); // 2 档：炽热琥珀橙火花
const COLOR_TIER_3 = new THREE.Color(1.42, 0.14, 1.95); // 3 档：绚丽极光紫火花
const COLOR_BOOST_GOLD = new THREE.Color(1.82, 1.08, 0.08);
const COLOR_BOOST_PINK = new THREE.Color(1.78, 0.22, 0.95);
const COLOR_STAR_BURST = new THREE.Color(1.92, 1.38, 0.14);

/**
 * 街机竞速立体特效系统（零每帧内存分配）：
 * - 三档蓝→橙→紫飞溅立体菱形火花粒子（InstancedMesh）
 * - 每辆车双尾喷口动态发光喷焰锥（涡轮冲刺瞬间爆燃拉长）
 * - 吃星 / 空中特技爆星粒子
 * - 2D 放射速度线（随涡轮与高速动态浮现）
 */
export class RaceVfxSystem {
  private particles: SparkParticle[] = [];
  private cursor = 0;
  private instMesh: THREE.InstancedMesh;
  private jetFlames = new Map<string, [THREE.Mesh, THREE.Mesh]>();
  private rng = new SeededRng(4178);

  private speedlineCanvas: HTMLCanvasElement;
  private speedlineCtx: CanvasRenderingContext2D;
  private speedlineIntensity = 0;

  // 零分配临时计算对象
  private _dummy = new THREE.Object3D();
  private _tireL = new THREE.Vector3();
  private _tireR = new THREE.Vector3();
  private _backDir = new THREE.Vector3();
  private _sideDir = new THREE.Vector3();
  private _colorScratch = new THREE.Color();

  private flameGeo: THREE.ConeGeometry;
  private flameMaterials: THREE.MeshBasicMaterial[] = [];

  constructor(scene: THREE.Scene, speedlineCanvas: HTMLCanvasElement) {
    this.speedlineCanvas = speedlineCanvas;
    this.speedlineCtx = speedlineCanvas.getContext('2d')!;
    this.resizeSpeedlineCanvas();

    // 立体八面菱晶火花几何（放大轮廓，过弯漂移和截图中一眼拉满爽感）
    const sparkGeo = new THREE.OctahedronGeometry(0.24, 0);
    sparkGeo.scale(0.72, 0.72, 2.35);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
      transparent: true,
      opacity: 0.96,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });

    this.instMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, MAX_PARTICLES);
    this.instMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instMesh.frustumCulled = false;

    const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        alive: false,
        age: 0,
        life: 0.3,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        scale: 1,
        color: new THREE.Color(1, 1, 1),
        spin: 0,
      });
      this.instMesh.setMatrixAt(i, zeroMat);
      this.instMesh.setColorAt(i, COLOR_TIER_0);
    }
    this.instMesh.instanceMatrix.needsUpdate = true;
    if (this.instMesh.instanceColor) this.instMesh.instanceColor.needsUpdate = true;
    scene.add(this.instMesh);

    // 共享双尾喷焰锥几何（尖端朝 -Z 车尾后方）
    this.flameGeo = new THREE.ConeGeometry(0.19, 1.35, 10, 1, true);
    this.flameGeo.rotateX(-Math.PI / 2);
    this.flameGeo.translate(0, 0, -0.68);
  }

  /** 为每辆车挂上左右两束发光尾喷焰 */
  attachKartFlames(kart: KartController): void {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.18, 0.85, 1.65),
      toneMapped: false,
      transparent: true,
      opacity: 0.9,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.flameMaterials.push(mat);

    const flameL = new THREE.Mesh(this.flameGeo, mat);
    const flameR = new THREE.Mesh(this.flameGeo, mat);
    flameL.position.set(0.36, 0.65, -1.46);
    flameR.position.set(-0.36, 0.65, -1.46);
    flameL.visible = false;
    flameR.visible = false;
    kart.root.add(flameL, flameR);
    this.jetFlames.set(kart.profile.id, [flameL, flameR]);
  }

  private spawn(
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    color: THREE.Color,
    scale: number,
    life: number,
  ): void {
    const p = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    p.alive = true;
    p.age = 0;
    p.life = life;
    p.pos.copy(pos);
    p.vel.copy(vel);
    p.scale = scale;
    p.color.copy(color);
    p.spin = this.rng.range(-10, 10);
  }

  /** 吃星 / 空中特技 / 漂移升级爆发一圈金粉星光 */
  burstStars(worldPos: THREE.Vector3, count = 18, color = COLOR_STAR_BURST): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + this.rng.range(-0.15, 0.15);
      const speed = this.rng.range(6.5, 14.5);
      const vel = new THREE.Vector3(
        Math.cos(a) * speed,
        this.rng.range(3.5, 9.5),
        Math.sin(a) * speed,
      );
      this.spawn(worldPos, vel, color, this.rng.range(0.95, 1.65), this.rng.range(0.32, 0.58));
    }
  }

  /** 释放涡轮瞬间喷出一股绚烂尾焰火花束 */
  burstBoost(kart: KartController, tier = 2): void {
    const [exL, exR] = kart.getExhaustWorldPositions();
    const col =
      tier === 3 ? COLOR_TIER_3 : tier === 2 ? COLOR_BOOST_GOLD : tier === 1 ? COLOR_TIER_1 : COLOR_BOOST_PINK;
    this._backDir.set(-Math.sin(kart.heading), 0.16, -Math.cos(kart.heading)).normalize();
    for (let i = 0; i < 16; i++) {
      const origin = i % 2 === 0 ? exL : exR;
      const vel = this._backDir
        .clone()
        .multiplyScalar(this.rng.range(10, 22))
        .add(new THREE.Vector3(this.rng.range(-4, 4), this.rng.range(0.8, 4.5), this.rng.range(-4, 4)));
      this.spawn(origin, vel, col, this.rng.range(1.1, 1.85), this.rng.range(0.24, 0.44));
    }
  }

  update(dt: number, elapsed: number, karts: KartController[], player: KartController): void {
    // 1. 驱动每辆车的漂移三档火花 + 动态尾焰
    for (const kart of karts) {
      const [exL, exR] = kart.getExhaustWorldPositions();
      const flames = this.jetFlames.get(kart.profile.id);
      if (flames) {
        const [fL, fR] = flames;
        const boosting = kart.boostTimer > 0;
        const active = boosting || kart.drifting || kart.speed > 32;
        fL.visible = active;
        fR.visible = active;
        if (active) {
          const mat = fL.material as THREE.MeshBasicMaterial;
          if (boosting) {
            const pulse = 1.65 + Math.sin(elapsed * 42) * 0.35;
            fL.scale.set(1.28, 1.28, pulse * 1.55);
            fR.scale.set(1.28, 1.28, pulse * 1.55);
            mat.color.copy(kart.boostPower > 18 ? COLOR_TIER_3 : COLOR_BOOST_GOLD);
          } else if (kart.drifting && kart.driftTier > 0) {
            const pulse = 0.9 + kart.driftTier * 0.34 + Math.sin(elapsed * 36) * 0.2;
            fL.scale.set(0.95, 0.95, pulse);
            fR.scale.set(0.95, 0.95, pulse);
            mat.color.copy(
              kart.driftTier === 3
                ? COLOR_TIER_3
                : kart.driftTier === 2
                  ? COLOR_TIER_2
                  : COLOR_TIER_1,
            );
          } else {
            const pulse = 0.45 + Math.sin(elapsed * 28) * 0.12;
            fL.scale.set(0.7, 0.7, pulse);
            fR.scale.set(0.7, 0.7, pulse);
            mat.color.setRGB(0.25, 0.95, 1.55);
          }
        }
      }

      // 漂移时从双后轮 + 双尾喷口喷出蓝 → 橙 → 紫三档亮丽火花！
      if (kart.drifting && !kart.airborne && kart.speed > 14) {
        kart.getRearTireWorldPositions(this._tireL, this._tireR);
        this._backDir.set(-Math.sin(kart.heading), 0.25, -Math.cos(kart.heading)).normalize();
        this._sideDir.set(-Math.cos(kart.heading), 0, Math.sin(kart.heading)).normalize();

        const sparkCol =
          kart.driftTier === 3
            ? COLOR_TIER_3
            : kart.driftTier === 2
              ? COLOR_TIER_2
              : kart.driftTier === 1
                ? COLOR_TIER_1
                : COLOR_TIER_0;

        // 主角火花更饱满醒目，AI 保持轻量克制不抢镜头
        const emitCount = kart.profile.isPlayer
          ? kart.driftTier === 3
            ? 7
            : kart.driftTier >= 1
              ? 5
              : 3
          : kart.driftTier >= 1
            ? 2
            : 0;

        for (let n = 0; n < emitCount; n++) {
          const origin = n % 2 === 0 ? this._tireL : this._tireR;
          const outSign = n % 2 === 0 ? 1 : -1;
          const vel = this._backDir
            .clone()
            .multiplyScalar(this.rng.range(7, 15))
            .addScaledVector(this._sideDir, outSign * this.rng.range(2.2, 6.2))
            .add(new THREE.Vector3(0, this.rng.range(1.6, 5.4), 0));
          const scale =
            (kart.driftTier === 3 ? 1.48 : kart.driftTier === 2 ? 1.25 : 1.0) *
            this.rng.range(0.75, 1.25);
          this.spawn(origin, vel, sparkCol, scale, this.rng.range(0.18, 0.34));
        }

        // 2 档以上时，尾喷口额外同步炸出星芒火花
        if (kart.profile.isPlayer && kart.driftTier >= 2) {
          const ex = this.rng.next() > 0.5 ? exL : exR;
          const vel = this._backDir
            .clone()
            .multiplyScalar(this.rng.range(9, 17))
            .add(new THREE.Vector3(this.rng.range(-2.2, 2.2), this.rng.range(0.6, 3.6), this.rng.range(-2.2, 2.2)));
          this.spawn(ex, vel, sparkCol, this.rng.range(1.1, 1.55), 0.24);
        }
      }

      // 涡轮冲刺期间持续拉出轻盈能量星尾迹
      if (kart.boostTimer > 0 && kart.profile.isPlayer) {
        const ex = this.rng.next() > 0.5 ? exL : exR;
        const col = kart.boostPower > 18 ? COLOR_TIER_3 : COLOR_BOOST_GOLD;
        const vel = new THREE.Vector3(
          -Math.sin(kart.heading) * 10 + this.rng.range(-2, 2),
          this.rng.range(0.5, 2.5),
          -Math.cos(kart.heading) * 10 + this.rng.range(-2, 2),
        );
        this.spawn(ex, vel, col, this.rng.range(0.9, 1.4), 0.22);
      }
    }

    // 2. 更新全部粒子实例矩阵（零 GC）
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) {
        p.alive = false;
        this._dummy.scale.set(0, 0, 0);
        this._dummy.updateMatrix();
        this.instMesh.setMatrixAt(i, this._dummy.matrix);
        continue;
      }

      p.vel.y -= 16.5 * dt;
      p.pos.addScaledVector(p.vel, dt);
      const t = p.age / p.life;
      const s = p.scale * (1 - t * t);

      this._dummy.position.copy(p.pos);
      this._dummy.lookAt(p.pos.x + p.vel.x, p.pos.y + p.vel.y, p.pos.z + p.vel.z);
      this._dummy.rotateZ(p.spin * p.age);
      this._dummy.scale.set(s, s, s * (1.2 - t * 0.4));
      this._dummy.updateMatrix();
      this.instMesh.setMatrixAt(i, this._dummy.matrix);

      // 核芯刚喷出最亮，尾声温和冷却
      const fade = 1 - t * 0.65;
      this._colorScratch.setRGB(p.color.r * fade, p.color.g * fade, p.color.b * fade);
      this.instMesh.setColorAt(i, this._colorScratch);
    }

    this.instMesh.instanceMatrix.needsUpdate = true;
    if (this.instMesh.instanceColor) this.instMesh.instanceColor.needsUpdate = true;

    // 3. 2D 放射速度线（涡轮爆发 / 高速俯冲时清爽拉满推背感）
    const targetLines =
      player.boostTimer > 0 ? 1.0 : player.speed > 52 ? Math.min(0.65, (player.speed - 52) / 14) : 0;
    this.speedlineIntensity = THREE.MathUtils.lerp(
      this.speedlineIntensity,
      targetLines,
      Math.min(1, dt * 10),
    );
    this.drawSpeedlines(elapsed, player.boostPower > 18 ? '#f4a8ff' : '#fff8d6');
  }

  private drawSpeedlines(elapsed: number, tint: string): void {
    const ctx = this.speedlineCtx;
    const w = this.speedlineCanvas.width;
    const h = this.speedlineCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (this.speedlineIntensity < 0.03) return;

    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(cx, cy);
    const lines = 34;

    ctx.save();
    ctx.strokeStyle = tint;
    ctx.lineCap = 'round';
    for (let i = 0; i < lines; i++) {
      const a = (i / lines) * Math.PI * 2 + Math.sin(elapsed * 22 + i * 3.1) * 0.025;
      const wave = (Math.sin(elapsed * 30 + i * 7.3) + 1) * 0.5;
      const innerR = maxR * (0.58 + wave * 0.16);
      const outerR = maxR * 1.04;
      ctx.globalAlpha = this.speedlineIntensity * (0.24 + wave * 0.42);
      ctx.lineWidth = (1.8 + wave * 3.2) * (window.devicePixelRatio || 1);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
      ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
      ctx.stroke();
    }
    ctx.restore();
  }

  resizeSpeedlineCanvas(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.speedlineCanvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    this.speedlineCanvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
  }

  dispose(): void {
    this.instMesh.parent?.remove(this.instMesh);
    this.instMesh.geometry.dispose();
    (this.instMesh.material as THREE.Material).dispose();
    this.flameGeo.dispose();
    for (const m of this.flameMaterials) m.dispose();
  }
}
