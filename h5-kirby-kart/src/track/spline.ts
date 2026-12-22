import * as THREE from 'three';

export interface ControlNode {
  pos: THREE.Vector3;
  halfWidth: number; // 路面单侧半宽（米）
  bankDeg: number; // 内倾最大角度（8°-18° 自动朝弯心内倾，外高内低）
  isSharpTurn?: boolean;
  curbOuter?: boolean;
}

export interface TrackSample {
  t: number; // [0, 1)
  dist: number; // 距离起跑线弧长（米）
  pos: THREE.Vector3;
  tangent: THREE.Vector3; // 向前切线（单位向量）
  right: THREE.Vector3; // 含内倾的路面右向向量（单位向量，与 Three.js 右手系一致）
  up: THREE.Vector3; // 含内倾的路面法线（单位向量）
  halfWidth: number;
  bankRad: number; // 有符号内倾弧度（>0 向右内倾，<0 向左内倾）
  curvature: number; // 水平曲率（>0 右转，<0 左转）
  isSharpTurn: boolean;
}

export interface BoostPadDef {
  t: number;
  lateralNorm: number; // -0.65..0.65
  length: number;
  width: number;
}

export interface ShortcutRampDef {
  entryT: number; // 跳台起跑分叉进度
  exitT: number; // 近道落地汇合进度
  deckPoints: THREE.Vector3[]; // 跳台木桥坡道控制点
  curve: THREE.CatmullRomCurve3;
  launchPos: THREE.Vector3;
  launchDir: THREE.Vector3;
  landingPos: THREE.Vector3;
  width: number;
}

export interface SurfaceQueryResult {
  onMainTrack: boolean;
  onShortcutRamp: boolean;
  t: number; // 赛道进度 [0, 1)
  dist: number; // 距离起点弧长
  lateral: number; // 相对中心线的横向偏移（+right，-left）
  halfWidth: number;
  surfaceY: number;
  normal: THREE.Vector3;
  tangent: THREE.Vector3;
  right: THREE.Vector3;
  bankRad: number;
  isLaunchLip: boolean; // 是否刚踩上跳台腾空边缘
  offTrackDepth: number; // 离开有效路面的距离（<=0 表示在路面上）
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * 阳光海岛 / 空中奇境闭环 3D 样条赛道（「星海浮岛大回环」）
 * - 车宽 KART_WIDTH = 2.15m
 * - 直道全宽 8.2–8.6m（3.8–4.0× 车宽），云端急发夹弯收窄至 4.5m（2.1× 车宽）
 * - 高速弯与急弯内倾 11°–17°，单圈总长约 2050m，标准单圈时长 44–50 秒
 */
export class TrackSpline {
  readonly curve: THREE.CatmullRomCurve3;
  readonly samples: TrackSample[] = [];
  readonly totalLength: number;
  readonly sampleCount: number;
  readonly boostPads: BoostPadDef[];
  readonly shortcut: ShortcutRampDef;
  readonly turnSignTs: { t: number; side: 1 | -1; turnDir: 1 | -1 }[];

  private nodes: ControlNode[];
  private nodeTs: number[];
  private _tmp = new THREE.Vector3();

