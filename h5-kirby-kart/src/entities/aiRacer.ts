import * as THREE from 'three';
import type { InputState } from '../core/input';
import { TrackSpline } from '../track/spline';
import { KartController } from './kartController';

/**
 * 活泼个性 AI 车手驱动器：
 * - 前瞻样条曲线自动走线、高速急弯自动拉出漂移蓄力火花
 * - 柔和橡皮筋节奏，保证 3 圈全程都有热烈的超车缠斗体验
 */
export class AiRacerBrain {
  private lanePhase: number;
  private prefersShortcut: boolean;
  private wasDrifting = false;

  constructor(index: number) {
    this.lanePhase = index * 1.7 + 0.4;
    this.prefersShortcut = index === 1; // 2 号对手大胆偶尔挑战跳台近道！
  }

  computeInput(
    kart: KartController,
    player: KartController,
    track: TrackSpline,
    elapsed: number,
  ): { input: InputState; speedMultiplier: number } {
    // 1. 动态前瞻目标点
    const lookAheadMeters = THREE.MathUtils.clamp(16 + kart.speed * 0.42, 16, 36);
    const lookT = (kart.trackT + lookAheadMeters / track.totalLength) % 1;
    const targetSample = track.getSampleAt(lookT);

    // 动态蛇形偏好车道（互相错开不扎堆排队）
    const laneWave = Math.sin(elapsed * 0.45 + this.lanePhase) * 0.25;
    const laneNorm = THREE.MathUtils.clamp(kart.profile.preferredOffset + laneWave, -0.62, 0.62);
    const targetPos = targetSample.pos
      .clone()
      .addScaledVector(targetSample.right, laneNorm * (targetSample.halfWidth - 1.1));

    // 如果这辆 AI 喜欢跳台且正接近分叉口，对准跳台坡道冲！
    if (this.prefersShortcut && kart.trackT > 0.335 && kart.trackT < 0.39) {
      const rampPt = track.shortcut.curve.getPointAt(
        THREE.MathUtils.clamp((kart.trackT - 0.345) / 0.04, 0.15, 0.98),
      );
      targetPos.copy(rampPt);
    }

    const dx = targetPos.x - kart.position.x;
    const dz = targetPos.z - kart.position.z;
    const desiredYaw = Math.atan2(dx, dz);
    const yawErr = Math.atan2(Math.sin(desiredYaw - kart.heading), Math.cos(desiredYaw - kart.heading));
    const steer = THREE.MathUtils.clamp(yawErr * 2.15, -1, 1);

    // 大弯时 AI 也会帅气漂移出蓝/橙火花，出弯再松开涡轮冲刺！
    const wantDrift =
      !kart.airborne &&
      kart.speed > 26 &&
      (Math.abs(targetSample.curvature) > 0.042 || Math.abs(yawErr) > 0.26) &&
      kart.driftCharge < 1.65;

    const driftJustPressed = wantDrift && !this.wasDrifting;
    this.wasDrifting = wantDrift;

    // 2. 轻柔橡皮筋速度调节（既不甩掉新手太远，也不停在原地发呆）
    const progressGap = kart.totalProgress - player.totalProgress;
    let rubber = 1.0;
    if (progressGap > 0.16) {
      rubber = THREE.MathUtils.clamp(1.0 - (progressGap - 0.16) * 0.48, 0.84, 1.0);
    } else if (progressGap < -0.14) {
      rubber = THREE.MathUtils.clamp(1.0 + (-progressGap - 0.14) * 0.55, 1.0, 1.14);
    }

    const speedMultiplier = kart.profile.skill * rubber;

    return {
      input: {
        throttle: 1,
        brake: 0,
        steer,
        driftHeld: wantDrift,
        driftJustPressed,
        trickJustPressed: kart.airborne && kart.airTime > 0.16 && !kart.trickDoneInAir,
      },
      speedMultiplier,
    };
  }
}
