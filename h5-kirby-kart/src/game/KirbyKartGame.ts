import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DEFAULT_TUNING, RACER_PROFILES, TOTAL_LAPS, type GameTuning } from '../config/tuning';
import { SoundEngine } from '../core/audio';
import { InputManager } from '../core/input';
import { AiRacerBrain } from '../entities/aiRacer';
import { KartController, type KartEvents } from '../entities/kartController';
import { StarPickupManager } from '../entities/pickups';
import { TrackSpline } from '../track/spline';
import { buildRaceWorld, loadPropBank, type AnimatedWorldHandles } from '../track/worldBuilder';
import { RaceHud } from '../ui/hud';
import { TuningPanel } from '../ui/tuningPanel';
import { LightingPipeline } from '../vfx/lightingPipeline';
import { RaceVfxSystem } from '../vfx/raceVfx';

type GamePhase = 'title' | 'countdown' | 'racing' | 'finished';

export interface KirbyKartDebugApi {
  startNow: () => void;
  getPhase: () => GamePhase;
  getTelemetry: () => {
    phase: GamePhase;
    trackLength: number;
    playerPos: [number, number, number];
    speedKmh: number;
    lap: number;
    rank: number;
    driftTier: number;
    airborne: boolean;
    drawCalls: number;
    triangles: number;
    fps: number;
  };
  setTuningPanelOpen: (open: boolean) => void;
  stageScene: (preset: 'start_grid' | 'drift_corner' | 'shortcut_jump') => void;
  setVirtualKey: (code: string, down: boolean) => void;
}

declare global {
  interface Window {
    __KIRBY_KART__?: KirbyKartDebugApi;
  }
}

export class KirbyKartGame {
  private tuning: GameTuning = { ...DEFAULT_TUNING };
  private pipeline: LightingPipeline;
  private track: TrackSpline;
  private sound: SoundEngine;
  private input: InputManager;
  private vfx: RaceVfxSystem;
  private hud: RaceHud;
  private tuningPanel: TuningPanel;

  private worldHandles: AnimatedWorldHandles | null = null;
  private pickups: StarPickupManager | null = null;
  private karts: KartController[] = [];
  private aiBrains = new Map<string, AiRacerBrain>();
  private player!: KartController;

  private phase: GamePhase = 'title';
  private countdownTimer = 0;
  private lastCountdownInt = 4;
  private raceElapsed = 0;
  private totalElapsed = 0;
  private hitstopTimer = 0;
  private shakeTrauma = 0;
  private currentFov = DEFAULT_TUNING.baseFov;
  private camPos = new THREE.Vector3();
  private camLook = new THREE.Vector3();
  private camInit = false;

  private rafId = 0;
  private lastFrameMs = 0;
  private fpsAvg = 60;
  private boundResize: () => void;
  private boundKeyStart: (e: KeyboardEvent) => void;

  constructor(
    gameCanvas: HTMLCanvasElement,
    speedlineCanvas: HTMLCanvasElement,
    hudRoot: HTMLElement,
  ) {
    // 移动端自动默认开启触屏按键和自动油门，让手机打开直接顺畅玩
    if ('ontouchstart' in window && window.innerWidth < 900) {
      this.tuning.touchControls = true;
      this.tuning.autoAccelerate = true;
    }

    this.pipeline = new LightingPipeline(gameCanvas, this.tuning);
    this.track = new TrackSpline(420);
    this.sound = new SoundEngine();
    this.input = new InputManager(() => this.sound.unlock());
    this.input.setAutoAccelerate(this.tuning.autoAccelerate);

    this.vfx = new RaceVfxSystem(this.pipeline.scene, speedlineCanvas);
    this.hud = new RaceHud(hudRoot, this.track, {
      onStartRace: () => this.beginCountdown(),
      onRestartRace: () => this.restartRace(),
      onToggleMute: () => {
        this.sound.unlock();
        const next = !this.sound.isMuted();
        this.sound.setMuted(next);
        return next;
      },
      onTouchInput: (btn, down) => this.input.setTouchButton(btn, down),
    });
    this.hud.setTouchControlsVisible(this.tuning.touchControls);

    this.tuningPanel = new TuningPanel(this.hud.tuningSlot, this.tuning, (next) => {
      this.pipeline.applyTuning(next);
      this.input.setAutoAccelerate(next.autoAccelerate);
      this.hud.setTouchControlsVisible(next.touchControls);
    });

    this.boundResize = () => {
      this.pipeline.resize();
      this.vfx.resizeSpeedlineCanvas();
    };
    window.addEventListener('resize', this.boundResize);

    this.boundKeyStart = (e: KeyboardEvent) => {
      if (this.phase === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.beginCountdown();
      }
    };
    window.addEventListener('keydown', this.boundKeyStart);
  }