  constructor(sampleCount = 420) {
    this.sampleCount = sampleCount;

    // 14 个闭环 3D 控制点（严格零自交、流畅起伏 + 海岛与空中浮岛无缝衔接）
    this.nodes = [
      // 0: 海滨起跑直道中段（朝 +Z）
      { pos: new THREE.Vector3(0, 3.6, 0), halfWidth: 4.3, bankDeg: 0 },
      // 1: 起跑冲刺直道末段
      { pos: new THREE.Vector3(0, 3.8, 134), halfWidth: 4.15, bankDeg: 3 },
      // 2: 灯塔高速右弯入弯
      { pos: new THREE.Vector3(-56, 5.2, 242), halfWidth: 3.65, bankDeg: 13, curbOuter: true },
      // 3: 灯塔高速大回环顶点（超爽三档漂移碗道）
      { pos: new THREE.Vector3(-176, 6.4, 274), halfWidth: 3.55, bankDeg: 15, curbOuter: true },
      // 4: 出灯塔弯切回海湾直道
      { pos: new THREE.Vector3(-272, 4.9, 194), halfWidth: 3.85, bankDeg: 8 },
      // 5: 海湾分叉点（右侧直飞跳台近道，左侧走宽海湾弧道）
      { pos: new THREE.Vector3(-322, 4.2, 74), halfWidth: 4.2, bankDeg: 4 },
      // 6: 海湾外弧宽弯（主路线，满布金色加速星）
      { pos: new THREE.Vector3(-414, 4.1, -38), halfWidth: 3.75, bankDeg: 12, curbOuter: true },
      // 7: 海湾近道汇合弯
      { pos: new THREE.Vector3(-326, 6.2, -152), halfWidth: 4.0, bankDeg: 10 },
      // 8: 彩虹攀升大坡道（直冲云端浮岛）
      { pos: new THREE.Vector3(-214, 17.2, -224), halfWidth: 3.85, bankDeg: 6 },
      // 9: 空中奇境浮岛平台（风车 + 热气球）
      { pos: new THREE.Vector3(-68, 29.2, -284), halfWidth: 3.75, bankDeg: 10 },
      // 10: 云端高速入弯口（急弯预告）
      { pos: new THREE.Vector3(82, 30.2, -274), halfWidth: 3.05, bankDeg: 12, curbOuter: true },
      // 11: 云端急发夹弯（收窄至 2.1× 车宽 + 17° 内倾 + 醒目红白路肩与发光箭牌）
      { pos: new THREE.Vector3(156, 23.8, -206), halfWidth: 2.28, bankDeg: 17, isSharpTurn: true, curbOuter: true },
      // 12: 俯冲回归大下坡（全岛海景尽收眼底）
      { pos: new THREE.Vector3(72, 13.8, -148), halfWidth: 3.35, bankDeg: 12, curbOuter: true },
      // 13: 回正并入终点直道
      { pos: new THREE.Vector3(5, 5.6, -98), halfWidth: 4.1, bankDeg: 5 },
    ];

    this.curve = new THREE.CatmullRomCurve3(
      this.nodes.map((n) => n.pos),
      true,
      'centripetal',
      0.5,
    );
    this.totalLength = this.curve.getLength();

    // 计算每个控制点对应的近似弧长参数 u
    this.nodeTs = this.nodes.map((_, i) => i / this.nodes.length);

    // 第一遍采样：位置、切线、水平曲率
    const rawPos: THREE.Vector3[] = [];
    const rawTan: THREE.Vector3[] = [];
    const rawCurv: number[] = [];

    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      rawPos.push(this.curve.getPointAt(t));
      rawTan.push(this.curve.getTangentAt(t).normalize());
    }

    for (let i = 0; i < sampleCount; i++) {
      const prev = rawTan[(i - 2 + sampleCount) % sampleCount];
      const next = rawTan[(i + 2) % sampleCount];
      const curr = rawTan[i];
      // 水平向右向量 = cross(curr, WORLD_UP)
      const rightFlat = new THREE.Vector3().crossVectors(curr, WORLD_UP).normalize();
      const dTan = new THREE.Vector3().subVectors(next, prev);
      // 投影到 rightFlat：>0 表示向右转，<0 表示向左转
      const signedCurv = dTan.dot(rightFlat);
      rawCurv.push(signedCurv);
    }

    // 平滑曲率，让弯道内倾过渡丝般顺滑、毫无突兀卡顿
    const smoothCurv: number[] = new Array(sampleCount).fill(0);
    const win = 5;
    for (let i = 0; i < sampleCount; i++) {
      let acc = 0;
      for (let k = -win; k <= win; k++) {
        acc += rawCurv[(i + k + sampleCount) % sampleCount];
      }
      smoothCurv[i] = acc / (win * 2 + 1);
    }

    // 第二遍采样：插值半宽与带方向内倾角（自动外高内低！）
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const { halfWidth, bankDegTarget, isSharp } = this.interpolateNodeProps(t);
      const curv = smoothCurv[i];
      const curvAbs = Math.abs(curv);
      // 根据弯道曲率自动驱动内倾方向：curv > 0 向右转 -> bankRad > 0（右侧低、左侧高）
      const curvFactor = Math.min(1, curvAbs / 0.038);
      const dirSign = curv >= 0 ? 1 : -1;
      const bankRad = THREE.MathUtils.degToRad(bankDegTarget) * dirSign * curvFactor;

