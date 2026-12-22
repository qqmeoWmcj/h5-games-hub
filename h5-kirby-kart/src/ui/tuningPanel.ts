import { DEFAULT_TUNING, type GameTuning } from '../config/tuning';

interface SliderDef {
  key: Exclude<keyof GameTuning, 'autoAccelerate' | 'touchControls'>;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  section: '手感操控' | '追尾镜头' | '光影氛围';
}

const SLIDERS: SliderDef[] = [
  { key: 'maxSpeed', label: '最高车速', min: 34, max: 66, step: 1, format: (v) => `${Math.round(v * 3.1)} km/h`, section: '手感操控' },
  { key: 'turnSensitivity', label: '转向灵敏度', min: 0.65, max: 1.55, step: 0.05, format: (v) => `${v.toFixed(2)}×`, section: '手感操控' },
  { key: 'driftSlide', label: '漂移滑度', min: 0.65, max: 1.45, step: 0.05, format: (v) => `${v.toFixed(2)}×`, section: '手感操控' },

  { key: 'cameraHeight', label: '镜头高度', min: 2.8, max: 7.2, step: 0.15, format: (v) => `${v.toFixed(1)} m`, section: '追尾镜头' },
  { key: 'cameraDistance', label: '镜头距离', min: 6.5, max: 13.5, step: 0.2, format: (v) => `${v.toFixed(1)} m`, section: '追尾镜头' },

  { key: 'bloomStrength', label: '泛光强度', min: 0, max: 0.75, step: 0.02, format: (v) => v.toFixed(2), section: '光影氛围' },
  { key: 'fogDensity', label: '远景雾气', min: 0, max: 0.0035, step: 0.0001, format: (v) => `${(v * 1000).toFixed(2)}`, section: '光影氛围' },
  { key: 'sunIntensity', label: '阳光亮度', min: 1.4, max: 3.4, step: 0.05, format: (v) => v.toFixed(2), section: '光影氛围' },
];

/**
 * 右上角默认折叠、一键展开的「手感与光影调参面板」
 * 支持边开边实时微调车速、转向、漂移滑度、镜头高度/距离、泛光与雾气，并可一键恢复默认
 */
export class TuningPanel {
  private toggleBtn: HTMLButtonElement;
  private panel: HTMLDivElement;
  private sliderInputs = new Map<string, { input: HTMLInputElement; valEl: HTMLSpanElement; def: SliderDef }>();
  private autoGasCheck: HTMLInputElement;
  private touchCheck: HTMLInputElement;

  constructor(
    dock: HTMLElement,
    tuning: GameTuning,
    onChange: (next: GameTuning) => void,
  ) {
    const topBtns = dock.querySelector('.tuning-top-btns')!;

    this.toggleBtn = document.createElement('button');
    this.toggleBtn.className = 'pill-btn btn-tuning-toggle';
    this.toggleBtn.textContent = '⚙ 调参';
    topBtns.prepend(this.toggleBtn);

    this.panel = document.createElement('div');
    this.panel.className = 'tuning-panel';
    this.panel.innerHTML = `
      <div class="tuning-head">
        <span class="tuning-title">手感与光影调参</span>
        <button class="tuning-reset" type="button">恢复默认</button>
      </div>
      <div class="tuning-body"></div>
    `;
    dock.appendChild(this.panel);

    const body = this.panel.querySelector('.tuning-body')!;
    let currentSection = '';
    for (const def of SLIDERS) {
      if (def.section !== currentSection) {
        currentSection = def.section;
        const sec = document.createElement('div');
        sec.className = 'tuning-section';
        sec.textContent = currentSection;
        body.appendChild(sec);
      }

      const row = document.createElement('div');
      row.className = 'tuning-row';
      row.innerHTML = `
        <div class="tuning-row-top">
          <span>${def.label}</span>
          <span class="tuning-val">${def.format(tuning[def.key])}</span>
        </div>
        <input type="range" min="${def.min}" max="${def.max}" step="${def.step}" value="${tuning[def.key]}" />
      `;
      const input = row.querySelector('input')!;
      const valEl = row.querySelector<HTMLSpanElement>('.tuning-val')!;
      input.addEventListener('input', () => {
        const num = parseFloat(input.value);
        tuning[def.key] = num;
        valEl.textContent = def.format(num);
        onChange(tuning);
      });
      body.appendChild(row);
      this.sliderInputs.set(def.key, { input, valEl, def });
    }

    // 便捷开关区：自动油门 + 屏幕虚拟按键
    const toggleSec = document.createElement('div');
    toggleSec.className = 'tuning-section';
    toggleSec.textContent = '轻松辅助';
    body.appendChild(toggleSec);

    const autoRow = document.createElement('label');
    autoRow.className = 'tuning-toggle-row';
    autoRow.innerHTML = `<span>单手自动油门</span><input type="checkbox" ${tuning.autoAccelerate ? 'checked' : ''} />`;
    this.autoGasCheck = autoRow.querySelector('input')!;
    this.autoGasCheck.addEventListener('change', () => {
      tuning.autoAccelerate = this.autoGasCheck.checked;
      onChange(tuning);
    });
    body.appendChild(autoRow);

    const touchRow = document.createElement('label');
    touchRow.className = 'tuning-toggle-row';
    touchRow.innerHTML = `<span>显示触屏/鼠标按键</span><input type="checkbox" ${tuning.touchControls ? 'checked' : ''} />`;
    this.touchCheck = touchRow.querySelector('input')!;
    this.touchCheck.addEventListener('change', () => {
      tuning.touchControls = this.touchCheck.checked;
      onChange(tuning);
    });
    body.appendChild(touchRow);

    this.toggleBtn.addEventListener('click', () => {
      const open = this.panel.classList.toggle('open');
      this.toggleBtn.classList.toggle('active', open);
    });

    this.panel.querySelector('.tuning-reset')!.addEventListener('click', () => {
      Object.assign(tuning, DEFAULT_TUNING);
      this.syncFromTuning(tuning);
      onChange(tuning);
    });
  }

  setOpen(open: boolean): void {
    this.panel.classList.toggle('open', open);
    this.toggleBtn.classList.toggle('active', open);
  }

  private syncFromTuning(tuning: GameTuning): void {
    for (const [key, item] of this.sliderInputs) {
      const val = tuning[key as SliderDef['key']];
      item.input.value = String(val);
      item.valEl.textContent = item.def.format(val);
    }
    this.autoGasCheck.checked = tuning.autoAccelerate;
    this.touchCheck.checked = tuning.touchControls;
  }
}