  async init(): Promise<void> {
    const loader = new GLTFLoader();
    const [propBank, kartGltfs] = await Promise.all([
      loadPropBank(),
      Promise.all(RACER_PROFILES.map((p) => loader.loadAsync(p.modelUrl))),
    ]);

    this.worldHandles = buildRaceWorld(this.pipeline.scene, this.track, propBank);
    this.pickups = new StarPickupManager(this.pipeline.scene, this.track, propBank.starPickup);

    RACER_PROFILES.forEach((profile, idx) => {
      const kart = new KartController(profile, kartGltfs[idx].scene);
      this.pipeline.scene.add(kart.root);
      this.vfx.attachKartFlames(kart);
      this.karts.push(kart);
      if (profile.isPlayer) {
        this.player = kart;
      } else {
        this.aiBrains.set(profile.id, new AiRacerBrain(idx));
      }
    });

    this.resetGrid();
    this.installDebugApi();

    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.fpsAvg = THREE.MathUtils.lerp(this.fpsAvg, 1 / rawDt, 0.08);
      this.step(rawDt);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private resetGrid(): void {
    // 5 辆车按起跑格排列：主角居中靠前，左右前方有活泼 AI 对手一开场就充满画面！
    const gridOrder = [1, 2, 0, 3, 4]; // index 0 是主角，排在第 2 排正中，视野一眼看见龙门拱与前排对手
    gridOrder.forEach((profileIdx, slot) => {
      this.karts[profileIdx].resetToGrid(this.track, slot);
    });
    this.pickups?.resetAll();
    this.raceElapsed = 0;
    this.shakeTrauma = 0;
    this.hitstopTimer = 0;
    this.camInit = false;
    this.updateCamera(0.016, true);
  }

  private beginCountdown(): void {
    this.sound.unlock();
    this.hud.hideStartOverlay();
    this.hud.hideFinishOverlay();
    this.resetGrid();
    this.phase = 'countdown';
    this.countdownTimer = 3.2;
    this.lastCountdownInt = 4;
  }

  private restartRace(): void {
    this.beginCountdown();
  }

  private createKartEvents(kart: KartController): KartEvents {
    const isPlayer = kart.profile.isPlayer;
    return {
      onHop: () => {
        if (isPlayer) this.sound.playHop();
      },
      onDriftTierUp: (_, tier) => {
        if (isPlayer) {
          this.sound.playDriftTier(tier);
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.16);
          const labels = ['', '蓝焰涡轮就绪！', '超级橙焰就绪！', '终极紫焰满载！'];
          this.hud.showCallout(labels[tier], 0.85);
        }
      },
      onBoost: (_, source, strength, tier) => {
        this.vfx.burstBoost(kart, tier ?? (source === 'pad' ? 2 : 1));
        if (!isPlayer) return;
        this.shakeTrauma = Math.min(1, this.shakeTrauma + (strength > 18 ? 0.52 : 0.34));
        if (source === 'pad') {
          this.hitstopTimer = 0.024;
          this.sound.playBoostPad();
          this.hud.showCallout('彩虹加速带爆发！', 1.0);
        } else if (source === 'drift') {
          this.hitstopTimer = tier === 3 ? 0.032 : 0.018;
          this.sound.playBoost(tier ?? 1);
          const msg =
            tier === 3 ? '终极紫焰冲刺！！' : tier === 2 ? '超级橙焰涡轮！' : '蓝色迷你涡轮！';
          this.hud.showCallout(msg, 1.0);
        } else if (source === 'trick') {
          this.sound.playBoost(2);
          this.hud.showCallout('特技落地加速！', 1.0);
        } else if (source === 'star') {
          this.sound.playStarPickup();
        }
      },
      onAirTrick: () => {
        this.vfx.burstStars(kart.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 22);
        if (isPlayer) {
          this.sound.playAirTrick();
          this.shakeTrauma = Math.min(1, this.shakeTrauma + 0.25);
          this.hud.showCallout('空中星辰特技！★', 1.05);
        }
      },
      onLapAdvance: (_, lap) => {
        if (!isPlayer) return;
        const isFinal = lap === TOTAL_LAPS;
        this.sound.playLap(isFinal);
        this.hud.showBanner(
          isFinal ? 'FINAL LAP!' : `LAP ${lap} / ${TOTAL_LAPS}`,
          isFinal ? '最后一圈，全速冲刺！' : '节奏超棒，保持漂移！',
          1.45,
        );
      },
      onFinish: () => {
        if (!isPlayer) return;
        this.phase = 'finished';
        this.updateRankings();
        const sorted = [...this.karts].sort((a, b) => a.rank - b.rank);
        this.sound.playFinish(this.player.rank === 1);
        this.hud.showBanner('FINISH!', `第 ${this.player.rank} 名冲线！`, 1.8);
        setTimeout(() => {
          if (this.phase === 'finished') {
            this.hud.showFinishOverlay(sorted);
          }
        }, 1250);
      },
      onSplashRescue: () => {
        this.vfx.burstStars(kart.position.clone().add(new THREE.Vector3(0, 1.0, 0)), 16);
        if (isPlayer) {
          this.sound.playSplashRescue();
          this.hud.showCallout('星光救起回归赛道！', 1.1);
        }
      },
    };
  }

