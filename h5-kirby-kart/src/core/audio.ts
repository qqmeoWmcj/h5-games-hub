/**
 * 清脆街机 Web Audio 合成引擎（零外部音频文件依赖、零加载延迟）
 * 涵盖：柔和星翼引擎声、三档漂移火花递增音、涡轮冲刺、加速带彩虹音阶、跳台特技、吃星铃音、3-2-1-GO、冲线欢呼
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private driftNoise: AudioBufferSourceNode | null = null;
  private driftGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;

  unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.42;
    this.master.connect(this.ctx.destination);

    // 柔和温暖的星翼卡丁车双振荡引擎音
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;
    const engineFilter = this.ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 520;

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'triangle';
    this.engineOsc.frequency.value = 88;

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'sine';
    this.engineSubOsc.frequency.value = 176;

    this.engineOsc.connect(engineFilter);
    this.engineSubOsc.connect(engineFilter);
    engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.master);
    this.engineOsc.start();
    this.engineSubOsc.start();

    // 漂移轮胎沙沙摩擦白噪（经带通滤波，柔和不刺耳）
    const bufLen = this.ctx.sampleRate * 1.5;
    const noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.55;
    }
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 1.8;

    this.driftGain = this.ctx.createGain();
    this.driftGain.gain.value = 0.0;

    this.driftNoise = this.ctx.createBufferSource();
    this.driftNoise.buffer = noiseBuf;
    this.driftNoise.loop = true;
    this.driftNoise.connect(bp);
    bp.connect(this.driftGain);
    this.driftGain.connect(this.master);
    this.driftNoise.start();

    this.unlocked = true;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.03);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  updateEngine(speedRatio: number, isDrifting: boolean, driftTier: number, boostActive: boolean, airborne: boolean): void {
    if (!this.ctx || !this.engineOsc || !this.engineSubOsc || !this.engineGain || !this.driftGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1.5, speedRatio));
    const baseFreq = 72 + clamped * 138 + (boostActive ? 36 : 0) + (airborne ? 18 : 0);
    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this.engineSubOsc.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.05);
    const vol = this.muted ? 0 : 0.045 + Math.min(1, clamped) * 0.085;
    this.engineGain.gain.setTargetAtTime(vol, now, 0.06);

    const driftVol = !this.muted && isDrifting && !airborne ? 0.055 + driftTier * 0.028 : 0;
    this.driftGain.gain.setTargetAtTime(driftVol, now, 0.04);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playHop(): void {
    this.playTone(260, 480, 0.11, 'sine', 0.16);
  }

  playDriftTier(tier: 1 | 2 | 3): void {
    const notes = [523.25, 659.25, 880.0];
    const base = notes[tier - 1];
    this.playTone(base, base * 1.15, 0.14, 'triangle', 0.2);
    this.playTone(base * 1.5, base * 1.6, 0.12, 'sine', 0.12, 0.04);
  }

  playBoost(strength = 1): void {
    const top = 740 + strength * 180;
    this.playTone(220, top, 0.26, 'sawtooth', 0.14);
    this.playTone(440, top * 1.25, 0.22, 'triangle', 0.18, 0.03);
  }

  playBoostPad(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.playTone(f, f * 1.06, 0.14, 'triangle', 0.15, idx * 0.035);
    });
  }

  playStarPickup(): void {
    this.playTone(880, 1174.66, 0.11, 'sine', 0.22, 0);
    this.playTone(1318.5, 1760, 0.16, 'triangle', 0.18, 0.06);
  }

  playAirTrick(): void {
    const notes = [587.33, 783.99, 1174.66];
    notes.forEach((f, i) => {
      this.playTone(f, f * 1.12, 0.13, 'sine', 0.18, i * 0.05);
    });
  }

  playCountdown(go: boolean): void {
    if (go) {
      this.playTone(783.99, 1046.5, 0.34, 'triangle', 0.26);
      this.playTone(1046.5, 1567.98, 0.32, 'sine', 0.18, 0.04);
    } else {
      this.playTone(440, 440, 0.16, 'triangle', 0.22);
    }
  }

  playLap(finalLap: boolean): void {
    const seq = finalLap ? [659.25, 783.99, 987.77, 1318.51] : [523.25, 659.25, 783.99];
    seq.forEach((f, i) => this.playTone(f, f, 0.15, 'triangle', 0.2, i * 0.075));
  }

  playFinish(won: boolean): void {
    const seq = won
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [440, 523.25, 659.25, 587.33];
    seq.forEach((f, i) => this.playTone(f, f * 1.02, 0.22, 'triangle', 0.22, i * 0.095));
  }

  playSplashRescue(): void {
    this.playTone(420, 180, 0.22, 'sine', 0.18);
    this.playTone(320, 740, 0.26, 'triangle', 0.16, 0.24);
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.unlocked = false;
  }
}
