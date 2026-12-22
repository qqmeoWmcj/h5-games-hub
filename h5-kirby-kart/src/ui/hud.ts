import { TOTAL_LAPS } from '../config/tuning';
import { KartController } from '../entities/kartController';
import { TrackSpline } from '../track/spline';

export interface HudCallbacks {
  onStartRace: () => void;
  onRestartRace: () => void;
  onToggleMute: () => boolean;
  onTouchInput: (btn: 'left' | 'right' | 'drift' | 'gas', down: boolean) => void;
}

const RANK_SUFFIX = ['st', 'nd', 'rd', 'th', 'th'];

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  const whole = Math.floor(rem);
  const hundredths = Math.floor((rem - whole) * 100);
  return `${mins}:${String(whole).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}

/**
 * 极简清爽任天堂风竞速 HUD：
 * - 左上角：名次大徽章 + 圈数 + 计时 + 星星
 * - 左下角：一眼看清全员的 2D 赛道小地图
 * - 右下角：时速 + 蓝→橙→紫三档漂移蓄力条
 * - 中央：3-2-1-GO 倒计时大字 + 漂移/特技爆发提示
 * - 开场标题卡片 + 3 圈完整结算卡片 + 可选手机触屏按键
 */
export class RaceHud {
  readonly tuningSlot: HTMLDivElement;

  private root: HTMLElement;
  private rankBadge: HTMLDivElement;
  private rankNum: HTMLSpanElement;
  private rankSuffix: HTMLSpanElement;
  private lapValue: HTMLSpanElement;
  private timeValue: HTMLSpanElement;
  private starValue: HTMLSpanElement;

  private speedNum: HTMLSpanElement;
  private boostTag: HTMLSpanElement;
  private driftFill: HTMLDivElement;

  private minimapCanvas: HTMLCanvasElement;
  private minimapCtx: CanvasRenderingContext2D;
  private minimapPts: { x: number; y: number }[] = [];
  private minimapShortcutPts: { x: number; y: number }[] = [];
  private mapBounds = { minX: 0, maxX: 1, minZ: 0, maxZ: 1 };

  private centerBanner: HTMLDivElement;
  private bannerMain: HTMLDivElement;
  private bannerSub: HTMLDivElement;
  private bannerTimer = 0;

  private calloutToast: HTMLDivElement;
  private calloutTimer = 0;

  private startOverlay: HTMLDivElement;
  private finishOverlay: HTMLDivElement;
  private finishTitle: HTMLHeadingElement;
  private finishList: HTMLDivElement;
  private touchBar: HTMLDivElement;
  private muteBtn: HTMLButtonElement;

  constructor(container: HTMLElement, track: TrackSpline, callbacks: HudCallbacks) {
    this.root = container;
    this.root.innerHTML = `
      <div class="hud-top-left">
        <div class="rank-badge" data-rank="1">
          <span class="rank-num">1</span>
          <span class="rank-suffix">st</span>
        </div>
        <div class="lap-card">
          <div class="lap-row">
            <span class="lap-label">LAP</span>
            <span class="lap-value">1 / ${TOTAL_LAPS}</span>
          </div>
          <div class="race-meta">
            <span class="race-time">0:00.00</span>
            <span class="star-pill">★ <b class="star-count">0</b></span>
          </div>
        </div>
      </div>

      <div class="tuning-dock">
        <div class="tuning-top-btns">
          <button class="pill-btn btn-mute" title="音效开关">🔊 音效</button>
          <button class="pill-btn btn-restart" title="重新开跑">↻ 重跑</button>
        </div>
      </div>

      <div class="minimap-wrap">
        <canvas class="minimap-canvas" width="280" height="280"></canvas>
      </div>

      <div class="hud-bottom-right">
        <div class="speed-panel">
          <div class="speed-top">
            <div>
              <span class="speed-num">0</span>
              <span class="speed-unit">km/h</span>
            </div>
            <span class="boost-tag" data-tier="0">READY</span>
          </div>
          <div class="drift-meter">
            <div class="drift-fill" data-tier="1"></div>
            <div class="drift-ticks">
              <span style="left: 22%"></span>
              <span style="left: 57%"></span>
            </div>
          </div>
        </div>
        <div class="controls-hint">WASD / 方向键转向加速 · 空格漂移蓄力 / 空中特技</div>
      </div>

      <div class="center-banner">
        <div class="banner-main">3</div>
        <div class="banner-sub">准备冲刺</div>
      </div>
      <div class="callout-toast">超级橙焰涡轮！</div>

      <div class="touch-controls">
        <div class="touch-group">
          <button class="touch-btn" data-touch="left">◀</button>
          <button class="touch-btn" data-touch="right">▶</button>
        </div>
        <div class="touch-group">
          <button class="touch-btn drift" data-touch="drift">漂移/特技</button>
          <button class="touch-btn" data-touch="gas">油门</button>
        </div>
      </div>

      <div class="modal-overlay start-overlay">
        <div class="modal-card">
          <div class="game-badge">STARBAY SKY CIRCUIT · 3 圈竞速</div>
          <h1 class="modal-title">星海浮岛大回环</h1>
          <p class="modal-sub">
            阳光海岛与云端浮桥无缝闭环！过弯长按空格蓄出 <b>蓝 → 橙 → 紫</b> 三档涡轮，海湾右侧还有高空跳台近道等你飞跃！
          </p>
          <div class="key-grid">
            <div class="key-chip"><b>W / ↑</b><span>油门加速</span></div>
            <div class="key-chip"><b>A D / ← →</b><span>灵活转向</span></div>
            <div class="key-chip"><b>空格 Space</b><span>漂移蓄力 · 特技</span></div>
          </div>
          <button class="primary-cta btn-start-race">开始冲刺！</button>
        </div>
      </div>

      <div class="modal-overlay finish-overlay hidden">
        <div class="modal-card">
          <div class="game-badge">RACE FINISH · 完赛成绩</div>
          <h2 class="modal-title finish-title">第 1 名 冠军冲线！</h2>
          <div class="results-list"></div>
          <button class="primary-cta btn-play-again">再来一局！</button>
        </div>
      </div>
    `;

    this.rankBadge = this.root.querySelector('.rank-badge')!;
    this.rankNum = this.root.querySelector('.rank-num')!;
    this.rankSuffix = this.root.querySelector('.rank-suffix')!;
    this.lapValue = this.root.querySelector('.lap-value')!;
    this.timeValue = this.root.querySelector('.race-time')!;
    this.starValue = this.root.querySelector('.star-count')!;

    this.speedNum = this.root.querySelector('.speed-num')!;
    this.boostTag = this.root.querySelector('.boost-tag')!;
    this.driftFill = this.root.querySelector('.drift-fill')!;

    this.minimapCanvas = this.root.querySelector('.minimap-canvas')!;
    this.minimapCtx = this.minimapCanvas.getContext('2d')!;
    this.precomputeMinimap(track);

    this.centerBanner = this.root.querySelector('.center-banner')!;
    this.bannerMain = this.root.querySelector('.banner-main')!;
    this.bannerSub = this.root.querySelector('.banner-sub')!;
    this.calloutToast = this.root.querySelector('.callout-toast')!;

    this.startOverlay = this.root.querySelector('.start-overlay')!;
    this.finishOverlay = this.root.querySelector('.finish-overlay')!;
    this.finishTitle = this.root.querySelector('.finish-title')!;
    this.finishList = this.root.querySelector('.results-list')!;
    this.touchBar = this.root.querySelector('.touch-controls')!;
    this.tuningSlot = this.root.querySelector('.tuning-dock')!;
    this.muteBtn = this.root.querySelector('.btn-mute')!;

    this.root.querySelector('.btn-start-race')!.addEventListener('click', () => {
      callbacks.onStartRace();
    });
    this.root.querySelector('.btn-play-again')!.addEventListener('click', () => {
      callbacks.onRestartRace();
    });
    this.root.querySelector('.btn-restart')!.addEventListener('click', () => {
      callbacks.onRestartRace();
    });
    this.muteBtn.addEventListener('click', () => {
      const muted = callbacks.onToggleMute();
      this.muteBtn.textContent = muted ? '🔇 静音' : '🔊 音效';
    });

    // 绑定手机/鼠标触屏控制按钮
    this.touchBar.querySelectorAll<HTMLButtonElement>('[data-touch]').forEach((btn) => {
      const kind = btn.dataset.touch as 'left' | 'right' | 'drift' | 'gas';
      const down = (e: Event) => {
        e.preventDefault();
        callbacks.onTouchInput(kind, true);
      };
      const up = (e: Event) => {
        e.preventDefault();
        callbacks.onTouchInput(kind, false);
      };
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    });
  }

  private precomputeMinimap(track: TrackSpline): void {
    const raw = track.getMinimapPoints(140);
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of raw) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    this.mapBounds = { minX, maxX, minZ, maxZ };
    this.minimapPts = raw.map((p) => this.projectMapPoint(p.x, p.z));

    const scPts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 10; i++) {
      const p = track.shortcut.curve.getPointAt(i / 10);
      scPts.push(this.projectMapPoint(p.x, p.z));
    }
    scPts.push(this.projectMapPoint(track.shortcut.landingPos.x, track.shortcut.landingPos.z));
    this.minimapShortcutPts = scPts;
  }

  private projectMapPoint(wx: number, wz: number): { x: number; y: number } {
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    const pad = 26;
    const spanX = Math.max(1, this.mapBounds.maxX - this.mapBounds.minX);
    const spanZ = Math.max(1, this.mapBounds.maxZ - this.mapBounds.minZ);
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    const ox = (w - spanX * scale) * 0.5;
    const oy = (h - spanZ * scale) * 0.5;
    return {
      x: ox + (this.mapBounds.maxX - wx) * scale,
      y: oy + (this.mapBounds.maxZ - wz) * scale,
    };
  }

  setTouchControlsVisible(visible: boolean): void {
    this.touchBar.classList.toggle('visible', visible);
  }

  hideStartOverlay(): void {
    this.startOverlay.classList.add('hidden');
  }

  showFinishOverlay(sortedKarts: KartController[]): void {
    const player = sortedKarts.find((k) => k.profile.isPlayer);
    const rank = player ? player.rank : 1;
    const titles = [
      '第 1 名 · 星海冠军！',
      '第 2 名 · 紧追冲线！',
      '第 3 名 · 登上领奖台！',
      `第 ${rank} 名 · 继续冲击冠军！`,
      `第 ${rank} 名 · 再练一波漂移！`,
    ];
    this.finishTitle.textContent = titles[Math.min(rank - 1, titles.length - 1)];

    this.finishList.innerHTML = sortedKarts
      .map((k) => {
        const timeStr = k.finished ? formatTime(k.finishTime) : '行驶中';
        return `
          <div class="result-row ${k.profile.isPlayer ? 'player' : ''}">
            <div class="result-left">
              <span>#${k.rank}</span>
              <span class="racer-dot" style="background:${k.profile.color}"></span>
              <span>${k.profile.name}${k.profile.isPlayer ? '（你）' : ''}</span>
            </div>
            <span>${timeStr}</span>
          </div>
        `;
      })
      .join('');
    this.finishOverlay.classList.remove('hidden');
  }

  hideFinishOverlay(): void {
    this.finishOverlay.classList.add('hidden');
  }

  showBanner(main: string, sub = '', duration = 1.0): void {
    this.bannerMain.textContent = main;
    this.bannerSub.textContent = sub;
    this.bannerSub.style.display = sub ? 'inline-block' : 'none';
    this.centerBanner.classList.add('show');
    this.bannerTimer = duration;
  }

  showCallout(text: string, duration = 1.15): void {
    this.calloutToast.textContent = text;
    this.calloutToast.classList.add('show');
    this.calloutTimer = duration;
  }

  update(dt: number, player: KartController, allKarts: KartController[], raceTime: number): void {
    // 1. 左上名次、圈数、计时、星星
    const r = Math.max(1, Math.min(5, player.rank));
    this.rankBadge.dataset.rank = String(r);
    this.rankNum.textContent = String(r);
    this.rankSuffix.textContent = RANK_SUFFIX[r - 1] || 'th';
    this.lapValue.textContent = `${Math.min(player.lap, TOTAL_LAPS)} / ${TOTAL_LAPS}`;
    this.timeValue.textContent = formatTime(raceTime);
    this.starValue.textContent = String(player.starCount);

    // 2. 右下速度表（换算成街机爽感 km/h）+ 三档漂移蓄力条
    const kmh = Math.round(Math.max(0, player.speed * 3.1));
    this.speedNum.textContent = String(kmh);

    const chargePct = Math.min(100, (player.driftCharge / 2.35) * 100);
    this.driftFill.style.width = `${player.boostTimer > 0 ? 100 : chargePct}%`;
    this.driftFill.dataset.tier = String(
      player.boostTimer > 0 ? 3 : Math.max(1, player.driftTier),
    );

    this.boostTag.dataset.tier = String(player.driftTier);
    this.boostTag.dataset.boost = player.boostTimer > 0 ? '1' : '0';
    if (player.boostTimer > 0) {
      this.boostTag.textContent = 'TURBO!';
    } else if (player.driftTier === 3) {
      this.boostTag.textContent = '终极紫焰';
    } else if (player.driftTier === 2) {
      this.boostTag.textContent = '超级橙焰';
    } else if (player.driftTier === 1) {
      this.boostTag.textContent = '蓝焰蓄力';
    } else if (player.drifting) {
      this.boostTag.textContent = 'DRIFT';
    } else {
      this.boostTag.textContent = 'READY';
    }

    // 3. 中央横幅与提示淡出计时
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.centerBanner.classList.remove('show');
      }
    }
    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) {
        this.calloutToast.classList.remove('show');
      }
    }

    // 4. 绘制清爽 2D 赛道小地图
    this.drawMinimap(allKarts);
  }

  private drawMinimap(karts: KartController[]): void {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (this.minimapPts.length < 3) return;

    // 跳台近道虚线轨迹
    if (this.minimapShortcutPts.length >= 2) {
      ctx.save();
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = 'rgba(255, 184, 34, 0.9)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      this.minimapShortcutPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 主赛道外白描边 + 清爽海蓝主体
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    this.minimapPts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 17;
    ctx.stroke();

    ctx.strokeStyle = '#4e6f9e';
    ctx.lineWidth = 10;
    ctx.stroke();

    // 起跑线醒目标记
    const s0 = this.minimapPts[0];
    ctx.fillStyle = '#ff4b66';
    ctx.beginPath();
    ctx.arc(s0.x, s0.y, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 先画 4 辆 AI，再把主角画在最顶层
    for (const pass of [0, 1]) {
      for (const k of karts) {
        if ((pass === 1) !== k.profile.isPlayer) continue;
        const p = this.projectMapPoint(k.position.x, k.position.z);
        const r = k.profile.isPlayer ? 9.5 : 6.8;
        ctx.fillStyle = k.profile.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = k.profile.isPlayer ? 3.5 : 2.2;
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
