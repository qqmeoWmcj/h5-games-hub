import type { InputManager } from '../core/InputManager';
import type { CopyAbility, HeroId, HudSnapshot } from '../types';
import {
  ABILITY_META,
  BOSS_EMBLEM_SVG,
  COIN_SVG,
  HELP_ICON_SVG,
  MEME_BADGE_SVG,
  PIXEL_ICON_SVG,
  renderAllySlotSvg,
  renderAvatarSvg,
  renderHeartSvg,
  renderSoundIconSvg,
  renderStarSlotSvg,
  TITLE_LOGO_SVG,
} from './HudIcons';

export interface HudCallbacks {
  onStartGame: () => void;
  onRestart: () => void;
  onContinueExplore: () => void;
  onToggleMute: () => void;
  onTogglePixel: () => void;
}

type AvatarMood = 'happy' | 'hurt' | 'power';

/**
 * 卡比软胶 × 马力欧奥德赛去框风格游戏 HUD：
 * - 100% 定制 SVG 矢量图表与暖可可棕软胶质感（零系统 Emoji / 零网页白药丸堆砌）
 * - 严格状态差分（Dirty-Check Diffing），按需触发物理弹性微交互动画
 */
export class MinimalHud {
  private titleLayer: HTMLDivElement;
  private playHud: HTMLDivElement;
  private bossBar: HTMLDivElement;
  private bossBanner: HTMLDivElement;
  private bossBannerText: HTMLSpanElement;
  private resultLayer: HTMLDivElement;
  private resultTicket: HTMLDivElement;
  private touchLayer: HTMLDivElement;
  private keysPopover: HTMLDivElement;

  private heroCluster: HTMLDivElement;
  private avatarEl: HTMLDivElement;
  private heartsEl: HTMLDivElement;
  private abilityEl: HTMLDivElement;
  private abilityIconEl: HTMLSpanElement;
  private abilityTextEl: HTMLSpanElement;
  private memesEl: HTMLDivElement;

  private coinsWrapEl: HTMLDivElement;
  private coinsEl: HTMLSpanElement;
  private starsEl: HTMLDivElement;
  private rescuedEl: HTMLDivElement;
  private zoneBannerEl: HTMLDivElement;
  private zoneNameEl: HTMLSpanElement;
  private hintEl: HTMLDivElement;
  private bossTrailEl: HTMLDivElement;
  private bossFillEl: HTMLDivElement;
  private bossPhaseEl: HTMLSpanElement;
  private muteBtn: HTMLButtonElement;
  private pixBtn: HTMLButtonElement;
  private resultStarsEl: HTMLDivElement;
  private resultAlliesEl: HTMLDivElement;
  private resultStatsEl: HTMLDivElement;
  private resultTitleEl: HTMLHeadingElement;
  private resultStampEl: HTMLDivElement;

  // 差分追踪状态
  private prevIsTitle: boolean | null = null;
  private prevIsEnd: boolean | null = null;
  private prevIsTouch: boolean | null = null;
  private prevHp = -1;
  private prevMaxHp = -1;
  private prevHeroId: HeroId | '' = '';
  private prevMood: AvatarMood | '' = '';
  private prevAbility: CopyAbility | '' = '';
  private prevMemeKey = '';
  private prevCoins = -1;
  private displayCoins = 0;
  private prevStars = -1;
  private prevMaxStars = -1;
  private prevRescued = -1;
  private prevMaxRescued = -1;
  private prevZone = '';
  private prevHint = '';
  private prevBossActive: boolean | null = null;
  private prevBossPhase = -1;
  private prevBossPct = -1;
  private prevMuted: boolean | null = null;
  private prevPixel: boolean | null = null;

  private moodOverride: AvatarMood | null = null;
  private moodTimer: number | null = null;
  private zoneTimer: number | null = null;
  private bossBannerTimer: number | null = null;

