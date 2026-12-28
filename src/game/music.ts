/* Несколько мрачных медленных композиций для приёмника аптеки.
   Синтез WebAudio: пост-панк в духе «Кино», холодная волна, тёмный ретровейв и ночной дрим-синт. */

function midiToFreq(m: number): number {
  return 438 * Math.pow(2, (m - 69) / 12); // лёгкий холодный «плёночный» строй
}

interface BarPlan {
  bassRoot: number;
  bassWalk: number;
  chord: number[];
  triggerPad: boolean;
  arpNotes: number[];
}

function makeProg(roots: number[], walks: number[], chords: number[][]): BarPlan[] {
  // 8 пар/одиночных тактов растягиваем до 16 тактов
  const out: BarPlan[] = [];
  for (let i = 0; i < 16; i++) {
    const src = Math.floor(i / 2) % chords.length;
    const ch = chords[src];
    out.push({
      bassRoot: roots[src] ?? ch[0] - 12,
      bassWalk: walks[src] ?? (ch[0] - 12) + 7,
      chord: ch,
      triggerPad: i % 2 === 0,
      arpNotes: [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[ch.length - 1] + 12],
    });
  }
  return out;
}

export type LeadTone = 'chorus' | 'bell' | 'synth';
export type BassStyle = 'eighth' | 'quarter' | 'slow';

export interface TrackDef {
  id: string;
  title: string;
  artist: string;
  style: string;
  desc: string;
  color: string;
  bpm: number;
  totalSteps: number; // длина одного проигрывания кассеты (шаги 16-х)
  cycles: number;     // сколько кругов мелодии играет до автоперехода
  prog: BarPlan[];
  melody: Record<number, { note: number; len: number }>;
  leadTone: LeadTone;
  bassStyle: BassStyle;
  arpFromBar: number; // с какого такта включается арпеджио (>=16 — без арпеджио)
  arpEvery: number;   // шаг арпеджио в 16-х (1 или 2)
  kick: number[];     // позиции внутри такта (0..15)
  snare: number[];    // позиции малого барабана (пусто — без ударных)
  hat: boolean;
  padVol: number;
}

// 1. Пост-панк «Кино»: тёплый восьмёрочный бас, меланхоличная гитара, ударные с 3-го такта
const P1 = makeProg(
  [40, 36, 33, 35],
  [43, 40, 36, 39],
  [[52, 55, 59, 64], [48, 52, 55, 59], [45, 52, 55, 60], [47, 54, 57, 63]],
);
const M1: TrackDef['melody'] = {
  2: { note: 64, len: 6 }, 8: { note: 67, len: 4 }, 12: { note: 66, len: 8 },
  24: { note: 64, len: 6 }, 34: { note: 67, len: 6 }, 40: { note: 71, len: 6 }, 48: { note: 69, len: 10 },
  66: { note: 69, len: 6 }, 72: { note: 72, len: 4 }, 76: { note: 71, len: 6 }, 84: { note: 67, len: 8 },
  98: { note: 66, len: 8 }, 108: { note: 64, len: 4 }, 112: { note: 63, len: 12 },
  130: { note: 76, len: 6 }, 136: { note: 74, len: 4 }, 140: { note: 71, len: 8 },
  152: { note: 72, len: 8 }, 162: { note: 74, len: 6 }, 168: { note: 71, len: 4 }, 172: { note: 69, len: 8 },
  184: { note: 66, len: 6 }, 194: { note: 67, len: 6 }, 200: { note: 71, len: 6 }, 208: { note: 66, len: 10 },
  226: { note: 64, len: 6 }, 232: { note: 67, len: 4 }, 240: { note: 66, len: 6 }, 248: { note: 63, len: 8 },
};

