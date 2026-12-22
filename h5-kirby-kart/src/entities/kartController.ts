import * as THREE from 'three';
import type { GameTuning, RacerProfile } from '../config/tuning';
import type { InputState } from '../core/input';
import { TOTAL_LAPS } from '../config/tuning';
import { TrackSpline } from '../track/spline';

export interface KartEvents {
  onHop?: (kart: KartController) => void;
  onDriftTierUp?: (kart: KartController, tier: 1 | 2 | 3) => void;
  onBoost?: (kart: KartController, source: 'drift' | 'pad' | 'trick' | 'star', strength: number, tier?: number) => void;
  onAirTrick?: (kart: KartController) => void;
  onLapAdvance?: (kart: KartController, lap: number) => void;
  onFinish?: (kart: KartController) => void;
  onSplashRescue?: (kart: KartController) => void;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * 街机赛车核心控制器（玩家与 4 辆 AI 共用）
 * 涵盖：三档漂移蓄力涡轮（蓝→橙→紫）、跳台起飞与空中 360° 特技、加速带爆发、车轮旋转打角、车身压弯倾侧、落海星光秒救
 */
export class KartController {
  readonly profile: RacerProfile;
  readonly root: THREE.Group;
  readonly position = new THREE.Vector3();
  readonly velocity = new THREE.Vector3();
  readonly groundNormal = new THREE.Vector3(0, 1, 0);

  heading = 0; // 世界偏航角（0 表示朝 +Z）
  speed = 0; // 标量前进速度 m/s
  vy = 0; // 垂直速度 m/s
  airborne = false;
  airTime = 0;

  // 漂移三档状态
  drifting = false;
  driftDir: -1 | 0 | 1 = 0; // +1 左漂，-1 右漂
  driftCharge = 0;
  driftTier: 0 | 1 | 2 | 3 = 0;
  hopTimer = 0;
  hopOffset = 0;

  // 加速与空中特技
  boostTimer = 0;
  boostPower = 0;
  padCooldown = 0;
  trickDoneInAir = false;
  trickSpin = 0;
  pendingTrickBoost = false;
  starCount = 0;

  // 赛道进度与圈数
  trackT = 0;
  lastTrackT = 0;
  lateral = 0;
  lap = 1; // 1..TOTAL_LAPS
  passedHalfCheckpoint = false;
  totalProgress = 0; // 连续进度（用于精准实时排名）
  finished = false;
  finishTime = 0;
  rank = 1;

  // 落水救援动画
  rescueTimer = 0;
  private rescueFrom = new THREE.Vector3();
  private rescueTo = new THREE.Vector3();

  // 模型子节点引用（由 Blender 精确命名导出）
  private chassisRoot: THREE.Object3D | null = null;
  private driverRoot: THREE.Object3D | null = null;
  private wheelFL: THREE.Object3D | null = null;
  private wheelFR: THREE.Object3D | null = null;
  private wheelBL: THREE.Object3D | null = null;
  private wheelBR: THREE.Object3D | null = null;
  private wheelSpinAngle = 0;
  private visualSteer = 0;
  private visualDriftYaw = 0;
  private visualRoll = 0;
  private squashScaleY = 1;

  // 复用的临时对象（零每帧垃圾分配）
  private _forward = new THREE.Vector3();
  private _right = new THREE.Vector3();
  private _up = new THREE.Vector3();
  private _mat = new THREE.Matrix4();
  private _quatTarget = new THREE.Quaternion();
  private _exhaustL = new THREE.Vector3();
  private _exhaustR = new THREE.Vector3();