  constructor(private root: HTMLElement, input: InputManager, cb: HudCallbacks) {
    this.root.innerHTML = `
      <div class="title-screen" id="title-layer">
        <div class="title-stage">
          <div class="title-logo-wrap">${TITLE_LOGO_SVG}</div>
          <button class="btn-play" id="btn-play">
            <span class="btn-play-gloss" aria-hidden="true"></span>
            <span class="btn-play-label">出发冒险</span>
          </button>
        </div>

        <button class="help-fab" id="btn-help" type="button" title="操作说明" aria-label="操作说明">
          ${HELP_ICON_SVG}
        </button>

        <div class="keys-popover" id="keys-popover" style="display:none">
          <div class="keys-pop-title">奶酪湾冒险操作图鉴</div>
          <div class="keys-grid">
            <div class="key-item"><kbd>W A S D</kbd><span>移动方向</span></div>
            <div class="key-item"><kbd>Space</kbd><span>二段跳 / 滑翔</span></div>
            <div class="key-item"><kbd>J</kbd><span>吸入 / 复制技能</span></div>
            <div class="key-item"><kbd>C</kbd><span>空中千斤坠</span></div>
            <div class="key-item"><kbd>K</kbd><span>盾反飞牌</span></div>
            <div class="key-item"><kbd>Z</kbd><span>奶比狂笑</span></div>
          </div>
          <div class="keys-pop-note">支持 Xbox / PS / Switch 手柄即插即玩 · 按 ~ 开启调试台</div>
        </div>
      </div>

      <div class="hud-layer" id="play-hud" style="display:none">
        <!-- 顶部区域旅游丝带（切换区域自动滑出，2.4s 后自动收起） -->
        <div class="zone-banner" id="zone-banner" style="display:none">
          <span class="zone-pin" aria-hidden="true"></span>
          <span id="hud-zone">区1 · 青草沙滩营地</span>
        </div>

        <!-- 轻气泡引导提示 -->
        <div class="hint-toast" id="hud-hint" style="display:none"></div>

        <!-- 左下角卡比风动态仪表集群 -->
        <div class="hud-hero-cluster" id="hud-hero-cluster">
          <div class="hero-avatar-ring" id="hud-avatar"></div>
          <div class="hero-meters">
            <div class="hearts-rack" id="hud-hearts"></div>
            <div class="hero-tags-row">
              <div class="ability-sticker" id="hud-ability">
                <span class="ab-ico" id="ab-ico"></span>
                <span class="ab-txt" id="ab-txt">嗷呜吸入</span>
              </div>
              <div class="meme-badges" id="hud-memes"></div>
            </div>
          </div>
        </div>

        <!-- 右上角奥德赛去框浮雕收集栏（零背景盒子） -->
        <div class="hud-top-right">
          <div class="sky-counter coin-counter" id="coin-wrap">
            <span class="sky-ico coin-ico">${COIN_SVG}</span>
            <span class="sky-num" id="hud-coins">0</span>
          </div>
          <div class="sky-slots star-slots" id="hud-stars" aria-label="大金星"></div>
          <div class="sky-slots ally-slots" id="hud-rescued" aria-label="奶家人"></div>
        </div>

        <!-- Boss 切阶段漫画斜切条幅 -->
        <div class="boss-banner" id="boss-banner" style="display:none">
          <span class="boss-banner-emblem">${BOSS_EMBLEM_SVG}</span>
          <span class="boss-banner-text" id="boss-banner-text">PHASE 1 · 我要验牌！</span>
        </div>

        <!-- Boss 底部专业刻度延迟血条 -->
        <div class="boss-bar-wrap" id="boss-bar" style="display:none">
          <div class="boss-emblem-badge">${BOSS_EMBLEM_SVG}</div>
          <div class="boss-bar-body">
            <div class="boss-header">
              <span class="boss-name">雷霆嘉豪王</span>
              <span class="boss-phase" id="boss-phase">PHASE 1 · 我要验牌</span>
            </div>
            <div class="boss-track">
              <div class="boss-trail" id="boss-trail"></div>
              <div class="boss-fill" id="boss-fill"></div>
              <span class="boss-tick" style="left:33.33%"></span>
              <span class="boss-tick" style="left:66.66%"></span>
            </div>
          </div>
        </div>

        <!-- 右下角纯图标软糖控制钮 -->
        <div class="hud-bottom-right">
          <button class="gummy-icon-btn" id="btn-pix" type="button" title="切换立体像素滤镜" aria-label="切换立体像素滤镜">
            ${PIXEL_ICON_SVG}
          </button>
          <button class="gummy-icon-btn" id="btn-mute" type="button" title="静音开关" aria-label="静音开关"></button>
        </div>
      </div>

      <div class="touch-layer" id="touch-layer" style="display:none">
        <div class="joy-zone" id="joy-zone"><div class="joy-knob" id="joy-knob"></div></div>
        <div class="touch-actions">
          <button class="t-btn pound" id="t-pound" type="button">坠</button>
          <button class="t-btn dash" id="t-dash" type="button">闪</button>
          <button class="t-btn act" id="t-act" type="button">吸打</button>
          <button class="t-btn jmp" id="t-jmp" type="button">跳</button>
        </div>
      </div>

      <!-- 游园纪念票结算界面 -->
      <div class="result-layer" id="result-layer" style="display:none">
        <div class="ticket-card" id="result-ticket">
          <div class="ticket-ribbon"><h2 id="res-title">阳光奶酪湾大胜利！</h2></div>
          <div class="ticket-shelf" id="res-stars"></div>
          <div class="ticket-allies" id="res-allies"></div>
          <div class="res-stats" id="res-stats"></div>
          <div class="rank-stamp" id="res-stamp"></div>
          <div class="res-actions">
            <button class="btn-play small" id="btn-again" type="button">
              <span class="btn-play-gloss" aria-hidden="true"></span>
              <span class="btn-play-label">再来一局</span>
            </button>
            <button class="btn-secondary" id="btn-free" type="button">继续逛岛</button>
          </div>
        </div>
      </div>
    `;

    this.titleLayer = this.root.querySelector('#title-layer')!;
    this.playHud = this.root.querySelector('#play-hud')!;
    this.bossBar = this.root.querySelector('#boss-bar')!;
    this.bossBanner = this.root.querySelector('#boss-banner')!;
    this.bossBannerText = this.root.querySelector('#boss-banner-text')!;
    this.resultLayer = this.root.querySelector('#result-layer')!;
    this.resultTicket = this.root.querySelector('#result-ticket')!;
    this.touchLayer = this.root.querySelector('#touch-layer')!;
    this.keysPopover = this.root.querySelector('#keys-popover')!;

    this.heroCluster = this.root.querySelector('#hud-hero-cluster')!;
    this.avatarEl = this.root.querySelector('#hud-avatar')!;
    this.heartsEl = this.root.querySelector('#hud-hearts')!;
    this.abilityEl = this.root.querySelector('#hud-ability')!;
    this.abilityIconEl = this.root.querySelector('#ab-ico')!;
    this.abilityTextEl = this.root.querySelector('#ab-txt')!;
    this.memesEl = this.root.querySelector('#hud-memes')!;

    this.coinsWrapEl = this.root.querySelector('#coin-wrap')!;
    this.coinsEl = this.root.querySelector('#hud-coins')!;
    this.starsEl = this.root.querySelector('#hud-stars')!;
    this.rescuedEl = this.root.querySelector('#hud-rescued')!;
    this.zoneBannerEl = this.root.querySelector('#zone-banner')!;
    this.zoneNameEl = this.root.querySelector('#hud-zone')!;
    this.hintEl = this.root.querySelector('#hud-hint')!;
    this.bossTrailEl = this.root.querySelector('#boss-trail')!;
    this.bossFillEl = this.root.querySelector('#boss-fill')!;
    this.bossPhaseEl = this.root.querySelector('#boss-phase')!;
    this.muteBtn = this.root.querySelector('#btn-mute')!;
    this.pixBtn = this.root.querySelector('#btn-pix')!;
    this.resultStarsEl = this.root.querySelector('#res-stars')!;
    this.resultAlliesEl = this.root.querySelector('#res-allies')!;
    this.resultStatsEl = this.root.querySelector('#res-stats')!;
    this.resultTitleEl = this.root.querySelector('#res-title')!;
    this.resultStampEl = this.root.querySelector('#res-stamp')!;

    this.root.querySelector('#btn-play')!.addEventListener('click', cb.onStartGame);
    this.root.querySelector('#btn-again')!.addEventListener('click', cb.onRestart);
    this.root.querySelector('#btn-free')!.addEventListener('click', cb.onContinueExplore);
    this.muteBtn.addEventListener('click', cb.onToggleMute);
    this.pixBtn.addEventListener('click', cb.onTogglePixel);

    const helpBtn = this.root.querySelector('#btn-help')!;
    helpBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = this.keysPopover.style.display !== 'none';
      this.keysPopover.style.display = open ? 'none' : 'block';
    });
    this.titleLayer.addEventListener('click', (e) => {
      if (this.keysPopover.style.display !== 'none' && !this.keysPopover.contains(e.target as Node)) {
        this.keysPopover.style.display = 'none';
      }
    });

    this.wireTouchControls(input);
  }

  private replayAnim(el: HTMLElement, className: string): void {
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  private showZoneBanner(name: string): void {
    this.zoneNameEl.textContent = name;
    this.zoneBannerEl.style.display = 'inline-flex';
    this.replayAnim(this.zoneBannerEl, 'banner-enter');
    if (this.zoneTimer) window.clearTimeout(this.zoneTimer);
    this.zoneTimer = window.setTimeout(() => {
      this.zoneBannerEl.style.display = 'none';
    }, 2400);
  }

  private triggerBossBanner(phase: 1 | 2 | 3): void {
    const label =
      phase === 1 ? 'PHASE 1 · 我要验牌！' : phase === 2 ? 'PHASE 2 · 狂飙狗奶！' : 'PHASE 3 · 你已急哭！';
    this.bossBannerText.textContent = label;
    this.bossBanner.style.display = 'inline-flex';
    this.replayAnim(this.bossBanner, 'boss-banner-pop');
    if (this.bossBannerTimer) window.clearTimeout(this.bossBannerTimer);
    this.bossBannerTimer = window.setTimeout(() => {
      this.bossBanner.style.display = 'none';
    }, 1850);
  }

  private setTemporaryMood(mood: AvatarMood, durationMs: number): void {
    this.moodOverride = mood;
    if (this.moodTimer) window.clearTimeout(this.moodTimer);
    this.moodTimer = window.setTimeout(() => {
      this.moodOverride = null;
    }, durationMs);
  }

  private wireTouchControls(input: InputManager): void {
    const joy = this.root.querySelector('#joy-zone') as HTMLDivElement;
    const knob = this.root.querySelector('#joy-knob') as HTMLDivElement;
    let joyId: number | null = null;

    joy.addEventListener('pointerdown', (e) => {
      joyId = e.pointerId;
      joy.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    joy.addEventListener('pointermove', (e) => {
      if (e.pointerId === joyId) updateJoy(e.clientX, e.clientY);
    });
    const endJoy = (e: PointerEvent) => {
      if (e.pointerId === joyId) {
        joyId = null;
        knob.style.transform = 'translate(0px, 0px)';
        input.touchMoveX = 0;
        input.touchMoveZ = 0;
      }
    };
    joy.addEventListener('pointerup', endJoy);
    joy.addEventListener('pointercancel', endJoy);
    joy.addEventListener('lostpointercapture', endJoy);

    function updateJoy(cx: number, cy: number) {
      const r = joy.getBoundingClientRect();
      const dx = cx - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      const maxR = r.width * 0.42;
      const dist = Math.min(maxR, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const nx = Math.cos(ang) * (dist / maxR);
      const nz = Math.sin(ang) * (dist / maxR);
      knob.style.transform = `translate(${nx * maxR}px, ${nz * maxR}px)`;
      input.touchMoveX = nx;
      input.touchMoveZ = nz;
    }

    const bindBtn = (sel: string, down: () => void, up?: () => void) => {
      const el = this.root.querySelector(sel)!;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        down();
      });
      if (up) {
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('lostpointercapture', up);
      }
    };
    bindBtn('#t-jmp', () => input.emitVirtualJump(), () => input.releaseVirtualJump());
    bindBtn('#t-act', () => input.emitVirtualAction(true), () => input.emitVirtualAction(false));
    bindBtn('#t-dash', () => input.emitVirtualDash());
    bindBtn('#t-pound', () => input.emitVirtualPound());
  }

  public sync(s: HudSnapshot): void {
    const isTitle = s.phase === 'title';
    const isEnd = s.phase === 'victory' || s.phase === 'defeat';

    if (isTitle !== this.prevIsTitle) {
      this.prevIsTitle = isTitle;
      this.titleLayer.style.display = isTitle ? 'flex' : 'none';
      this.playHud.style.display = !isTitle ? 'flex' : 'none';
      if (isTitle) {
        this.keysPopover.style.display = 'none';
      } else {
        this.showZoneBanner(s.zoneName);
        this.prevZone = s.zoneName;
      }
    }

    if (s.isTouch !== this.prevIsTouch) {
      this.prevIsTouch = s.isTouch;
      this.playHud.classList.toggle('is-touch', s.isTouch);
    }

    const showTouch = !isTitle && !isEnd && s.isTouch;
    this.touchLayer.style.display = showTouch ? 'block' : 'none';

    if (isEnd !== this.prevIsEnd) {
      this.prevIsEnd = isEnd;
      this.resultLayer.style.display = isEnd ? 'flex' : 'none';
      if (isEnd) {
        this.renderResultTicket(s);
      }
    }

    if (isTitle) return;

    // 1. 血量与受击表情联动
    if (s.hp !== this.prevHp || s.maxHp !== this.prevMaxHp) {
      const oldHp = this.prevHp;
      this.prevHp = s.hp;
      this.prevMaxHp = s.maxHp;

      let heartsHtml = '';
      for (let i = 0; i < s.maxHp; i++) {
        const filled = i < s.hp;
        let cls = 'heart-slot';
        if (oldHp >= 0) {
          if (!filled && i < oldHp) cls += ' heart-break';
          else if (filled && i >= oldHp) cls += ' heart-pop';
        }
        heartsHtml += `<span class="${cls}">${renderHeartSvg(filled)}</span>`;
      }
      this.heartsEl.innerHTML = heartsHtml;

      if (oldHp >= 0 && s.hp < oldHp) {
        this.setTemporaryMood('hurt', 900);
        this.replayAnim(this.heroCluster, 'shake-hurt');
      }
    }

    // 2. 复制能力与盖章动效
    if (s.ability !== this.prevAbility) {
      const hadPrev = this.prevAbility !== '';
      this.prevAbility = s.ability;
      const ab = ABILITY_META[s.ability];
      this.abilityIconEl.innerHTML = ab.svg;
      this.abilityTextEl.textContent = ab.label;
      this.abilityEl.style.setProperty('--ab-bg', ab.color);
      this.abilityEl.style.setProperty('--ab-shadow', ab.shadow);
      this.abilityEl.dataset.ability = s.ability;
      if (hadPrev) {
        this.replayAnim(this.abilityEl, 'stamp-pop');
        if (s.ability !== 'none') this.setTemporaryMood('power', 1100);
      }
    }

    // 3. 动态奶比头像（角色切换或情绪切换时才重绘）
    const activeMood: AvatarMood = this.moodOverride ?? (s.ability !== 'none' ? 'power' : 'happy');
    if (s.heroId !== this.prevHeroId || activeMood !== this.prevMood) {
      const heroChanged = this.prevHeroId !== '' && s.heroId !== this.prevHeroId;
      this.prevHeroId = s.heroId;
      this.prevMood = activeMood;
      this.avatarEl.innerHTML = renderAvatarSvg(s.heroId, activeMood);
      if (heroChanged) this.replayAnim(this.avatarEl, 'pop-bump');
    }

    // 4. 社区 meme 彩蛋小徽章
    const memeKey = `${s.memeHat}_${s.hasFrogMilk ? 1 : 0}`;
    if (memeKey !== this.prevMemeKey) {
      this.prevMemeKey = memeKey;
      let html = '';
      if (s.memeHat === 'lychee') html += `<span class="meme-dot" title="失去荔枝">${MEME_BADGE_SVG.lychee}</span>`;
      if (s.memeHat === 'gentleman') html += `<span class="meme-dot" title="绅士礼帽">${MEME_BADGE_SVG.gentleman}</span>`;
      if (s.hasFrogMilk) html += `<span class="meme-dot" title="野生蛙奶">${MEME_BADGE_SVG.frogmilk}</span>`;
      this.memesEl.innerHTML = html;
      if (html) this.replayAnim(this.memesEl, 'pop-bump');
    }

    // 5. 右上角无框金币数字平滑滚动 + 弹跳
    if (s.coins !== this.prevCoins) {
      const increased = this.prevCoins >= 0 && s.coins > this.prevCoins;
      if (this.prevCoins < 0) this.displayCoins = s.coins;
      this.prevCoins = s.coins;
      if (increased) this.replayAnim(this.coinsWrapEl, 'pop-bump');
    }
    if (this.displayCoins !== s.coins) {
      const diff = s.coins - this.displayCoins;
      const step = Math.abs(diff) <= 1 ? diff : Math.sign(diff) * Math.ceil(Math.abs(diff) * 0.35);
      this.displayCoins += step;
      this.coinsEl.textContent = String(this.displayCoins);
    } else if (this.coinsEl.textContent !== String(s.coins)) {
      this.coinsEl.textContent = String(s.coins);
    }

    // 6. 大金星实体槽位
    if (s.stars !== this.prevStars || s.maxStars !== this.prevMaxStars) {
      const oldStars = this.prevStars;
      this.prevStars = s.stars;
      this.prevMaxStars = s.maxStars;
      let starsHtml = '';
      for (let i = 0; i < s.maxStars; i++) {
        const filled = i < s.stars;
        const unlocked = oldStars >= 0 && filled && i >= oldStars;
        starsHtml += `<span class="slot-icon ${filled ? 'filled' : 'empty'}${unlocked ? ' slot-unlock' : ''}">${renderStarSlotSvg(filled)}</span>`;
      }
      this.starsEl.innerHTML = starsHtml;
    }

    // 7. 奶家人解救槽位
    if (s.rescued !== this.prevRescued || s.maxRescued !== this.prevMaxRescued) {
      const oldRescued = this.prevRescued;
      this.prevRescued = s.rescued;
      this.prevMaxRescued = s.maxRescued;
      let alliesHtml = '';
      for (let i = 0; i < s.maxRescued; i++) {
        const filled = i < s.rescued;
        const unlocked = oldRescued >= 0 && filled && i >= oldRescued;
        alliesHtml += `<span class="slot-icon ${filled ? 'filled' : 'empty'}${unlocked ? ' slot-unlock' : ''}">${renderAllySlotSvg(filled)}</span>`;
      }
      this.rescuedEl.innerHTML = alliesHtml;
    }

    // 8. 区域切换旅游丝带（短暂弹出后自动隐去）
    if (s.zoneName !== this.prevZone) {
      this.prevZone = s.zoneName;
      this.showZoneBanner(s.zoneName);
    }

    // 9. 轻气泡提示
    if (s.hintText !== this.prevHint) {
      this.prevHint = s.hintText;
      if (s.hintText) {
        this.hintEl.textContent = s.hintText;
        this.hintEl.style.display = 'block';
        this.replayAnim(this.hintEl, 'hint-pop');
      } else {
        this.hintEl.style.display = 'none';
      }
    }

    // 10. Boss 血条与阶段漫画横幅
    if (s.bossActive !== this.prevBossActive) {
      const justActivated = s.bossActive && this.prevBossActive === false;
      this.prevBossActive = s.bossActive;
      this.bossBar.style.display = s.bossActive ? 'flex' : 'none';
      if (s.bossActive) {
        this.prevBossPct = -1;
        this.prevBossPhase = s.bossPhase;
        this.bossPhaseEl.textContent =
          s.bossPhase === 1 ? 'PHASE 1 · 我要验牌' : s.bossPhase === 2 ? 'PHASE 2 · 狂飙狗奶' : 'PHASE 3 · 你已急哭';
        if (justActivated) this.triggerBossBanner(s.bossPhase);
      } else {
        this.bossBanner.style.display = 'none';
      }
    }

    if (s.bossActive) {
      if (s.bossPhase !== this.prevBossPhase) {
        this.prevBossPhase = s.bossPhase;
        this.bossPhaseEl.textContent =
          s.bossPhase === 1 ? 'PHASE 1 · 我要验牌' : s.bossPhase === 2 ? 'PHASE 2 · 狂飙狗奶' : 'PHASE 3 · 你已急哭';
        this.triggerBossBanner(s.bossPhase);
      }
      const pct = Math.max(0, Math.min(100, (s.bossHp / Math.max(1, s.bossMaxHp)) * 100));
      if (Math.abs(pct - this.prevBossPct) > 0.05) {
        this.prevBossPct = pct;
        this.bossFillEl.style.width = `${pct}%`;
        this.bossTrailEl.style.width = `${pct}%`;
      }
    }

    // 11. 像素 / 静音软糖功能钮
    if (s.muted !== this.prevMuted) {
      this.prevMuted = s.muted;
      this.muteBtn.innerHTML = renderSoundIconSvg(s.muted);
      this.muteBtn.classList.toggle('muted', s.muted);
    }
    if (s.pixelFilter !== this.prevPixel) {
      this.prevPixel = s.pixelFilter;
      this.pixBtn.classList.toggle('active', s.pixelFilter);
    }
  }

  private renderResultTicket(s: HudSnapshot): void {
    const win = s.phase === 'victory';
    this.resultTitleEl.textContent = win ? '阳光奶酪湾大胜利！' : '晕头转向再挑战！';
    this.resultTicket.classList.toggle('is-defeat', !win);

    // 5 颗实体星槽错峰弹入点亮
    let starsHtml = '';
    for (let i = 0; i < s.maxStars; i++) {
      const filled = i < s.stars;
      starsHtml += `<span class="ticket-star ${filled ? 'lit' : 'dim'}" style="animation-delay:${90 + i * 85}ms">${renderStarSlotSvg(filled)}</span>`;
    }
    this.resultStarsEl.innerHTML = starsHtml;

    // 3 位奶家人解救展示
    let alliesHtml = '';
    for (let i = 0; i < s.maxRescued; i++) {
      const filled = i < s.rescued;
      alliesHtml += `<span class="ticket-ally ${filled ? 'lit' : 'dim'}" style="animation-delay:${220 + i * 80}ms">${renderAllySlotSvg(filled)}</span>`;
    }
    this.resultAlliesEl.innerHTML = alliesHtml;

    this.resultStatsEl.innerHTML = `
      <div class="stat-chip">
        <span class="chip-ico">${COIN_SVG}</span>
        <span class="chip-label">收集金币</span>
        <b class="chip-val">${s.coins}</b>
      </div>
      <div class="stat-chip">
        <span class="chip-label">通关耗时</span>
        <b class="chip-val">${Math.floor(s.elapsedSec)} 秒</b>
      </div>
    `;

    const grade = win && s.stars >= 5 && s.rescued >= 3 ? 'S' : win ? 'A' : 'B';
    const subRank = grade === 'S' ? '传说奶比' : grade === 'A' ? '闪耀之星' : '再接再厉';
    this.resultStampEl.className = `rank-stamp grade-${grade.toLowerCase()}`;
    this.resultStampEl.innerHTML = `<span class="stamp-grade">${grade}</span><span class="stamp-sub">${subRank}</span>`;
    this.replayAnim(this.resultTicket, 'ticket-enter');
  }
}