// 2. Тёмный ретровейв: пульс синт-баса на долю, холодные аналоговые колокола, плотный арпеджиатор
const P2 = makeProg(
  [38, 34, 36, 33],
  [38, 34, 36, 36],
  [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 52, 57, 61]],
);
const M2: TrackDef['melody'] = {
  4: { note: 74, len: 6 }, 14: { note: 69, len: 10 },
  34: { note: 70, len: 6 }, 42: { note: 69, len: 6 }, 50: { note: 65, len: 12 },
  68: { note: 69, len: 8 }, 82: { note: 72, len: 6 }, 90: { note: 74, len: 12 },
  114: { note: 73, len: 8 }, 124: { note: 69, len: 6 }, 130: { note: 68, len: 12 },
  148: { note: 77, len: 8 }, 160: { note: 74, len: 6 }, 170: { note: 73, len: 6 }, 180: { note: 70, len: 8 },
  196: { note: 76, len: 8 }, 208: { note: 74, len: 10 }, 222: { note: 72, len: 6 },
  232: { note: 69, len: 8 }, 244: { note: 73, len: 8 }, 252: { note: 62, len: 4 },
};

// 3. Советский cold wave: быстрее и жёстче, но не «быстро» — 80 BPM, ля минор с gis
const P3 = makeProg(
  [33, 29, 38, 40],
  [40, 36, 36, 43],
  [[45, 52, 57, 60], [41, 48, 53, 57], [50, 53, 57, 62], [40, 47, 52, 56]],
);
const M3: TrackDef['melody'] = {
  0: { note: 69, len: 4 }, 6: { note: 72, len: 6 }, 12: { note: 71, len: 10 },
  32: { note: 69, len: 6 }, 40: { note: 65, len: 6 }, 48: { note: 69, len: 10 },
  66: { note: 74, len: 6 }, 74: { note: 72, len: 4 }, 80: { note: 69, len: 12 },
  98: { note: 68, len: 8 }, 108: { note: 64, len: 4 }, 112: { note: 68, len: 12 },
  128: { note: 76, len: 8 }, 140: { note: 74, len: 4 }, 144: { note: 72, len: 10 },
  160: { note: 72, len: 6 }, 170: { note: 69, len: 10 },
  192: { note: 69, len: 6 }, 200: { note: 65, len: 8 }, 212: { note: 62, len: 8 },
  224: { note: 68, len: 12 }, 240: { note: 71, len: 8 },
};

// 4. Ночной эмбиент у полупустой палаты: без ударных, очень медленно, стеклянные колокола
const P4 = makeProg(
  [40, 36, 33, 35],
  [40, 36, 33, 35],
  [[40, 52, 59, 66], [36, 48, 55, 62], [33, 45, 52, 59], [35, 47, 54, 62]],
);
const M4: TrackDef['melody'] = {
  6: { note: 76, len: 12 }, 28: { note: 74, len: 14 }, 54: { note: 71, len: 16 },
  90: { note: 74, len: 10 }, 106: { note: 72, len: 16 },
  144: { note: 69, len: 14 }, 166: { note: 64, len: 12 }, 190: { note: 67, len: 14 },
  218: { note: 66, len: 12 }, 238: { note: 63, len: 16 },
};

// 5. Ретровейв-курьер: холодный си-минорный драйв (77 BPM), плотные арпеджио и синт-труба
const P5 = makeProg(
  [36, 32, 39, 31],
  [36, 32, 34, 38],
  [[48, 51, 55, 60], [44, 51, 56, 60], [39, 51, 55, 58], [43, 50, 55, 59]],
);
const M5: TrackDef['melody'] = {
  0: { note: 67, len: 6 }, 8: { note: 72, len: 8 }, 20: { note: 70, len: 8 },
  34: { note: 67, len: 6 }, 44: { note: 63, len: 12 },
  64: { note: 68, len: 6 }, 72: { note: 72, len: 6 }, 80: { note: 74, len: 8 }, 96: { note: 72, len: 10 },
  128: { note: 75, len: 6 }, 136: { note: 74, len: 6 }, 144: { note: 70, len: 10 },
  162: { note: 67, len: 6 }, 170: { note: 63, len: 8 }, 180: { note: 65, len: 10 },
  194: { note: 67, len: 6 }, 204: { note: 74, len: 12 },
  224: { note: 71, len: 6 }, 232: { note: 70, len: 6 }, 240: { note: 67, len: 14 },
};

