/* Полностью синтезированное звуковое сопровождение «Ночной аптеки».
   Никаких внешних файлов — WebAudio создаёт сирену, стук ставней, вой,
   телефонный звонок, треск трубки, гул холодильника и эмбиент. */

import { RetrowaveMusic, type MusicMood } from './music';

export { TRACKS } from './music';
type Stopper = () => void;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** Шина эффектов: её можно приглушить на паузе, не затрагивая радиомузыку. */
  private effects: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private loops = new Map<string, Stopper>();
  private timers: number[] = [];
  private music = new RetrowaveMusic();
  muted = false;
  musicEnabled = true;

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;
      this.master.connect(this.ctx.destination);
      this.effects = this.ctx.createGain();
      this.effects.gain.value = this.paused ? 0 : 1;
      this.effects.connect(this.master);
      const len = this.ctx.sampleRate * 2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        d[i] = white * 0.5 + last * 3.2;
      }
      this.music.attach(this.ctx, this.master, this.noiseBuf);
      this.music.setEnabled(this.musicEnabled);
      if (this.paused && !this.keepMusicDuringPause) void this.ctx.suspend();
    }
    // В обычной паузе контекст остаётся остановленным; при чтении можно продолжать радио.
    if (this.ctx.state === 'suspended' && (!this.paused || this.keepMusicDuringPause)) void this.ctx.resume();
    return this.ctx;
  }

  private paused = false;
  private keepMusicDuringPause = false;
  /* В режиме чтения глушим эффекты, сохраняя радиомузыку. Обычная пауза глушит весь контекст. */
  setPaused(p: boolean, keepMusic = false) {
    this.paused = p;
    this.keepMusicDuringPause = keepMusic;
    if (!this.ctx || !this.effects) return;
    if (p && !keepMusic) {
      void this.ctx.suspend();
      return;
    }
    const now = this.ctx.currentTime;
    this.effects.gain.cancelScheduledValues(now);
    this.effects.gain.setTargetAtTime(p ? 0 : 1, now, 0.035);
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMusicEnabled(on: boolean) {
    this.musicEnabled = on;
    this.music.setEnabled(on);
    if (on) {
      this.ensure();
      this.music.start();
    }
  }

  startMusic() {
    this.ensure();
    if (this.musicEnabled) this.music.start();
  }

  stopMusic() {
    this.music.stop();
  }

  setMusicMood(mood: MusicMood) {
    this.music.setMood(mood);
  }

  setMusicTrack(index: number) {
    this.music.setTrack(index);
  }

  setAutoNextMusic(on: boolean) {
    this.music.setAutoNext(on);
  }

  setMusicTrackListener(fn: ((idx: number) => void) | null) {
    this.music.onTrackChange = fn;
  }

  radioSwitch() {
    this.burst({ type: 'bandpass', freq: 2400, q: 1.2, dur: 0.09, gain: 0.12 });
    this.tone({ type: 'square', f0: 620, f1: 380, dur: 0.08, gain: 0.03 });
    this.tone({ type: 'square', f0: 540, dur: 0.025, gain: 0.025, at: 0.13 });
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.05);
    }
  }

  private out(): GainNode { this.ensure(); return this.effects!; }
  private now() { return this.ensure().currentTime; }

  private noiseSrc(): AudioBufferSourceNode {
    this.ensure();
    const s = this.ctx!.createBufferSource();
    s.buffer = this.noiseBuf!;
    s.loop = true;
    return s;
  }

  /* ---------- одноразовые эффекты ---------- */

  private burst(opts: { type: BiquadFilterType; freq: number; q?: number; dur: number; gain: number; at?: number }) {
    const t = this.now() + (opts.at ?? 0);
    const src = this.noiseSrc();
    const f = this.ctx!.createBiquadFilter();
    f.type = opts.type; f.frequency.value = opts.freq; f.Q.value = opts.q ?? 1;
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(opts.gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
    src.connect(f).connect(g).connect(this.out());
    src.start(t); src.stop(t + opts.dur + 0.1);
  }

  private tone(opts: { type: OscillatorType; f0: number; f1?: number; dur: number; gain: number; at?: number; lp?: number }) {
    const t = this.now() + (opts.at ?? 0);
    const o = this.ctx!.createOscillator();
    o.type = opts.type;
    o.frequency.setValueAtTime(opts.f0, t);
    if (opts.f1) o.frequency.exponentialRampToValueAtTime(Math.max(1, opts.f1), t + opts.dur);
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(opts.gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
    let node: AudioNode = o;
    if (opts.lp) {
      const f = this.ctx!.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = opts.lp;
      o.connect(f); node = f;
    }
    node.connect(g).connect(this.out());
    o.start(t); o.stop(t + opts.dur + 0.1);
  }

  click() { this.tone({ type: 'square', f0: 840, dur: 0.05, gain: 0.035 }); }
  paper() { this.burst({ type: 'bandpass', freq: 1900, q: 0.8, dur: 0.2, gain: 0.09 }); }
  bookFlip() {
    this.tone({ type: 'sine', f0: 110, f1: 52, dur: 0.14, gain: 0.16 });
    this.burst({ type: 'bandpass', freq: 1550, q: 0.9, dur: 0.24, gain: 0.11, at: 0.03 });
  }
  newspaperRustle() {
    this.burst({ type: 'bandpass', freq: 2400, q: 0.65, dur: 0.22, gain: 0.1 });
    this.burst({ type: 'highpass', freq: 3100, q: 0.8, dur: 0.18, gain: 0.07, at: 0.09 });
  }
  redPen() {
    // Быстрый двойной росчерк красного маркера по бумаге
    this.burst({ type: 'bandpass', freq: 2900, q: 1.6, dur: 0.22, gain: 0.12 });
    this.burst({ type: 'bandpass', freq: 3300, q: 1.8, dur: 0.18, gain: 0.1, at: 0.18 });
    this.tone({ type: 'sawtooth', f0: 220, f1: 145, dur: 0.45, gain: 0.055, lp: 650 });
  }
  bell() {
    this.tone({ type: 'sine', f0: 1318, dur: 0.7, gain: 0.1 });
    this.tone({ type: 'sine', f0: 1760, dur: 0.55, gain: 0.07, at: 0.05 });
    this.burst({ type: 'highpass', freq: 4000, dur: 0.06, gain: 0.05 });
  }
  chimeGood() {
    [523, 659, 784].forEach((f, i) => this.tone({ type: 'sine', f0: f, dur: 0.5, gain: 0.07, at: i * 0.09 }));
  }
  chimeBad() {
    this.tone({ type: 'sawtooth', f0: 196, dur: 0.7, gain: 0.05, lp: 700 });
    this.tone({ type: 'sawtooth', f0: 233, dur: 0.7, gain: 0.05, at: 0.05, lp: 700 });
  }
  fridge() {
    this.tone({ type: 'sine', f0: 95, f1: 55, dur: 0.22, gain: 0.28 });
    this.burst({ type: 'highpass', freq: 3200, dur: 0.5, gain: 0.035, at: 0.05 });
  }
  shutterClose() {
    this.burst({ type: 'lowpass', freq: 320, dur: 0.3, gain: 0.5 });
    this.tone({ type: 'square', f0: 240, f1: 70, dur: 0.35, gain: 0.12, at: 0.02, lp: 900 });
    this.burst({ type: 'lowpass', freq: 200, dur: 0.22, gain: 0.4, at: 0.16 });
  }
  shutterOpen() {
    this.burst({ type: 'lowpass', freq: 420, dur: 0.35, gain: 0.3 });
    this.tone({ type: 'square', f0: 90, f1: 210, dur: 0.3, gain: 0.08, lp: 800 });
  }
  knock(at = 0) {
    this.burst({ type: 'lowpass', freq: 210, dur: 0.13, gain: 0.55, at });
    this.tone({ type: 'sine', f0: 68, f1: 40, dur: 0.16, gain: 0.5, at });
  }
  howl(at = 0) {
    const t = this.now() + at;
    for (const det of [0, 8]) {
      const o = this.ctx!.createOscillator();
      o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(150, t);
      o.frequency.linearRampToValueAtTime(330, t + 1.2);
      o.frequency.linearRampToValueAtTime(120, t + 3.2);
      const vib = this.ctx!.createOscillator(); vib.frequency.value = 5.2;
      const vg = this.ctx!.createGain(); vg.gain.value = 11;
      vib.connect(vg).connect(o.frequency);
      const f = this.ctx!.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 640;
      const g = this.ctx!.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.075, t + 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.3);
      o.connect(f).connect(g).connect(this.out());
      o.start(t); o.stop(t + 3.5); vib.start(t); vib.stop(t + 3.5);
    }
  }
  staticBurst(dur = 5) {
    const t = this.now();
    const src = this.noiseSrc();
    const f = this.ctx!.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 950;
    const g = this.ctx!.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.08);
    g.gain.setValueAtTime(0.06, t + dur - 0.4);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.out());
    src.start(t); src.stop(t + dur + 0.1);
    for (let i = 0; i < 26; i++) {
      this.burst({ type: 'bandpass', freq: 2400 + Math.random() * 2200, q: 2, dur: 0.03, gain: 0.09, at: Math.random() * dur });
    }
    this.howl(dur * 0.45);
    this.tone({ type: 'sine', f0: 425, dur: 0.9, gain: 0.04, at: dur }); // гудки отбоя
    this.tone({ type: 'sine', f0: 425, dur: 0.9, gain: 0.04, at: dur + 1.2 });
  }
  stingBad() {
    [110, 116.5, 220, 55].forEach((f, i) =>
      this.tone({ type: 'sawtooth', f0: f, dur: 3.2, gain: 0.055, at: i * 0.06, lp: 500 }));
    this.burst({ type: 'lowpass', freq: 150, dur: 2.5, gain: 0.2 });
  }
  stingGood() {
    [261.6, 329.6, 392, 493.9, 587.3].forEach((f, i) =>
      this.tone({ type: 'sine', f0: f, dur: 3.4, gain: 0.05, at: i * 0.14 }));
  }
  stingHero() {
    // Тёплый мажорный взлёт: сначала солнце, потом победный аккорд с духовыми
    [261.6, 329.6, 392, 523.3].forEach((f, i) =>
      this.tone({ type: 'triangle', f0: f, dur: 4.5, gain: 0.06, at: i * 0.16 }));
    [392, 493.9, 587.3, 784].forEach((f, i) =>
      this.tone({ type: 'sawtooth', f0: f, dur: 3.2, gain: 0.026, at: 0.8 + i * 0.08, lp: 1500 }));
  }

  /* картошка: хруст зубов, шуршание фольги, злобный рык разоблачения */
  potatoCrunch() {
    for (const at of [0.2, 0.55, 0.88]) {
      this.burst({ type: 'bandpass', freq: 1400, q: 1.8, dur: 0.09, gain: 0.22, at });
      this.burst({ type: 'highpass', freq: 3400, q: 1, dur: 0.06, gain: 0.1, at: at + 0.03 });
    }
    this.burst({ type: 'bandpass', freq: 3100, q: 0.8, dur: 0.7, gain: 0.09, at: 0.02 });
    // глухой рык разочарования
    this.tone({ type: 'sawtooth', f0: 95, f1: 48, dur: 1.8, gain: 0.11, at: 1.5, lp: 300 });
    this.tone({ type: 'sawtooth', f0: 71, f1: 42, dur: 1.9, gain: 0.09, at: 1.52, lp: 240 });
    this.howl(2.2);
  }

  revengeShriek() {
    this.howl(0);
    this.tone({ type: 'sawtooth', f0: 520, f1: 240, dur: 2.2, gain: 0.075, lp: 1200 });
    this.tone({ type: 'sawtooth', f0: 540, f1: 255, dur: 2.3, gain: 0.06, lp: 1200 });
    for (let i = 0; i < 4; i++) this.knock(0.4 + i * 0.32);
  }

  /* ---------- петли ---------- */

  startAmbience() {
    if (this.loops.has('amb')) return;
    this.ensure();
    const t = this.now();
    const src = this.noiseSrc();
    const f = this.ctx!.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 110;
    const g = this.ctx!.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 2);
    src.connect(f).connect(g).connect(this.out()); src.start();
    const hum = this.ctx!.createOscillator(); hum.type = 'triangle'; hum.frequency.value = 50;
    const hg = this.ctx!.createGain(); hg.gain.setValueAtTime(0, t); hg.gain.linearRampToValueAtTime(0.02, t + 2);
    hum.connect(hg).connect(this.out()); hum.start();
    this.loops.set('amb', () => { try { src.stop(); hum.stop(); } catch { /* noop */ } });
  }

  startSiren(muffled: boolean) {
    this.ensure();
    const existing = this.loops.get('siren');
    if (existing) { this.setSirenMuffled(muffled); return; }
    const t = this.now();
    const g = this.ctx!.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.2);
    const f = this.ctx!.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = muffled ? 480 : 1500;
    const vol = this.ctx!.createGain(); vol.gain.value = muffled ? 0.035 : 0.06;
    const oscs: OscillatorNode[] = [];
    for (const det of [0, 6]) {
      const o = this.ctx!.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 520; o.detune.value = det;
      const lfo = this.ctx!.createOscillator(); lfo.frequency.value = 0.32;
      const lg = this.ctx!.createGain(); lg.gain.value = 170;
      lfo.connect(lg).connect(o.frequency);
      o.connect(f); o.start(); lfo.start();
      oscs.push(o, lfo);
    }
    f.connect(vol).connect(g).connect(this.out());
    this.loops.set('siren', () => { oscs.forEach(o => { try { o.stop(); } catch { /* noop */ } }); });
    this.loops.set('siren-ctl', () => { /* маркер */ });
    (this as unknown as { sirenNodes: { f: BiquadFilterNode; vol: GainNode } }).sirenNodes = { f, vol };
  }
  setSirenMuffled(muffled: boolean) {
    const n = (this as unknown as { sirenNodes?: { f: BiquadFilterNode; vol: GainNode } }).sirenNodes;
    if (!n || !this.ctx) return;
    n.f.frequency.setTargetAtTime(muffled ? 480 : 1500, this.ctx.currentTime, 0.2);
    n.vol.gain.setTargetAtTime(muffled ? 0.035 : 0.06, this.ctx.currentTime, 0.2);
  }
  stopSiren() { this.loops.get('siren')?.(); this.loops.delete('siren'); this.loops.delete('siren-ctl'); }

  startSiege(intense = false) {
    if (this.loops.has('siege')) return;
    this.ensure();
    const knockPattern = () => {
      const n = intense ? (Math.random() < 0.5 ? 4 : 5) : (Math.random() < 0.4 ? 2 : 3);
      for (let i = 0; i < n; i++) this.knock(i * (intense ? 0.18 : 0.24));
    };
    knockPattern();
    const kInt = window.setInterval(knockPattern, intense ? 1950 : 3600);
    const hInt = window.setInterval(() => this.howl(), intense ? 4500 : 8600);
    const hTo = window.setTimeout(() => this.howl(), intense ? 1200 : 2600);
    this.timers.push(kInt, hInt, hTo);
    if (intense) {
      const scratch = window.setInterval(() => {
        this.burst({ type: 'bandpass', freq: 480, q: 3, dur: 0.45, gain: 0.12 });
      }, 2900);
      this.timers.push(scratch);
      this.loops.set('siege-scratch', () => clearInterval(scratch));
    }
    this.loops.set('siege', () => { clearInterval(kInt); clearInterval(hInt); clearTimeout(hTo); this.loops.get('siege-scratch')?.(); this.loops.delete('siege-scratch'); });
  }
  stopSiege() { this.loops.get('siege')?.(); this.loops.delete('siege'); }

  startPhoneRing() {
    if (this.loops.has('ring')) return;
    this.ensure();
    const ringOnce = () => {
      for (const at of [0, 0.6]) {
        const t = this.now() + at;
        for (const fr of [1010, 1265]) {
          const o = this.ctx!.createOscillator(); o.type = 'sine'; o.frequency.value = fr;
          const trem = this.ctx!.createOscillator(); trem.frequency.value = 24;
          const tg = this.ctx!.createGain(); tg.gain.value = 0.028;
          const g = this.ctx!.createGain(); g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.034, t + 0.03);
          g.gain.setValueAtTime(0.034, t + 0.42);
          g.gain.linearRampToValueAtTime(0.0001, t + 0.5);
          trem.connect(tg).connect(g.gain);
          o.connect(g).connect(this.out());
          o.start(t); o.stop(t + 0.55); trem.start(t); trem.stop(t + 0.55);
        }
      }
    };
    ringOnce();
    const int = window.setInterval(ringOnce, 2800);
    this.timers.push(int);
    this.loops.set('ring', () => clearInterval(int));
  }
  stopPhoneRing() { this.loops.get('ring')?.(); this.loops.delete('ring'); }

  startHeartbeat() {
    if (this.loops.has('heart')) return;
    this.ensure();
    const beat = () => {
      this.tone({ type: 'sine', f0: 55, f1: 35, dur: 0.14, gain: 0.5 });
      this.tone({ type: 'sine', f0: 50, f1: 32, dur: 0.12, gain: 0.38, at: 0.2 });
    };
    beat();
    const int = window.setInterval(beat, 950);
    this.timers.push(int);
    this.loops.set('heart', () => clearInterval(int));
  }
  stopHeartbeat() { this.loops.get('heart')?.(); this.loops.delete('heart'); }

  startDrone() {
    if (this.loops.has('drone')) return;
    this.ensure();
    const t = this.now();
    const g = this.ctx!.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 1.5);
    const f = this.ctx!.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const oscs: OscillatorNode[] = [];
    for (const fr of [55, 55.7, 33]) {
      const o = this.ctx!.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr;
      o.connect(f); o.start(); oscs.push(o);
    }
    f.connect(g).connect(this.out());
    this.loops.set('drone', () => oscs.forEach(o => { try { o.stop(); } catch { /* noop */ } }));
  }
  stopDrone() { this.loops.get('drone')?.(); this.loops.delete('drone'); }

  stopAll(keepMusic = false) {
    this.loops.forEach(stop => stop());
    this.loops.clear();
    this.timers.forEach(t => { clearInterval(t); clearTimeout(t); });
    this.timers = [];
    if (!keepMusic) this.music.stop();
  }
}

export const audio = new AudioEngine();