  constructor(profile: RacerProfile, modelScene: THREE.Group) {
    this.profile = profile;
    this.root = new THREE.Group();
    this.root.name = `Kart_${profile.id}`;
    this.root.add(modelScene);

    modelScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;
      }
      if (obj.name.startsWith('ChassisRoot')) this.chassisRoot = obj;
      else if (obj.name.startsWith('DriverRoot')) this.driverRoot = obj;
      else if (obj.name === 'Wheel_FL') this.wheelFL = obj;
      else if (obj.name === 'Wheel_FR') this.wheelFR = obj;
      else if (obj.name === 'Wheel_BL') this.wheelBL = obj;
      else if (obj.name === 'Wheel_BR') this.wheelBR = obj;
    });
  }

  /** 将赛车复位到起跑格指定排位 */
  resetToGrid(track: TrackSpline, gridIndex: number): void {
    // 5 辆车交错排布在起跑线后方（主角排在视野最佳的第 1 排或第 2 排中央）
    const row = Math.floor(gridIndex / 2);
    const col = gridIndex % 2 === 0 ? -1 : 1;
    const distBehind = 8.5 + row * 6.8 + (col === 1 ? 2.2 : 0);
    const t = (((-distBehind / track.totalLength) % 1) + 1) % 1;
    const sample = track.getSampleAt(t);
    const latOffset = gridIndex === 0 ? 0 : col * 2.15;

    this.position.copy(sample.pos).addScaledVector(sample.right, latOffset);
    this.velocity.set(0, 0, 0);
    this.groundNormal.copy(sample.up);
    this.heading = Math.atan2(sample.tangent.x, sample.tangent.z);
    this.speed = 0;
    this.vy = 0;
    this.airborne = false;
    this.airTime = 0;

    this.drifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.driftTier = 0;
    this.hopTimer = 0;
    this.hopOffset = 0;

    this.boostTimer = 0;
    this.boostPower = 0;
    this.padCooldown = 0;
    this.trickDoneInAir = false;
    this.trickSpin = 0;
    this.pendingTrickBoost = false;
    this.starCount = 0;

    this.trackT = t;
    this.lastTrackT = t;
    this.lateral = latOffset;
    this.lap = 1;
    this.passedHalfCheckpoint = false;
    this.totalProgress = -distBehind / track.totalLength;
    this.finished = false;
    this.finishTime = 0;
    this.rescueTimer = 0;
    this.visualDriftYaw = 0;
    this.visualRoll = 0;
    this.squashScaleY = 1;

    this.syncTransform(0.016, 0);
  }

  /** 强行瞬移到某赛道进度（调试或快捷拍漂移/跳台截图用） */
  placeAtTrackT(track: TrackSpline, t: number, lateral = 0, speed = 0): void {
    const s = track.getSampleAt(t);
    this.position.copy(s.pos).addScaledVector(s.right, lateral);
    this.groundNormal.copy(s.up);
    this.heading = Math.atan2(s.tangent.x, s.tangent.z);
    this.speed = speed;
    this.vy = 0;
    this.airborne = false;
    this.airTime = 0;
    this.trackT = ((t % 1) + 1) % 1;
    this.lastTrackT = this.trackT;
    this.lateral = lateral;
    this.totalProgress = (this.lap - 1) + this.trackT;
    this.syncTransform(0.016, 0);
  }

  /** 吃下加速星触发短加速并累积星星速度加成 */
  applyStarPickup(events: KartEvents): void {
    this.starCount = Math.min(10, this.starCount + 1);
    this.triggerBoost(0.75, 8.5, 'star', events);
  }

  triggerBoost(
    duration: number,
    power: number,
    source: 'drift' | 'pad' | 'trick' | 'star',
    events: KartEvents,
    tier?: number,
  ): void {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.boostPower = Math.max(this.boostPower, power);
    this.speed = Math.max(this.speed, 38 + power * 0.85);
    this.squashScaleY = 0.86;
    events.onBoost?.(this, source, power, tier);
  }

  update(
    dt: number,
    input: InputState,
    track: TrackSpline,
    tuning: GameTuning,
    canMove: boolean,
    raceElapsed: number,
    events: KartEvents,
    speedMultiplier = 1.0,
  ): void {
    // 1. 落水星光救援状态：平滑抬升回赛道中央
    if (this.rescueTimer > 0) {
      this.rescueTimer = Math.max(0, this.rescueTimer - dt);
      const u = 1 - this.rescueTimer / 0.85;
      const smooth = u * u * (3 - 2 * u);
      this.position.lerpVectors(this.rescueFrom, this.rescueTo, smooth);
      this.position.y += Math.sin(u * Math.PI) * 5.2;
      this.speed *= 0.9;
      this.drifting = false;
      this.driftCharge = 0;
      this.driftTier = 0;
      this.syncTransform(dt, 0);
      return;
    }

    if (!canMove) {
      // 起跑倒计时阶段允许轻微踩油门抖动蓄力感
      this.squashScaleY = THREE.MathUtils.lerp(
        this.squashScaleY,
        input.throttle > 0.5 ? 0.96 + Math.sin(performance.now() * 0.03) * 0.02 : 1,
        Math.min(1, dt * 14),
      );
      this.syncTransform(dt, input.steer);
      return;
    }

    if (this.padCooldown > 0) this.padCooldown -= dt;
    if (this.boostTimer > 0) {
      this.boostTimer = Math.max(0, this.boostTimer - dt);
      if (this.boostTimer === 0) this.boostPower = 0;
    }

    // 2. 起跳 / 空中特技 / 三档漂移状态机
    const starBonus = 1 + this.starCount * 0.008;
    const baseMaxSpeed = tuning.maxSpeed * starBonus * speedMultiplier;
    const effectiveMaxSpeed = baseMaxSpeed + (this.boostTimer > 0 ? this.boostPower : 0);

    if (this.airborne) {
      // 腾空期间按漂移/跳跃键触发空中 360° 翻滚特技
      if (input.trickJustPressed && !this.trickDoneInAir && this.airTime > 0.06) {
        this.trickDoneInAir = true;
        this.pendingTrickBoost = true;
        this.trickSpin = Math.PI * 2;
        events.onAirTrick?.(this);
      }
    } else {
      // 地面起跳与进入漂移
      if (input.driftJustPressed && this.speed > baseMaxSpeed * 0.28) {
        this.hopTimer = 0.19;
        events.onHop?.(this);
      }

      if (input.driftHeld && this.speed > baseMaxSpeed * 0.28) {
        if (!this.drifting) {
          if (Math.abs(input.steer) > 0.14) {
            this.drifting = true;
            this.driftDir = input.steer > 0 ? 1 : -1;
            this.driftCharge = 0;
            this.driftTier = 0;
          }
        } else {
          // 漂移蓄力（向弯内切方向加速充能，手感贴合马里奥赛车）
          const sameSide = input.steer * this.driftDir > 0.15;
          const chargeRate = sameSide ? 1.48 : 0.82;
          this.driftCharge += dt * chargeRate;

          const prevTier = this.driftTier;
          if (this.driftCharge >= 2.35) this.driftTier = 3;
          else if (this.driftCharge >= 1.35) this.driftTier = 2;
          else if (this.driftCharge >= 0.52) this.driftTier = 1;

          if (this.driftTier > prevTier) {
            events.onDriftTierUp?.(this, this.driftTier as 1 | 2 | 3);
          }
        }
      } else if (this.drifting) {
        // 松开漂移键 -> 释放对应档位涡轮爆发！
        if (this.driftTier === 3) {
          this.triggerBoost(2.15, 22, 'drift', events, 3);
        } else if (this.driftTier === 2) {
          this.triggerBoost(1.45, 16.5, 'drift', events, 2);
        } else if (this.driftTier === 1) {
          this.triggerBoost(0.88, 11.5, 'drift', events, 1);
        }
        this.drifting = false;
        this.driftDir = 0;
        this.driftCharge = 0;
        this.driftTier = 0;
      }
    }

    // 轻跳抛物线动画
    if (this.hopTimer > 0) {
      this.hopTimer = Math.max(0, this.hopTimer - dt);
      const u = 1 - this.hopTimer / 0.19;
      this.hopOffset = Math.sin(u * Math.PI) * 0.44;
    } else {
      this.hopOffset = 0;
    }

    // 3. 转向计算（结合调参灵敏度 + 漂移滑度）
    const speedFactor = THREE.MathUtils.clamp(this.speed / 16, 0.25, 1.0);
    let turnRate = 0;
    if (this.drifting && this.driftDir !== 0) {
      // 锁定漂移方向：基础弯弧 + 玩家内收/外拉微调
      const baseDriftTurn = 1.42 * tuning.driftSlide;
      const steerMod = 1.0 + input.steer * this.driftDir * 0.62;
      turnRate = this.driftDir * baseDriftTurn * steerMod * tuning.turnSensitivity;
    } else {
      const airScale = this.airborne ? 0.34 : 1.0;
      turnRate = input.steer * 1.95 * tuning.turnSensitivity * speedFactor * airScale;
    }
    this.heading += turnRate * dt;

    // 4. 速度加减速与涡轮推进
    const accel = tuning.acceleration * (this.boostTimer > 0 ? 2.2 : 1.0);
    if (input.throttle > 0.05) {
      if (this.speed < effectiveMaxSpeed) {
        this.speed = Math.min(effectiveMaxSpeed, this.speed + accel * input.throttle * dt);
      } else {
        this.speed = THREE.MathUtils.lerp(this.speed, effectiveMaxSpeed, Math.min(1, dt * 3.8));
      }
    } else if (input.brake > 0.05) {
      this.speed = Math.max(-12, this.speed - 44 * input.brake * dt);
    } else {
      // 自然滑行减速
      this.speed *= Math.max(0, 1 - dt * 1.25);
    }

    // 5. 推进位置（含赛道当前采样和跳台腾空重力）
    const surfaceBefore = track.querySurface(this.position, this.trackT);
    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);

    // 漂移时带轻微向外侧滑动感（越接近弯心内倾越大，内倾自动兜住车辆不甩出赛道！）
    const slipAngle = this.drifting ? -this.driftDir * 0.14 * tuning.driftSlide : 0;
    const moveYaw = this.heading + slipAngle;
    const vx = Math.sin(moveYaw) * this.speed;
    const vz = Math.cos(moveYaw) * this.speed;

    // 弯道内倾向心力辅助：高速弯 8°-18° Banking 实打实兜住车，手感稳如粘地！
    const bankAssist =
      !this.airborne && surfaceBefore.onMainTrack
        ? Math.sin(surfaceBefore.bankRad) * this.speed * 0.24
        : 0;

    this.position.x += (vx + surfaceBefore.right.x * bankAssist) * dt;
    this.position.z += (vz + surfaceBefore.right.z * bankAssist) * dt;

    // 查询推进后的地表与跳台
    const surface = track.querySurface(this.position, this.trackT);

    // 踩上跳台起跳前沿：直接帅气升空跨越海湾！
    if (!this.airborne && surfaceBefore.onShortcutRamp && surfaceBefore.isLaunchLip && this.speed > 20) {
      this.airborne = true;
      this.airTime = 0;
      this.trickDoneInAir = false;
      this.drifting = false;
      this.driftCharge = 0;
      this.driftTier = 0;
      // 柔和校准起飞朝向指向对岸落点，让高风险近道既刺激又可控
      const toLanding = new THREE.Vector3().subVectors(track.shortcut.landingPos, this.position);
      const landYaw = Math.atan2(toLanding.x, toLanding.z);
      const diff = Math.atan2(Math.sin(landYaw - this.heading), Math.cos(landYaw - this.heading));
      if (Math.abs(diff) < 0.55) {
        this.heading += diff * 0.55;
      }
      this.speed = Math.max(this.speed + 11, 56);
      this.vy = 16.8;
      events.onHop?.(this);
    }

    if (this.airborne) {
      this.airTime += dt;
      this.vy -= 26.5 * dt;
      this.position.y += this.vy * dt;

      // 落地判定：回到主赛道或跳台上方
      const canLand = surface.onMainTrack || surface.onShortcutRamp;
      if (canLand && this.vy <= 0 && this.position.y <= surface.surfaceY + 0.45 && this.position.y >= surface.surfaceY - 3.5) {
        this.position.y = surface.surfaceY;
        this.vy = 0;
        this.airborne = false;
        this.squashScaleY = 0.82;
        if (this.pendingTrickBoost) {
          this.pendingTrickBoost = false;
          this.triggerBoost(1.35, 16, 'trick', events);
        }
      } else if (this.position.y <= 0.75) {
        // 飞偏落海 -> 立刻触发星光秒救回赛道！
        this.startSplashRescue(track, surface.t, events);
        return;
      }
    } else {
      if (surface.onMainTrack || surface.onShortcutRamp) {
        const dy = surface.surfaceY - this.position.y;
        if (dy < -1.8 && surfaceBefore.onShortcutRamp) {
          // 刚驶离跳台唇边
          this.airborne = true;
          this.airTime = 0;
          this.trickDoneInAir = false;
          this.vy = Math.max(12.5, this.speed * 0.28);
        } else {
          this.position.y = THREE.MathUtils.lerp(this.position.y, surface.surfaceY, Math.min(1, dt * 22));
          this.groundNormal.lerp(surface.normal, Math.min(1, dt * 14)).normalize();
        }
      } else {
        // 检查是否靠近跳台豁口（允许飞出去）还是撞上弯道外侧护栏（温柔弹回不卡死）
        const nearShortcutGap = surface.t > 0.33 && surface.t < 0.52 && surface.lateral > 0;
        if (nearShortcutGap && this.position.y > 1.2) {
          this.airborne = true;
          this.airTime = 0;
          this.vy = Math.max(0, this.vy);
        } else {
          // 柔和护栏回弹：保持顺滑贴边不卡墙！
          const maxLat = surface.halfWidth + 0.85;
          const clampedLat = THREE.MathUtils.clamp(surface.lateral, -maxLat, maxLat);
          const s = track.getSampleAt(surface.t);
          this.position.copy(s.pos).addScaledVector(s.right, clampedLat);
          this.groundNormal.lerp(s.up, Math.min(1, dt * 14)).normalize();
          this.speed *= 0.965;
          // 柔和引导车头顺回赛道切线
          const trackYaw = Math.atan2(s.tangent.x, s.tangent.z);
          const yawDiff = Math.atan2(Math.sin(trackYaw - this.heading), Math.cos(trackYaw - this.heading));
          this.heading += yawDiff * Math.min(1, dt * 3.2);
        }
      }
    }

    // 6. 检测 7 处彩虹加速带触发
    if (!this.airborne && this.padCooldown <= 0 && surface.onMainTrack) {
      for (const pad of track.boostPads) {
        const dtWrap = shortestCircularDiff(surface.t, pad.t);
        const halfT = (pad.length * 0.58) / track.totalLength;
        if (Math.abs(dtWrap) <= halfT) {
          const padLat = pad.lateralNorm * (surface.halfWidth - pad.width * 0.55);
          if (Math.abs(surface.lateral - padLat) <= pad.width * 0.65) {
            this.padCooldown = 0.65;
            this.triggerBoost(1.4, 19, 'pad', events);
            break;
          }
        }
      }
    }

    // 7. 精准更新进度、半程检查点锁与 3 圈完赛判定（彻底杜绝起步跨起跑线误跳圈！）
    const deltaT = shortestCircularDiff(surface.t, this.lastTrackT);
    if (surface.t >= 0.38 && surface.t <= 0.68) {
      this.passedHalfCheckpoint = true;
    }
    if (this.passedHalfCheckpoint && this.lastTrackT > 0.82 && surface.t < 0.18 && deltaT > 0) {
      this.passedHalfCheckpoint = false;
      if (!this.finished) {
        if (this.lap >= TOTAL_LAPS) {
          this.finished = true;
          this.finishTime = raceElapsed;
          events.onFinish?.(this);
        } else {
          this.lap += 1;
          events.onLapAdvance?.(this, this.lap);
        }
      }
    }
    this.lastTrackT = surface.t;
    this.trackT = surface.t;
    this.lateral = surface.lateral;
    const preStartLine = this.lap === 1 && !this.passedHalfCheckpoint && this.trackT > 0.8;
    this.totalProgress = this.finished
      ? TOTAL_LAPS + 0.01 * (100 - this.finishTime * 0.1)
      : preStartLine
        ? this.trackT - 1
        : (this.lap - 1) + this.trackT;

    this.velocity.set(fwdX * this.speed, this.vy, fwdZ * this.speed);
    this.syncTransform(dt, input.steer);
  }

  private startSplashRescue(track: TrackSpline, nearestT: number, events: KartEvents): void {
    this.rescueTimer = 0.85;
    this.rescueFrom.copy(this.position);
    const safeSample = track.getSampleAt(nearestT);
    this.rescueTo.copy(safeSample.pos);
    this.heading = Math.atan2(safeSample.tangent.x, safeSample.tangent.z);
    this.airborne = false;
    this.vy = 0;
    this.speed = 10;
    this.groundNormal.copy(safeSample.up);
    events.onSplashRescue?.(this);
  }

  private syncTransform(dt: number, steerInput: number): void {
    // 1. 将车身根节点对齐赛道倾斜法线 + 偏航角
    this._up.copy(this.airborne ? WORLD_UP : this.groundNormal).normalize();
    const rawFwdX = Math.sin(this.heading);
    const rawFwdZ = Math.cos(this.heading);
    this._forward.set(rawFwdX, 0, rawFwdZ);
    // 投影到路面切平面，保证车轮完全贴合上下坡与 17° 内倾弯！
    this._forward.addScaledVector(this._up, -this._forward.dot(this._up)).normalize();
    this._right.crossVectors(this._forward, this._up).normalize();
    const left = this._right.clone().negate();

    this._mat.makeBasis(left, this._up, this._forward);
    this._quatTarget.setFromRotationMatrix(this._mat);
    this.root.quaternion.slerp(this._quatTarget, Math.min(1, dt * 16));
    this.root.position.copy(this.position);
    this.root.position.y += this.hopOffset;

    // 2. 漂移车头摆尾 + 车身压弯倾侧 + 弹跳微压缩 + 空中 360° 翻滚特技
    const targetDriftYaw = this.drifting ? this.driftDir * (0.34 + Math.abs(steerInput) * 0.14) : 0;
    this.visualDriftYaw = THREE.MathUtils.lerp(this.visualDriftYaw, targetDriftYaw, Math.min(1, dt * 11));

    const targetRoll = this.drifting
      ? -this.driftDir * 0.16
      : -steerInput * 0.09 * THREE.MathUtils.clamp(this.speed / 36, 0, 1);
    this.visualRoll = THREE.MathUtils.lerp(this.visualRoll, targetRoll, Math.min(1, dt * 10));

    this.squashScaleY = THREE.MathUtils.lerp(this.squashScaleY, 1.0, Math.min(1, dt * 10));
    const stretchXZ = 1 + (1 - this.squashScaleY) * 0.45;

    if (this.trickSpin > 0) {
      const step = Math.min(this.trickSpin, dt * Math.PI * 5.2);
      this.trickSpin -= step;
    }

    if (this.chassisRoot) {
      this.chassisRoot.rotation.set(
        this.airborne ? -THREE.MathUtils.clamp(this.vy * 0.024, -0.35, 0.32) : this.boostTimer > 0 ? -0.05 : 0,
        this.visualDriftYaw + this.trickSpin,
        this.visualRoll,
      );
      this.chassisRoot.scale.set(stretchXZ, this.squashScaleY, stretchXZ);
    }

    // 车手探头压弯，超有生命力！
    if (this.driverRoot) {
      this.driverRoot.rotation.z = this.visualRoll * 1.45;
      this.driverRoot.rotation.y = THREE.MathUtils.lerp(
        this.driverRoot.rotation.y,
        steerInput * 0.25,
        Math.min(1, dt * 10),
      );
    }

    // 3. 四颗饱满车轮按实时车速滚动 + 前轮随转向打角！
    this.wheelSpinAngle += (this.speed / 0.38) * dt;
    this.visualSteer = THREE.MathUtils.lerp(this.visualSteer, steerInput * 0.42, Math.min(1, dt * 14));
    if (this.wheelFL) {
      this.wheelFL.rotation.order = 'YXZ';
      this.wheelFL.rotation.y = this.visualSteer;
      this.wheelFL.rotation.x = this.wheelSpinAngle;
    }
    if (this.wheelFR) {
      this.wheelFR.rotation.order = 'YXZ';
      this.wheelFR.rotation.y = this.visualSteer;
      this.wheelFR.rotation.x = this.wheelSpinAngle;
    }
    if (this.wheelBL) this.wheelBL.rotation.x = this.wheelSpinAngle * 0.85;
    if (this.wheelBR) this.wheelBR.rotation.x = this.wheelSpinAngle * 0.85;
  }

  /** 获取左右双尾喷口的世界坐标（用于精准生成蓝/橙/紫漂移火花与尾焰） */
  getExhaustWorldPositions(): [THREE.Vector3, THREE.Vector3] {
    this.root.updateMatrixWorld();
    this._exhaustL.set(0.36, 0.65, -1.52).applyMatrix4(this.root.matrixWorld);
    this._exhaustR.set(-0.36, 0.65, -1.52).applyMatrix4(this.root.matrixWorld);
    return [this._exhaustL, this._exhaustR];
  }

  getRearTireWorldPositions(outL: THREE.Vector3, outR: THREE.Vector3): void {
    this.root.updateMatrixWorld();
    outL.set(0.92, 0.14, -0.82).applyMatrix4(this.root.matrixWorld);
    outR.set(-0.92, 0.14, -0.82).applyMatrix4(this.root.matrixWorld);
  }
}

export function shortestCircularDiff(a: number, b: number): number {
  let d = a - b;
  while (d > 0.5) d -= 1;
  while (d < -0.5) d += 1;
  return d;
}