// 6. «Морг №13»: низкий индустриальный дрон, редкие колокола и тревожный пульс.
const P6 = makeProg(
  [33, 31, 28, 35],
  [36, 34, 31, 38],
  [[45, 52, 56, 61], [43, 50, 55, 59], [40, 47, 52, 56], [47, 54, 57, 62]],
);
const M6: TrackDef['melody'] = {
  8: { note: 73, len: 12 }, 30: { note: 68, len: 8 }, 58: { note: 71, len: 14 },
  88: { note: 64, len: 10 }, 118: { note: 68, len: 12 }, 150: { note: 73, len: 16 },
  184: { note: 71, len: 12 }, 214: { note: 66, len: 14 }, 246: { note: 61, len: 8 },
};

// 7. «Врата под больницей»: медленный ритуальный эмбиент с редким металлическим звоном.
const P7 = makeProg(
  [38, 34, 31, 29],
  [41, 38, 35, 33],
  [[50, 57, 61, 66], [46, 53, 58, 62], [43, 50, 55, 59], [41, 48, 53, 57]],
);
const M7: TrackDef['melody'] = {
  2: { note: 78, len: 14 }, 36: { note: 73, len: 16 }, 70: { note: 75, len: 12 },
  104: { note: 70, len: 18 }, 142: { note: 73, len: 14 }, 178: { note: 66, len: 18 },
  214: { note: 70, len: 14 }, 246: { note: 62, len: 8 },
};

export const TRACKS: TrackDef[] = [
  {
    id: 'tuman', title: 'Туман на перекрёстке', artist: 'Панельный прохожий', style: 'пост-панк · холодная волна',
    desc: 'Медленный восьмёрочный бас и гитара с хорусом. Пахнет мокрым асфальтом и табаком.',
    color: '#8df06a', bpm: 74, totalSteps: 256, cycles: 1,
    prog: P1, melody: M1, leadTone: 'chorus', bassStyle: 'eighth',
    arpFromBar: 8, arpEvery: 1, kick: [0, 8, 10], snare: [4, 12], hat: true, padVol: 0.052,
  },
  {
    id: 'krest', title: 'Зелёный крест', artist: 'Полуночный диод', style: 'мрачный ретровейв',
    desc: 'Неоновая печаль и аналоговые пульсации — то, что звучит в наушниках дежурного.',
    color: '#ff4d9a', bpm: 66, totalSteps: 256, cycles: 1,
    prog: P2, melody: M2, leadTone: 'bell', bassStyle: 'quarter',
    arpFromBar: 4, arpEvery: 1, kick: [0, 6, 8], snare: [4, 12], hat: true, padVol: 0.048,
  },
  {
    id: 'tramvai', title: 'Последний трамвай', artist: 'Маршрут №00', style: 'советский пост-панк',
    desc: 'Чуть цепче, но всё ещё тягуче. Стук колёс по мёртвому пути в конце смены.',
    color: '#f0b428', bpm: 80, totalSteps: 256, cycles: 1,
    prog: P3, melody: M3, leadTone: 'synth', bassStyle: 'eighth',
    arpFromBar: 16, arpEvery: 2, kick: [0, 8, 14], snare: [4, 12], hat: true, padVol: 0.045,
  },
  {
    id: 'okna', title: 'Пустые окна', artist: 'Комната №13', style: 'ночной дрим-эмбиент',
    desc: 'Медленный космический синт без барабанов — под него слышно, как гудит лампа.',
    color: '#62c8e8', bpm: 58, totalSteps: 256, cycles: 1,
    prog: P4, melody: M4, leadTone: 'bell', bassStyle: 'slow',
    arpFromBar: 16, arpEvery: 2, kick: [], snare: [], hat: false, padVol: 0.072,
  },
  {
    id: 'kuryer', title: 'Доставка до рассвета', artist: 'Орбита-84', style: 'тёмный ретровейв',
    desc: 'Упругий бег по ночному кольцу под свет фар дальнобойщика.',
    color: '#e8c84a', bpm: 77, totalSteps: 256, cycles: 1,
    prog: P5, melody: M5, leadTone: 'synth', bassStyle: 'eighth',
    arpFromBar: 0, arpEvery: 1, kick: [0, 8], snare: [4, 12], hat: true, padVol: 0.048,
  },,
  {
    id: 'morg13', title: 'Морг №13', artist: 'Санитар тишины', style: 'индустриальный дарк-эмбиент',
    desc: 'Низкий пульс холодильных камер, редкие металлические ноты и холодный гул.',
    color: '#b84b58', bpm: 62, totalSteps: 256, cycles: 1,
    prog: P6, melody: M6, leadTone: 'bell', bassStyle: 'slow',
    arpFromBar: 16, arpEvery: 2, kick: [0, 10], snare: [], hat: false, padVol: 0.064,
  },
  {
    id: 'gates', title: 'Врата под больницей', artist: 'Красный коридор', style: 'ритуальный тёмный эмбиент',
    desc: 'Почти неподвижная мелодия и отдалённый звон из места, которого нет на карте.',
    color: '#d51d35', bpm: 54, totalSteps: 256, cycles: 1,
    prog: P7, melody: M7, leadTone: 'bell', bassStyle: 'slow',
    arpFromBar: 16, arpEvery: 2, kick: [], snare: [], hat: false, padVol: 0.058,
  }
];

