/**
 * Áudio Híbrido Procedural (Web Audio API):
 * - Pad atmosférico adaptativo do Ato 1
 * - Foley de passos (concreto vs poça d'água), pulo, dash
 * - Efeito de câmera lenta (lowpass sweep) ao mirar a Descarga Elétrica
 * - Trovão elétrico, Pulso harmônico do Guardião e coleta
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicTimer: number | null = null;
  public muted = false;

  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.48;
      this.masterGain.connect(this.ctx.destination);

      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 1400;
      this.musicFilter.connect(this.masterGain);

      this.startAmbientLoop();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.48, this.ctx.currentTime, 0.08);
    }
    return this.muted;
  }

  /** Abafa suavemente o áudio durante a mira em câmera lenta (Bullet-Time) */
  setSlowMoEffect(active: boolean): void {
    if (!this.musicFilter || !this.ctx) return;
    this.musicFilter.frequency.setTargetAtTime(active ? 320 : 1400, this.ctx.currentTime, 0.08);
  }

  playStep(inWater: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = inWater ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(inWater ? 340 + Math.random() * 120 : 115 + Math.random() * 25, t);
    osc.frequency.exponentialRampToValueAtTime(inWater ? 140 : 48, t + 0.07);
    g.gain.setValueAtTime(inWater ? 0.09 : 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  playJump(wall = false): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(wall ? 260 : 190, t);
    osc.frequency.exponentialRampToValueAtTime(wall ? 520 : 390, t + 0.13);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playDash(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.16;
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(220, t + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(t);
  }

  playPulse(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const freqs = [220, 329.63, 440, 659.25];
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.7);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.78);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.8);
    }
  }

  playLightning(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;

    // Estalo elétrico agudo + trovão grave
    const bufferSize = this.ctx.sampleRate * 0.34;
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.5);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1850, t);
    filter.frequency.exponentialRampToValueAtTime(140, t + 0.32);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.36, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.masterGain);
    noise.start(t);

    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(150, t);
    sub.frequency.exponentialRampToValueAtTime(38, t + 0.25);
    sg.gain.setValueAtTime(0.22, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(t);
    sub.stop(t + 0.3);
  }

  playChime(warm = true): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = warm ? [440, 554.37, 659.25] : [329.63, 293.66];
    notes.forEach((n, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n, t + idx * 0.08);
      g.gain.setValueAtTime(0.08, t + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, t + idx * 0.08 + 0.55);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t + idx * 0.08);
      osc.stop(t + idx * 0.08 + 0.6);
    });
  }

  private startAmbientLoop(): void {
    const scale = [220, 246.94, 261.63, 329.63, 392.0]; // A3 minor pentatonic melancólica
    let step = 0;
    const triggerNote = () => {
      if (!this.ctx || !this.musicFilter || this.muted || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const freq = scale[(step * 2 + (step % 3)) % scale.length] * (step % 4 === 0 ? 0.5 : 1);
      step++;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 1.1);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 3.8);
      osc.connect(g);
      g.connect(this.musicFilter);
      osc.start(t);
      osc.stop(t + 4.0);
    };
    triggerNote();
    this.musicTimer = window.setInterval(triggerNote, 3200);
  }

  destroy(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