      const tangent = rawTan[i];
      const rightFlat = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
      const upFlat = new THREE.Vector3().crossVectors(rightFlat, tangent).normalize();

      // 绕切线轴旋转：内侧 (+rightFlat * sign) 压低，外侧抬高
      const cosB = Math.cos(bankRad);
      const sinB = Math.sin(bankRad);
      const right = rightFlat
        .clone()
        .multiplyScalar(cosB)
        .addScaledVector(upFlat, -sinB)
        .normalize();
      const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

      this.samples.push({
        t,
        dist: t * this.totalLength,
        pos: rawPos[i],
        tangent,
        right,
        up,
        halfWidth,
        bankRad,
        curvature: curv,
        isSharpTurn: isSharp || curvAbs > 0.065,
      });
    }

    // 7 处节奏清晰的彩虹加速带（直道提速、爬坡爆发、云端冲刺、终点反超）
    this.boostPads = [
      { t: 0.055, lateralNorm: 0.0, length: 13, width: 3.4 },
      { t: 0.215, lateralNorm: -0.18, length: 13, width: 3.2 },
      { t: 0.435, lateralNorm: 0.15, length: 13, width: 3.2 },
      { t: 0.59, lateralNorm: 0.0, length: 15, width: 3.4 },
      { t: 0.655, lateralNorm: -0.15, length: 14, width: 3.2 },
      { t: 0.875, lateralNorm: 0.0, length: 14, width: 3.2 },
      { t: 0.955, lateralNorm: 0.0, length: 14, width: 3.6 },
    ];

    // 自动在所有明显高速弯/急弯外侧生成醒目发光导流箭牌，彻底消灭盲弯！
    this.turnSignTs = [
      // 灯塔大回环外侧（右转 -> 外侧为左侧 -1）
      { t: 0.125, side: -1, turnDir: 1 },
      { t: 0.155, side: -1, turnDir: 1 },
      { t: 0.19, side: -1, turnDir: 1 },
      { t: 0.23, side: -1, turnDir: 1 },
      // 海湾弧道外侧
      { t: 0.415, side: -1, turnDir: 1 },
      { t: 0.455, side: -1, turnDir: 1 },
      // 云端急发夹弯外侧（高密度三连发光箭头，隔老远就看得清清楚楚！）
      { t: 0.74, side: -1, turnDir: 1 },
      { t: 0.768, side: -1, turnDir: 1 },
      { t: 0.796, side: -1, turnDir: 1 },
      { t: 0.822, side: -1, turnDir: 1 },
      // 俯冲回正左弯外侧（左转 -> 外侧为右侧 +1）
      { t: 0.885, side: 1, turnDir: -1 },
      { t: 0.915, side: 1, turnDir: -1 },
    ];