export type MusicMood = 'normal' | 'tense' | 'breach';

export class RetrowaveMusic {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private moodFilter: BiquadFilterNode | null = null;
  private delayIn: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timer: number | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private cycle = 0;
  private baseVol = 0.62;
  trackIndex = 0;
  autoNext = true;
  onTrackChange: ((idx: number) => void) | null = null;
  enabled = true;
  playing = false;

  private get track(): TrackDef { return TRACKS[this.trackIndex] || TRACKS[0]; }
  private get stepDur(): number { return 60 / this.track.bpm / 4; }

  attach(ctx: AudioContext, destination: AudioNode, noiseBuf: AudioBuffer) {
    if (this.ctx === ctx && this.musicBus) return;
    this.ctx = ctx;
    this.noiseBuf = noiseBuf;

    this.moodFilter = ctx.createBiquadFilter();
    this.moodFilter.type = 'lowpass';
    this.moodFilter.frequency.value = 1850;
    this.moodFilter.Q.value = 0.7;

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = this.enabled ? this.baseVol : 0;

    this.delayIn = ctx.createGain();
    const delay = ctx.createDelay(2.0);
    delay.delayTime.value = 0.6;
    (this as unknown as { delayNode: DelayNode }).delayNode = delay;
    const fb = ctx.createGain();
    fb.gain.value = 0.42;
    const df = ctx.createBiquadFilter();
    df.type = 'lowpass';
    df.frequency.value = 1150;
    const wet = ctx.createGain();
    wet.gain.value = 0.45;

    this.delayIn.connect(delay);
    delay.connect(df);
    df.connect(fb);
    fb.connect(delay);
    df.connect(wet);
    wet.connect(this.moodFilter);

    this.moodFilter.connect(this.musicBus);
    this.musicBus.connect(destination);
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(on ? this.baseVol : 0, this.ctx.currentTime, 0.12);
    }
  }

  setMood(mood: MusicMood) {
    if (!this.moodFilter || !this.ctx) return;
    const freq = mood === 'breach' ? 240 : mood === 'tense' ? 440 : 1850;
    this.moodFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.45);
  }

  setTrack(idx: number) {
    const n = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
    if (n === this.trackIndex) return;
    this.trackIndex = n;
    this.step = 0;
    this.cycle = 0;
    if (this.ctx) {
      const d = (this as unknown as { delayNode?: DelayNode }).delayNode;
      if (d) d.delayTime.setTargetAtTime(this.stepDur * 3, this.ctx.currentTime, 0.15);
      if (this.musicBus && this.enabled) {
        this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
        this.musicBus.gain.setValueAtTime(this.musicBus.gain.value, this.ctx.currentTime);
        this.musicBus.gain.linearRampToValueAtTime(0.08, this.ctx.currentTime + 0.08);
        this.musicBus.gain.linearRampToValueAtTime(this.baseVol, this.ctx.currentTime + 0.6);
      }
      this.nextNoteTime = Math.max(this.ctx.currentTime + 0.12, this.nextNoteTime - 0.3);
      // перезапускаем точку старта чисто с начала новой песни
      this.nextNoteTime = this.ctx.currentTime + 0.12;
    }
    this.onTrackChange?.(this.trackIndex);
  }

  setAutoNext(on: boolean) { this.autoNext = on; }

  start() {
    if (this.playing || !this.ctx || !this.moodFilter) return;
    this.playing = true;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this.timer = window.setInterval(() => this.scheduler(), 75);
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private scheduler() {
    if (!this.playing || !this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.22) {
      this.scheduleStep(this.step, this.nextNoteTime);
      this.nextNoteTime += this.stepDur;
      this.step++;
      if (this.step >= this.track.totalSteps) {
        this.step = 0;
        this.cycle++;
        if (this.cycle >= this.track.cycles && this.autoNext) {
          const next = (this.trackIndex + 1) % TRACKS.length;
          this.trackIndex = next;
          this.cycle = 0;
          this.onTrackChange?.(this.trackIndex);
          const d = (this as unknown as { delayNode?: DelayNode }).delayNode;
          if (d) d.delayTime.setTargetAtTime(this.stepDur * 3, this.ctx.currentTime, 0.2);
        }
      }
    }
  }

  private scheduleStep(step: number, t: number) {
    const tr = this.track;
    const barIdx = Math.floor(step / 16);
    const inBar = step % 16;
    const plan = tr.prog[barIdx];
    if (!plan) return;

    if (inBar === 0 && plan.triggerPad) {
      this.playPadChord(plan.chord, t, this.stepDur * 16 * 2, tr.padVol);
    }

    if (tr.bassStyle === 'eighth' && inBar % 2 === 0) {
      const eighthIdx = inBar / 2;
      let midi = plan.bassRoot;
      if (eighthIdx === 3) midi = plan.bassRoot + 12;
      else if (eighthIdx === 6) midi = plan.bassRoot + 7;
      else if (eighthIdx === 7) midi = plan.bassWalk;
      const accents = [1, 0.68, 0.78, 0.85, 0.94, 0.68, 0.82, 0.76];
      this.playBass(midi, t, this.stepDur * 1.75, accents[eighthIdx]);
    } else if (tr.bassStyle === 'quarter' && inBar % 4 === 0) {
      const q = inBar / 4;
      const midi = q === 3 ? plan.bassWalk : q === 2 ? plan.bassRoot + 7 : plan.bassRoot;
      this.playBass(midi, t, this.stepDur * 3.4, q === 0 ? 1 : 0.78);
    } else if (tr.bassStyle === 'slow' && inBar === 0) {
      this.playBass(plan.bassRoot, t, this.stepDur * 14, 0.6);
    }

    if (barIdx >= tr.arpFromBar && plan.arpNotes.length && step % tr.arpEvery === 0) {
      const idx = Math.floor((step % (tr.arpEvery * 4)) / tr.arpEvery);
      const arpMidi = plan.arpNotes[idx % plan.arpNotes.length];
      this.playArp(arpMidi, t, this.stepDur * tr.arpEvery * 0.9);
    }

    const lead = tr.melody[step];
    if (lead) this.playLead(lead.note, t, this.stepDur * lead.len, tr.leadTone);

    const drumsReady = this.cycle > 0 || barIdx >= 2;
    if (tr.kick.includes(inBar)) this.playKick(t, 0.95);
    if (drumsReady && tr.snare.includes(inBar)) this.playGatedSnare(t);
    if (drumsReady && tr.hat && inBar % 2 === 0) this.playHat(t, inBar % 4 === 2 ? 0.018 : 0.01);
  }

  private playPadChord(notes: number[], t: number, dur: number, vol: number) {
    if (!this.ctx || !this.moodFilter || !this.delayIn) return;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(360, t);
    f.frequency.linearRampToValueAtTime(620, t + dur * 0.5);
    f.frequency.linearRampToValueAtTime(330, t + dur);
    f.Q.value = 1.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.9);
    g.gain.setValueAtTime(vol * 0.9, t + Math.max(1, dur - 1.1));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5);

    f.connect(g);
    g.connect(this.moodFilter);
    g.connect(this.delayIn);

    notes.forEach(m => {
      for (const det of [-8, 8]) {
        const o = this.ctx!.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(midiToFreq(m), t);
        o.detune.value = det;
        o.connect(f);
        o.start(t);
        o.stop(t + dur + 0.55);
      }
    });
  }

  private playBass(midi: number, t: number, dur: number, accent: number) {
    if (!this.ctx || !this.moodFilter) return;
    const freq = midiToFreq(midi);
    const o1 = this.ctx.createOscillator();
    o1.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, t);

    const o2 = this.ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 0.5, t);

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(560 * accent, t);
    f.frequency.exponentialRampToValueAtTime(150, t + dur * 0.85);
    f.Q.value = 2.1;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.08 * accent, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o1.connect(f); o2.connect(f);
    f.connect(g); g.connect(this.moodFilter);
    o1.start(t); o1.stop(t + dur + 0.04);
    o2.start(t); o2.stop(t + dur + 0.04);
  }

  private playLead(midi: number, t: number, dur: number, tone: LeadTone) {
    if (!this.ctx || !this.moodFilter || !this.delayIn) return;
    const freq = midiToFreq(midi);

    if (tone === 'bell') {
      // Холодный кристальный колокол: синусовая основа + высокий обертон, много дилея
      for (const [mult, amp, dec] of [[1, 0.055, dur], [2, 0.022, dur * 0.5], [3.01, 0.008, dur * 0.25]] as const) {
        const o = this.ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq * mult, t);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(amp, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dec + 0.2);
        o.connect(g); g.connect(this.moodFilter); g.connect(this.delayIn);
        o.start(t); o.stop(t + dec + 0.25);
      }
      return;
    }

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(tone === 'synth' ? 2300 : 1900, t);
    f.frequency.exponentialRampToValueAtTime(720, t + dur);
    f.Q.value = tone === 'synth' ? 2.4 : 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.046, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.016, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.15);

    const pair: [OscillatorType, number][] = tone === 'synth'
      ? [['sawtooth', -6], ['square', 6]]
      : [['triangle', -7], ['sawtooth', 7]];
    for (const [type, det] of pair) {
      const o = this.ctx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.detune.value = det;
      o.connect(f);
      o.start(t); o.stop(t + dur + 0.2);
    }
    f.connect(g);
    g.connect(this.moodFilter);
    g.connect(this.delayIn);
  }

  private playArp(midi: number, t: number, dur: number) {
    if (!this.ctx || !this.moodFilter || !this.delayIn) return;
    const o = this.ctx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(midiToFreq(midi), t);

    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(760, t);
    f.frequency.exponentialRampToValueAtTime(260, t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.013, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o.connect(f).connect(g);
    g.connect(this.moodFilter);
    g.connect(this.delayIn);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  private playKick(t: number, vel: number) {
    if (!this.ctx || !this.moodFilter) return;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(112, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.15);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.15 * vel, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    o.connect(g).connect(this.moodFilter);
    o.start(t); o.stop(t + 0.26);
  }

  private playGatedSnare(t: number) {
    if (!this.ctx || !this.moodFilter || !this.noiseBuf) return;
    const body = this.ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(160, t);
    body.frequency.exponentialRampToValueAtTime(84, t + 0.1);
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.06, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    body.connect(bg).connect(this.moodFilter);
    body.start(t); body.stop(t + 0.15);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 0.75;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.042, t + 0.008);
    g.gain.setValueAtTime(0.033, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    src.connect(f).connect(g).connect(this.moodFilter);
    src.start(t); src.stop(t + 0.23);
  }

  private playHat(t: number, peak: number) {
    if (!this.ctx || !this.moodFilter || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 5200;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    src.connect(f).connect(g).connect(this.moodFilter);
    src.start(t); src.stop(t + 0.06);
  }
}