  private step(rawDt: number): void {
    this.totalElapsed += rawDt;

    // 爽快微顿挫（仅作用于加速带/紫焰爆发一瞬间，不冻结渲染）
    let dt = rawDt;
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      dt = rawDt * 0.28;
    }

    // 1. 倒计时状态推进
    if (this.phase === 'countdown') {
      this.countdownTimer -= rawDt;
      const curInt = Math.ceil(this.countdownTimer);
      if (curInt < this.lastCountdownInt && curInt >= 1 && curInt <= 3) {
        this.lastCountdownInt = curInt;
        this.sound.playCountdown(false);
        this.hud.showBanner(String(curInt), curInt === 1 ? '蓄力出发！' : '准备冲刺', 0.85);
      }
      if (this.countdownTimer <= 0) {
        this.phase = 'racing';
        this.sound.playCountdown(true);
        this.hud.showBanner('GO!!', '全速前进！', 0.95);
      }
    }

    const canMove = this.phase === 'racing' || this.phase === 'finished';
    if (this.phase === 'racing') {
      this.raceElapsed += dt;
    }

    // 2. 更新玩家与 4 辆 AI 赛车
    const playerInput = this.input.poll();
    for (const kart of this.karts) {
      const events = this.createKartEvents(kart);
      if (kart.profile.isPlayer) {
        // 冲线后由 AI 温和接管做绕场庆祝巡航
        if (this.phase === 'finished') {
          const brain = this.aiBrains.get('star')!;
          const auto = brain.computeInput(kart, this.player, this.track, this.totalElapsed);
          kart.update(dt, auto.input, this.track, this.tuning, true, this.raceElapsed, events, 0.72);
        } else {
          kart.update(dt, playerInput, this.track, this.tuning, canMove, this.raceElapsed, events, 1.0);
        }
      } else {
        const brain = this.aiBrains.get(kart.profile.id)!;
        const { input: aiInput, speedMultiplier } = brain.computeInput(
          kart,
          this.player,
          this.track,
          this.totalElapsed,
        );
        kart.update(
          dt,
          aiInput,
          this.track,
          this.tuning,
          canMove,
          this.raceElapsed,
          events,
          speedMultiplier,
        );
      }
    }

