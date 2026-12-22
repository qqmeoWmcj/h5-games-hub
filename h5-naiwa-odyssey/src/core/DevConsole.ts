import type { CopyAbility, HeroId, MemeHat } from '../types';

export interface DevConsoleActions {
  teleportZone: (index: number) => void;
  setAbility: (ab: CopyAbility) => void;
  setMemeHat: (hat: MemeHat) => void;
  switchHero: (hero: HeroId) => void;
  toggleInvincible: () => boolean;
  toggleSlowMo: () => boolean;
  togglePixelPass: () => boolean;
  startBossPhase: (phase: 1 | 2 | 3) => void;
  triggerBossDefeat: () => void;
}

/**
 * Hidden In-Game Dev Console (activated via Backquote ` key or ?debug=1).
 * Keeps screen 100% pure during normal play while making testing/tuning effortless.
 */
export class DevConsole {
  private root: HTMLDivElement;
  private diagEl: HTMLDivElement;
  private visible = false;

  constructor(actions: DevConsoleActions) {
    const params = new URLSearchParams(window.location.search);
    this.visible = params.get('debug') === '1';

    this.root = document.createElement('div');
    this.root.className = 'dev-console';
    this.root.style.display = this.visible ? 'flex' : 'none';
    this.root.innerHTML = `
      <div class="dev-title">🛠 星之奶比开发者控制台 (~ 切换)</div>
      <div class="dev-row">
        <span>传送:</span>
        <button data-act="z0">1沙滩</button>
        <button data-act="z1">2水池</button>
        <button data-act="z2">3贩卖机</button>
        <button data-act="z3">4高台</button>
        <button data-act="z4">5剧场</button>
      </div>
      <div class="dev-row">
        <span>能力:</span>
        <button data-act="ab_none">无</button>
        <button data-act="ab_fire">🔥火</button>
        <button data-act="ab_bubble">🫧泡</button>
        <button data-act="ab_star">⚡掌</button>
        <button data-act="ab_vending">🥤贩卖机</button>
      </div>
      <div class="dev-row">
        <span>梗/角色:</span>
        <button data-act="hat_lychee">荔枝套</button>
        <button data-act="hat_gentleman">高礼帽</button>
        <button data-act="hero_naiwa">奶蛙</button>
        <button data-act="hero_naitun">奶豚</button>
        <button data-act="hero_naigou">奶狗</button>
        <button data-act="hero_naiji">奶鸡</button>
      </div>
      <div class="dev-row">
        <span>Boss/画面:</span>
        <button data-act="bp1">P1验牌</button>
        <button data-act="bp2">P2狗奶</button>
        <button data-act="bp3">P3银河</button>
        <button data-act="bdefeat">炸爆炸头</button>
        <button data-act="pix">像素滤镜</button>
        <button data-act="slow">0.25x慢放</button>
        <button data-act="god">无敌</button>
      </div>
      <div class="dev-row" id="dev-diag" style="opacity:0.8;font-family:monospace">DC: -- | Tri: --</div>
    `;
    document.body.appendChild(this.root);
    this.diagEl = this.root.querySelector('#dev-diag')!;

    this.root.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button');
      if (!btn) return;
      const act = btn.dataset.act || '';
      if (act.startsWith('z')) actions.teleportZone(Number(act.slice(1)));
      else if (act.startsWith('ab_')) actions.setAbility(act.slice(3) as CopyAbility);
      else if (act === 'hat_lychee') actions.setMemeHat('lychee');
      else if (act === 'hat_gentleman') actions.setMemeHat('gentleman');
      else if (act.startsWith('hero_')) actions.switchHero(act.slice(5) as HeroId);
      else if (act === 'bp1') actions.startBossPhase(1);
      else if (act === 'bp2') actions.startBossPhase(2);
      else if (act === 'bp3') actions.startBossPhase(3);
      else if (act === 'bdefeat') actions.triggerBossDefeat();
      else if (act === 'pix') btn.classList.toggle('on', actions.togglePixelPass());
      else if (act === 'slow') btn.classList.toggle('on', actions.toggleSlowMo());
      else if (act === 'god') btn.classList.toggle('on', actions.toggleInvincible());
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Backquote') {
        this.visible = !this.visible;
        this.root.style.display = this.visible ? 'flex' : 'none';
      }
    });
  }

  public updateDiag(text: string): void {
    if (this.visible) this.diagEl.textContent = text;
  }
}