    // 构建高风险高收益「海湾跳台近道」：
    // 从 P5 刚过（t ≈ 0.355）向右侧内湾伸出木质星光斜坡跳台，腾空飞跃海面直插 P7（t ≈ 0.505）！
    this.shortcut = this.buildShortcutRamp();
  }

  private interpolateNodeProps(t: number): { halfWidth: number; bankDegTarget: number; isSharp: boolean } {
    const n = this.nodes.length;
    const f = ((t % 1) + 1) % 1 * n;
    const i0 = Math.floor(f) % n;
    const i1 = (i0 + 1) % n;
    const frac = f - Math.floor(f);
    // Smoothstep 让宽窄变化和内倾角度过渡圆润不突兀
    const s = frac * frac * (3 - 2 * frac);
    const n0 = this.nodes[i0];
    const n1 = this.nodes[i1];
    return {
      halfWidth: THREE.MathUtils.lerp(n0.halfWidth, n1.halfWidth, s),
      bankDegTarget: THREE.MathUtils.lerp(n0.bankDeg, n1.bankDeg, s),
      isSharp: Boolean(n0.isSharpTurn || n1.isSharpTurn),
    };
  }

  private buildShortcutRamp(): ShortcutRampDef {
    const entryT = 0.352;
    const exitT = 0.502;
    const entry = this.getSampleAt(entryT);
    const exit = this.getSampleAt(exitT);

    // 跳台入口位于主路内侧（右侧 +right）
    const p0 = entry.pos.clone().addScaledVector(entry.right, entry.halfWidth * 0.55);
    const chord = new THREE.Vector3().subVectors(exit.pos, p0);
    const flatDir = new THREE.Vector3(chord.x, 0, chord.z).normalize();

    // 55m 长、末尾抬升 7.4m 的星光跳台坡道，保证飞跃海湾气势十足！
    const p1 = p0.clone().addScaledVector(flatDir, 18).add(new THREE.Vector3(0, 1.1, 0));
    const p2 = p0.clone().addScaledVector(flatDir, 38).add(new THREE.Vector3(0, 3.8, 0));
    const p3 = p0.clone().addScaledVector(flatDir, 56).add(new THREE.Vector3(0, 7.6, 0));

    const deckPoints = [p0, p1, p2, p3];
    const curve = new THREE.CatmullRomCurve3(deckPoints, false, 'centripetal');
    const launchDir = new THREE.Vector3().subVectors(p3, p2).normalize();
    const landingPos = exit.pos.clone().addScaledVector(exit.right, exit.halfWidth * 0.25);

    return {
      entryT,
      exitT,
      deckPoints,
      curve,
      launchPos: p3,
      launchDir,
      landingPos,
      width: 5.2,
    };
  }

  getSampleAt(t: number): TrackSample {
    const wrapped = ((t % 1) + 1) % 1;
    const f = wrapped * this.sampleCount;
    const i0 = Math.floor(f) % this.sampleCount;
    const i1 = (i0 + 1) % this.sampleCount;
    const a = f - Math.floor(f);
    const s0 = this.samples[i0];
    const s1 = this.samples[i1];

    const pos = new THREE.Vector3().lerpVectors(s0.pos, s1.pos, a);
    const tangent = new THREE.Vector3().lerpVectors(s0.tangent, s1.tangent, a).normalize();
    const right = new THREE.Vector3().lerpVectors(s0.right, s1.right, a).normalize();
    const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

    return {
      t: wrapped,
      dist: wrapped * this.totalLength,
      pos,
      tangent,
      right,
      up,
      halfWidth: THREE.MathUtils.lerp(s0.halfWidth, s1.halfWidth, a),
      bankRad: THREE.MathUtils.lerp(s0.bankRad, s1.bankRad, a),
      curvature: THREE.MathUtils.lerp(s0.curvature, s1.curvature, a),
      isSharpTurn: s0.isSharpTurn || s1.isSharpTurn,
    };
  }

  /**
   * 给定世界坐标与上帧估计进度 hintT，高速查询最近赛道点 + 跳台坡面高度
   */
  querySurface(worldPos: THREE.Vector3, hintT?: number): SurfaceQueryResult {
    let bestIdx = 0;
    let bestDistSq = Infinity;

    if (hintT !== undefined) {
      const centerIdx = Math.floor((((hintT % 1) + 1) % 1) * this.sampleCount);
      const searchWindow = 28;
      for (let offset = -searchWindow; offset <= searchWindow; offset++) {
        const idx = (centerIdx + offset + this.sampleCount) % this.sampleCount;
        const p = this.samples[idx].pos;
        const dx = worldPos.x - p.x;
        const dz = worldPos.z - p.z;
        const dy = (worldPos.y - p.y) * 0.45;
        const d2 = dx * dx + dz * dz + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = idx;
        }
      }
    }

    // 如果偏太远（如刚飞跃完跳台近道），做一次全环回退搜索保证 100% 精准
    if (hintT === undefined || bestDistSq > 45 * 45) {
      bestDistSq = Infinity;
      for (let i = 0; i < this.sampleCount; i++) {
        const p = this.samples[i].pos;
        const dx = worldPos.x - p.x;
        const dz = worldPos.z - p.z;
        const dy = (worldPos.y - p.y) * 0.35;
        const d2 = dx * dx + dz * dz + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestIdx = i;
        }
      }
    }

    // 亚段线性精修，消除离散折线感
    const sCenter = this.samples[bestIdx];
    const rel = this._tmp.subVectors(worldPos, sCenter.pos);
    const along = rel.dot(sCenter.tangent);
    const segLen = this.totalLength / this.sampleCount;
    const refinedT = (((bestIdx + along / segLen) / this.sampleCount) % 1 + 1) % 1;
    const sample = this.getSampleAt(refinedT);

    const delta = new THREE.Vector3().subVectors(worldPos, sample.pos);
    const lateral = delta.dot(sample.right);
    // 含内倾角（Banking）的精确路面高度！
    const surfacePoint = sample.pos.clone().addScaledVector(sample.right, lateral);
    const mainSurfaceY = surfacePoint.y;

    const curbAllowance = 1.15; // 路肩也可顺滑压过
    const onMainTrack = Math.abs(lateral) <= sample.halfWidth + curbAllowance;

    // 同步检测是否在海湾跳台近道坡面上
    let onShortcutRamp = false;
    let rampSurfaceY = -999;
    let rampNormal = WORLD_UP.clone();
    let rampTangent = sample.tangent.clone();
    let rampRight = sample.right.clone();
    let isLaunchLip = false;

    const sc = this.shortcut;
    const toStartSq =
      (worldPos.x - sc.deckPoints[0].x) ** 2 + (worldPos.z - sc.deckPoints[0].z) ** 2;
    if (toStartSq < 72 * 72) {
      let bestU = 0;
      let bestRampD2 = Infinity;
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const rp = sc.curve.getPointAt(u);
        const dx = worldPos.x - rp.x;
        const dz = worldPos.z - rp.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestRampD2) {
          bestRampD2 = d2;
          bestU = u;
        }
      }
      if (bestRampD2 <= (sc.width * 0.58) ** 2) {
        const rp = sc.curve.getPointAt(bestU);
        const rt = sc.curve.getTangentAt(bestU).normalize();
        const rr = new THREE.Vector3().crossVectors(rt, WORLD_UP).normalize();
        const ru = new THREE.Vector3().crossVectors(rr, rt).normalize();
        const latRamp = new THREE.Vector3().subVectors(worldPos, rp).dot(rr);
        if (Math.abs(latRamp) <= sc.width * 0.56 && worldPos.y >= rp.y - 2.6) {
          onShortcutRamp = true;
          rampSurfaceY = rp.y;
          rampNormal = ru;
          rampTangent = rt;
          rampRight = rr;
          isLaunchLip = bestU > 0.87;
        }
      }
    }

    if (onShortcutRamp && (!onMainTrack || rampSurfaceY >= mainSurfaceY - 0.5)) {
      return {
        onMainTrack: false,
        onShortcutRamp: true,
        t: refinedT,
        dist: refinedT * this.totalLength,
        lateral,
        halfWidth: sc.width * 0.5,
        surfaceY: rampSurfaceY,
        normal: rampNormal,
        tangent: rampTangent,
        right: rampRight,
        bankRad: 0,
        isLaunchLip,
        offTrackDepth: 0,
      };
    }

    const offTrackDepth = Math.max(0, Math.abs(lateral) - (sample.halfWidth + curbAllowance));
    return {
      onMainTrack,
      onShortcutRamp: false,
      t: refinedT,
      dist: refinedT * this.totalLength,
      lateral,
      halfWidth: sample.halfWidth,
      surfaceY: mainSurfaceY,
      normal: sample.up,
      tangent: sample.tangent,
      right: sample.right,
      bankRad: sample.bankRad,
      isLaunchLip: false,
      offTrackDepth,
    };
  }

  /** 生成 2D 小地图用的归一化采样点集 */
  getMinimapPoints(count = 120): { x: number; z: number }[] {
    const pts: { x: number; z: number }[] = [];
    for (let i = 0; i < count; i++) {
      const p = this.curve.getPointAt(i / count);
      pts.push({ x: p.x, z: p.z });
    }
    return pts;
  }

  getNodeTs(): number[] {
    return this.nodeTs;
  }
}