    // 3. 车辆间轻柔弹性碰撞分离（防止车与车互相穿模叠一起！）
    this.resolveKartCollisions();

    // 4. 加速星拾取检测
    this.pickups?.update(dt, this.totalElapsed, this.karts, (kart, starPos) => {
      this.vfx.burstStars(starPos, 16);
      kart.applyStarPickup(this.createKartEvents(kart));
    });

    // 5. 更新实时排名
    this.updateRankings();

    // 6. 动态场景（海浪、风车、热气球、加速带、岸沫）+ 粒子特效 + 音效
    this.worldHandles?.update(dt, this.totalElapsed);
    this.vfx.update(dt, this.totalElapsed, this.karts, this.player);
    this.sound.updateEngine(
      this.player.speed / Math.max(1, this.tuning.maxSpeed),
      this.player.drifting,
      this.player.driftTier,
      this.player.boostTimer > 0,
      this.player.airborne,
    );

    // 7. 追尾相机（带漂移侧摆、涡轮 FOV 扩张、微震、阴影跟随）
    this.updateCamera(dt, false);
    this.pipeline.updateShadowAnchor(this.player.position);

    // 8. 刷新 HUD + 渲染最终帧
    this.hud.update(rawDt, this.player, this.karts, this.raceElapsed);
    this.pipeline.render();
  }

  private resolveKartCollisions(): void {
    const minDist = 2.25;
    const minDistSq = minDist * minDist;
    for (let i = 0; i < this.karts.length; i++) {
      const a = this.karts[i];
      if (a.rescueTimer > 0) continue;
      for (let j = i + 1; j < this.karts.length; j++) {
        const b = this.karts[j];
        if (b.rescueTimer > 0) continue;
        const dx = b.position.x - a.position.x;
        const dz = b.position.z - a.position.z;
        const dy = Math.abs(b.position.y - a.position.y);
        if (dy > 1.8) continue;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.0001 && d2 < minDistSq) {
          const d = Math.sqrt(d2);
          const push = (minDist - d) * 0.5;
          const nx = dx / d;
          const nz = dz / d;
          a.position.x -= nx * push;
          a.position.z -= nz * push;
          b.position.x += nx * push;
          b.position.z += nz * push;
        }
      }
    }
  }

  private updateRankings(): void {
    const sorted = [...this.karts].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalProgress - a.totalProgress;
    });
    sorted.forEach((k, idx) => {
      k.rank = idx + 1;
    });
  }

  private updateCamera(dt: number, snap: boolean): void {
    const cam = this.pipeline.camera;

    if (this.phase === 'title') {
      // 标题画面：起跑全景缓缓电影级摇移，一眼尽览起跑龙门拱、5 辆烤漆赛车、棕榈椰林与远处海岸灯塔！
      const sway = Math.sin(this.totalElapsed * 0.42) * 3.8;
      const desiredPos = new THREE.Vector3(
        this.player.position.x + sway,
        this.player.position.y + 5.6,
        this.player.position.z - 13.5,
      );
      const desiredLook = new THREE.Vector3(
        this.player.position.x,
        this.player.position.y + 2.4,
        this.player.position.z + 24,
      );
      cam.position.copy(desiredPos);
      cam.lookAt(desiredLook);
      return;
    }

    if (this.phase === 'finished') {
      // 冲线庆祝绕车巡礼镜头
      const a = this.totalElapsed * 0.85;
      const r = 8.4;
      const desiredPos = new THREE.Vector3(
        this.player.position.x + Math.sin(a) * r,
        this.player.position.y + 3.6,
        this.player.position.z + Math.cos(a) * r,
      );
      this.camPos.lerp(desiredPos, Math.min(1, dt * 4));
      this.camLook.lerp(
        new THREE.Vector3(this.player.position.x, this.player.position.y + 1.4, this.player.position.z),
        Math.min(1, dt * 6),
      );
      cam.position.copy(this.camPos);
      cam.lookAt(this.camLook);
      return;
    }

    // 正常竞速追尾镜头（紧随航向 + 漂移柔和摆尾预看弯道 + 涡轮爆发 FOV 拉远扩张 + 轻震屏）
    const viewYaw = this.player.heading - (this.player.drifting ? this.player.driftDir * 0.14 : 0);
    const backX = -Math.sin(viewYaw);
    const backZ = -Math.cos(viewYaw);
    const boostExtraDist = this.player.boostTimer > 0 ? 1.15 : 0;
    const dist = this.tuning.cameraDistance + boostExtraDist;
    const height = this.tuning.cameraHeight + (this.player.airborne ? 1.1 : 0);

    const desiredPos = new THREE.Vector3(
      this.player.position.x + backX * dist,
      this.player.position.y + height,
      this.player.position.z + backZ * dist,
    );
    const desiredLook = new THREE.Vector3(
      this.player.position.x - backX * 14,
      this.player.position.y + 1.65,
      this.player.position.z - backZ * 14,
    );

    if (snap || !this.camInit) {
      this.camPos.copy(desiredPos);
      this.camLook.copy(desiredLook);
      this.camInit = true;
    } else {
      const followRate = Math.min(1, dt * 9.5);
      this.camPos.lerp(desiredPos, followRate);
      this.camLook.lerp(desiredLook, Math.min(1, dt * 13));
    }

    // 衰减微震（仅在漂移爆发 / 加速带 / 特技触发）
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 1.9);
    const shakeAmt = this.shakeTrauma * this.shakeTrauma * 0.34;
    const sx = (Math.sin(this.totalElapsed * 71) * 0.7 + Math.cos(this.totalElapsed * 43) * 0.3) * shakeAmt;
    const sy = (Math.cos(this.totalElapsed * 63) * 0.7 + Math.sin(this.totalElapsed * 37) * 0.3) * shakeAmt;

    cam.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    cam.lookAt(this.camLook);

    // 涡轮冲刺 FOV 扩张（营造强烈加速推背感！）
    const targetFov =
      this.tuning.baseFov +
      (this.player.boostTimer > 0 ? 11.5 : 0) +
      THREE.MathUtils.clamp((this.player.speed - 36) * 0.24, 0, 5.5);
    this.currentFov = THREE.MathUtils.lerp(this.currentFov, targetFov, Math.min(1, dt * 8.5));
    if (Math.abs(cam.fov - this.currentFov) > 0.05) {
      cam.fov = this.currentFov;
      cam.updateProjectionMatrix();
    }
  }

  private installDebugApi(): void {
    const api: KirbyKartDebugApi = {
      startNow: () => {
        this.sound.unlock();
        this.hud.hideStartOverlay();
        this.hud.hideFinishOverlay();
        this.resetGrid();
        this.phase = 'racing';
        this.hud.showBanner('GO!!', '全速前进！', 0.65);
      },
      getPhase: () => this.phase,
      getTelemetry: () => ({
        phase: this.phase,
        trackLength: Math.round(this.track.totalLength),
        playerPos: [
          Number(this.player.position.x.toFixed(2)),
          Number(this.player.position.y.toFixed(2)),
          Number(this.player.position.z.toFixed(2)),
        ],
        speedKmh: Math.round(this.player.speed * 3.1),
        lap: this.player.lap,
        rank: this.player.rank,
        driftTier: this.player.driftTier,
        airborne: this.player.airborne,
        drawCalls: this.pipeline.renderer.info.render.calls,
        triangles: this.pipeline.renderer.info.render.triangles,
        fps: Math.round(this.fpsAvg),
      }),
      setTuningPanelOpen: (open: boolean) => this.tuningPanel.setOpen(open),
      setVirtualKey: (code: string, down: boolean) => this.input.setVirtualKey(code, down),
      stageScene: (preset) => {
        this.hud.hideStartOverlay();
        this.hud.hideFinishOverlay();
        this.phase = 'racing';
        if (preset === 'start_grid') {
          this.resetGrid();
          this.phase = 'racing';
          this.updateCamera(0.016, true);
        } else if (preset === 'drift_corner') {
          // 切到灯塔高速内倾大回环，实机高速右漂并蓄至紫焰满载，旁边有 AI 紧贴追逐！
          this.player.placeAtTrackT(this.track, 0.165, -0.4, 43);
          this.player.drifting = true;
          this.player.driftDir = -1;
          this.player.driftCharge = 2.45;
          this.player.driftTier = 3;
          this.player.boostTimer = 0;
          this.player.boostPower = 0;
          this.hud.showCallout('终极紫焰满载！', 1.4);
          this.karts[1].placeAtTrackT(this.track, 0.176, 1.5, 42);
          this.karts[2].placeAtTrackT(this.track, 0.184, -1.6, 41);
          this.updateCamera(0.016, true);
        } else if (preset === 'shortcut_jump') {
          // 切到海湾高空跳台近道飞跃瞬间，空中星环 + 碧蓝海湾 + 阳光海岛全景！
          const sc = this.track.shortcut;
          const midAir = new THREE.Vector3().lerpVectors(sc.launchPos, sc.landingPos, 0.28);
          midAir.y += 8.6;
          const dir = new THREE.Vector3().subVectors(sc.landingPos, sc.launchPos);
          this.player.position.copy(midAir);
          this.player.heading = Math.atan2(dir.x, dir.z);
          this.player.speed = 58;
          this.player.vy = 7.4;
          this.player.airborne = true;
          this.player.airTime = 0.4;
          this.player.boostTimer = 1.1;
          this.player.boostPower = 18;
          this.player.drifting = false;
          this.player.trackT = 0.42;
          this.hud.showCallout('空中星辰特技！★', 1.4);
          this.vfx.burstStars(midAir.clone().add(new THREE.Vector3(0, 1.0, 0)), 24);
          this.karts[1].placeAtTrackT(this.track, 0.415, 0.2, 43);
          this.karts[2].placeAtTrackT(this.track, 0.432, -1.4, 42);
          this.updateCamera(0.016, true);
        }
      },
    };
    window.__KIRBY_KART__ = api;

    // 仅当地址栏包含 ?qa=1 时挂载验收快捷条（正式游玩完全干净不出现）
    if (new URLSearchParams(window.location.search).get('qa') === '1') {
      const strip = document.createElement('div');
      strip.className = 'qa-strip';
      strip.innerHTML = `
        <button data-qa="start_grid">起跑全景</button>
        <button data-qa="drift_corner">漂移紫焰</button>
        <button data-qa="shortcut_jump">跳台海景</button>
        <span class="qa-telemetry">QA</span>
      `;
      const telEl = strip.querySelector('.qa-telemetry')!;
      strip.querySelectorAll<HTMLButtonElement>('[data-qa]').forEach((b) => {
        b.addEventListener('click', () => {
          const mode = b.dataset.qa as 'start_grid' | 'drift_corner' | 'shortcut_jump';
          api.stageScene(mode);
          const t = api.getTelemetry();
          telEl.textContent = `${t.trackLength}m | ${t.fps}fps | DC:${t.drawCalls} | Tri:${Math.round(t.triangles / 1000)}k | Tier:${t.driftTier}`;
        });
      });
      document.getElementById('hud-root')?.appendChild(strip);
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyStart);
    this.input.dispose();
    this.sound.dispose();
    this.vfx.dispose();
    this.pickups?.dispose();
    this.worldHandles?.dispose();
    this.pipeline.dispose();
  }
}
