export type SfxKey =
  | 'jump'
  | 'double_jump'
  | 'land'
  | 'spring'
  | 'pound_impact'
  | 'coin'
  | 'star'
  | 'crate_break'
  | 'grass_rustle'
  | 'inhale_loop'
  | 'spit_star'
  | 'transform'
  | 'fire_burst'
  | 'bubble_pop'
  | 'slap_hit'
  | 'parry_duang'
  | 'hurt'
  | 'vending_shoot'
  | 'boss_slam'
  | 'victory_fanfare';

export type VoiceKey =
  | 'naiwa_belly_laugh'
  | 'naiwa_laugh_short'
  | 'gaga_dilaxia'
  | 'kachousen'
  | 'jiahao_intro'
  | 'jiahao_card'
  | 'jiahao_milk'
  | 'jiahao_galaxy'
  | 'jiahao_defeat';

export type BgmKey = 'sunny_bay' | 'boss_jiahao';

const SFX_LIST: SfxKey[] = [
  'jump', 'double_jump', 'land', 'spring', 'pound_impact', 'coin', 'star',
  'crate_break', 'grass_rustle', 'inhale_loop', 'spit_star', 'transform',
  'fire_burst', 'bubble_pop', 'slap_hit', 'parry_duang', 'hurt',
  'vending_shoot', 'boss_slam', 'victory_fanfare',
];

const VOICE_LIST: VoiceKey[] = [
  'naiwa_belly_laugh', 'naiwa_laugh_short', 'gaga_dilaxia', 'kachousen',
  'jiahao_intro', 'jiahao_card', 'jiahao_milk', 'jiahao_galaxy', 'jiahao_defeat',
];

/**
 * Pure Native Web Audio API Engine (NO Tone.js / NO oscillators):
 * - Crossfading BGM tracks (CC0 real band loops)
 * - CC0 sampled SFX playback with coin pitch-ladder & ±6% combat micro-pitch
 * - Pre-impact BGM ducking (-6dB) for punchy Nintendo/action feel
 */
export class NintendoAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loadingPromise: Promise<void> | null = null;

  private activeBgmKey: BgmKey | null = null;
  private activeBgmNode: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private inhaleNode: AudioBufferSourceNode | null = null;
  private coinStreak = 0;
  private coinStreakTimer = 0;
  public muted = false;

  public unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.bgmBus = this.ctx.createGain();
      this.bgmBus.gain.value = 0.42;
      this.bgmBus.connect(this.masterGain);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.85;
      this.sfxBus.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.loadingPromise) {
      this.loadingPromise = this.preloadAll();
    }
  }

  private async preloadAll(): Promise<void> {
    const entries: Array<[string, string]> = [
      ['bgm:sunny_bay', './audio/bgm/sunny_bay.mp3'],
      ['bgm:boss_jiahao', './audio/bgm/boss_jiahao.mp3'],
      ...SFX_LIST.map((k): [string, string] => [`sfx:${k}`, `./audio/sfx/${k}.mp3`]),
      ...VOICE_LIST.map((k): [string, string] => [`voice:${k}`, `./audio/voice/${k}.mp3`]),
    ];

    await Promise.all(
      entries.map(async ([id, url]) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok || !this.ctx) return;
          const arr = await resp.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(id, buf);
        } catch {
          // Non-fatal in headless tests; logs stay clean
        }
      }),
    );
    if (this.activeBgmKey && !this.activeBgmNode) {
      this.startBgmLoop(this.activeBgmKey);
    }
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.04);
    }
  }

  public playBgm(key: BgmKey): void {
    if (this.activeBgmKey === key && this.activeBgmNode) return;
    this.activeBgmKey = key;
    if (!this.ctx || !this.bgmBus) return;
    this.startBgmLoop(key);
  }

  private startBgmLoop(key: BgmKey): void {
    if (!this.ctx || !this.bgmBus) return;
    const buf = this.buffers.get(`bgm:${key}`);
    if (!buf) return;
    const now = this.ctx.currentTime;
    if (this.activeBgmNode) {
      const prev = this.activeBgmNode;
      prev.gain.gain.setTargetAtTime(0.0001, now, 0.25);
      setTimeout(() => {
        try { prev.src.stop(); } catch {}
      }, 900);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(1.0, now + 0.45);
    src.connect(gain);
    gain.connect(this.bgmBus);
    src.start(now);
    this.activeBgmNode = { src, gain };
  }

  public duckBgm(durationMs = 200): void {
    if (!this.ctx || !this.bgmBus) return;
    const now = this.ctx.currentTime;
    this.bgmBus.gain.cancelScheduledValues(now);
    this.bgmBus.gain.setTargetAtTime(0.18, now, 0.015);
    this.bgmBus.gain.setTargetAtTime(0.42, now + durationMs / 1000, 0.14);
  }

  public playSfx(key: SfxKey, rate = 1.0, vol = 1.0, duck = false): void {
    if (!this.ctx || !this.sfxBus || this.muted) return;
    const buf = this.buffers.get(`sfx:${key}`);
    if (!buf) return;
    if (duck) this.duckBgm(190);
    const jitterKeys: SfxKey[] = ['jump', 'double_jump', 'land', 'crate_break', 'grass_rustle', 'slap_hit', 'vending_shoot'];
    const microPitch = jitterKeys.includes(key) && Math.abs(rate - 1.0) < 0.02 ? 0.93 + Math.random() * 0.14 : 1.0;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate * microPitch;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxBus);
    src.start();
  }

  public playCoin(): void {
    const scale = [1.0, 1.059, 1.122, 1.189, 1.26, 1.335, 1.498, 1.587];
    const rate = scale[Math.min(this.coinStreak, scale.length - 1)];
    this.coinStreak = Math.min(scale.length - 1, this.coinStreak + 1);
    this.coinStreakTimer = 1.35;
    this.playSfx('coin', rate, 0.85, false);
  }

  public playVoice(key: VoiceKey, vol = 1.0): void {
    if (!this.ctx || !this.sfxBus || this.muted) return;
    const buf = this.buffers.get(`voice:${key}`);
    if (!buf) return;
    this.duckBgm(520);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.sfxBus);
    src.start();
  }

  public setInhaleLoop(active: boolean): void {
    if (!this.ctx || !this.sfxBus) return;
    if (active && !this.inhaleNode && !this.muted) {
      const buf = this.buffers.get('sfx:inhale_loop');
      if (!buf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.value = 0.55;
      src.connect(g);
      g.connect(this.sfxBus);
      src.start();
      this.inhaleNode = src;
    } else if (!active && this.inhaleNode) {
      try { this.inhaleNode.stop(); } catch {}
      this.inhaleNode = null;
    }
  }

  public step(dt: number): void {
    if (this.coinStreakTimer > 0) {
      this.coinStreakTimer -= dt;
      if (this.coinStreakTimer <= 0) this.coinStreak = 0;
    }
  }
}
