import * as THREE from 'three';
import { TrackSpline } from '../track/spline';
import { KartController } from './kartController';

interface StarNode {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  up: THREE.Vector3;
  active: boolean;
  respawnTimer: number;
  phase: number;
}

/**
 * 赛道沿途 30 颗悬浮旋转的卡比胖五角星道具（含海湾主路线与空中跳台轨迹！）
 * 吃到触发金星爆发短加速 + 清脆铃音 + 最高速星星加成，8 秒后弹性再生
 */
export class StarPickupManager {
  private stars: StarNode[] = [];
  private group = new THREE.Group();

  constructor(scene: THREE.Scene, track: TrackSpline, starProto: THREE.Group) {
    this.group.name = 'StarPickups';
    scene.add(this.group);

    // 沿主赛道关键节奏点成串摆放（每串 3 颗，像马里奥赛车金币线一样引导最佳走线！）
    const mainClusters: { startT: number; stepT: number; count: number; latNorm: number }[] = [
      { startT: 0.085, stepT: 0.011, count: 3, latNorm: 0.0 }, // 起跑直道后半
      { startT: 0.165, stepT: 0.011, count: 3, latNorm: 0.42 }, // 灯塔大回环内弯最佳漂移线
      { startT: 0.275, stepT: 0.011, count: 3, latNorm: -0.2 }, // 出灯塔直道
      { startT: 0.405, stepT: 0.012, count: 4, latNorm: 0.0 }, // 海湾主路线奖励线
      { startT: 0.54, stepT: 0.011, count: 3, latNorm: -0.25 }, // 攀升坡道入口
      { startT: 0.68, stepT: 0.011, count: 3, latNorm: 0.18 }, // 云端风车平台
      { startT: 0.785, stepT: 0.01, count: 3, latNorm: 0.35 }, // 云端急发夹弯内切线
      { startT: 0.905, stepT: 0.011, count: 3, latNorm: 0.0 }, // 终点前冲刺线
    ];

    let idx = 0;
    for (const cl of mainClusters) {
      for (let i = 0; i < cl.count; i++) {
        const t = (cl.startT + cl.stepT * i) % 1;
        const s = track.getSampleAt(t);
        const pos = s.pos
          .clone()
          .addScaledVector(s.right, cl.latNorm * (s.halfWidth - 1.1))
          .addScaledVector(s.up, 0.55);
        this.spawnStar(starProto, pos, s.up, idx++);
      }
    }

    // 跳台飞跃空中星环内额外悬放 3 颗超大奖励星！
    const sc = track.shortcut;
    for (const frac of [0.32, 0.48, 0.64]) {
      const p = new THREE.Vector3().lerpVectors(sc.launchPos, sc.landingPos, frac);
      p.y += Math.sin(frac * Math.PI) * 9.5 + 3.2;
      const node = this.spawnStar(starProto, p, new THREE.Vector3(0, 1, 0), idx++);
      node.mesh.scale.setScalar(1.35);
    }
  }

  private spawnStar(
    proto: THREE.Group,
    pos: THREE.Vector3,
    up: THREE.Vector3,
    idx: number,
  ): StarNode {
    const mesh = proto.clone(true);
    mesh.position.copy(pos);
    this.group.add(mesh);
    const node: StarNode = {
      mesh,
      basePos: pos.clone(),
      up: up.clone(),
      active: true,
      respawnTimer: 0,
      phase: idx * 0.65,
    };
    this.stars.push(node);
    return node;
  }

  update(
    dt: number,
    elapsed: number,
    karts: KartController[],
    onPickup: (kart: KartController, worldPos: THREE.Vector3) => void,
  ): void {
    const pickRadiusSq = 2.65 * 2.65;
    for (const s of this.stars) {
      if (!s.active) {
        s.respawnTimer -= dt;
        if (s.respawnTimer <= 0) {
          s.active = true;
          s.mesh.visible = true;
          s.mesh.scale.setScalar(0.1);
        }
        continue;
      }

      // 柔滑旋转 + 上下浮动 + 再生回弹
      s.mesh.rotation.y = elapsed * 2.4 + s.phase;
      const bob = Math.sin(elapsed * 3.1 + s.phase) * 0.28;
      s.mesh.position.copy(s.basePos).addScaledVector(s.up, bob);
      if (s.mesh.scale.x < 1.0) {
        const nextScale = Math.min(1.0, s.mesh.scale.x + dt * 4.2);
        s.mesh.scale.setScalar(nextScale);
      }

      for (const kart of karts) {
        const dx = kart.position.x - s.mesh.position.x;
        const dy = kart.position.y + 0.9 - s.mesh.position.y;
        const dz = kart.position.z - s.mesh.position.z;
        if (dx * dx + dy * dy + dz * dz <= pickRadiusSq) {
          s.active = false;
          s.mesh.visible = false;
          s.respawnTimer = 8.0;
          onPickup(kart, s.mesh.position);
          break;
        }
      }
    }
  }

  resetAll(): void {
    for (const s of this.stars) {
      s.active = true;
      s.respawnTimer = 0;
      s.mesh.visible = true;
    }
  }

  dispose(): void {
    this.group.parent?.remove(this.group);
  }
}
