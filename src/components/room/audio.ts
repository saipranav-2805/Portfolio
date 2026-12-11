"use client";

/**
 * Every sound in the room is synthesised with Web Audio: no files to download.
 * The background is a generated lo-fi loop (Rhodes-style chords, swung soft drums, bass, vinyl crackle),
 * so it never repeats exactly. Nothing plays until the visitor turns sound on.
 */
const BPM = 74;
const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** ii–V–I–vi in C, voiced like a lazy Rhodes: [bass, ...chord] */
const PROGRESSION: number[][] = [
  [38, 53, 57, 60, 64], // Dm9
  [43, 53, 57, 59, 64], // G13
  [36, 52, 55, 59, 62], // Cmaj9
  [45, 55, 59, 60, 64], // Am9
];
const PENTA = [72, 74, 76, 79, 81, 84];

type Lofi = {
  bus: GainNode;
  keys: GainNode;
  wow: GainNode;
  nodes: AudioScheduledSourceNode[];
  timer: number;
  step: number;
  next: number;
};
class RoomAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private lofi: Lofi | null = null;
  private analyser: AnalyserNode | null = null;
  private wave: Uint8Array<ArrayBuffer> | null = null;
  private white: AudioBuffer | null = null;
  private lastKey = 0;
  private strumBuffers: AudioBuffer[] | null = null;
  on = false;

  private ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    // a background tab throttles timers, which would make the loop stutter: pause instead
    document.addEventListener("visibilitychange", () => {
      if (!this.on || !this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else
        void this.ctx.resume().then(() => {
          if (this.lofi && this.ctx) this.lofi.next = this.ctx.currentTime + 0.1;
        });
    });
    return this.ctx;
  }

  private noise(seconds: number, brown = false) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else d[i] = w;
    }
    return buf;
  }

  async enable() {
    const ctx = this.ensure();
    await ctx.resume();
    this.on = true;
    this.startLofi();
    this.master!.gain.cancelScheduledValues(ctx.currentTime);
    this.master!.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);
  }

  disable() {
    if (!this.ctx || !this.master) return;
    this.on = false;
    const ctx = this.ctx;
    this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    window.setTimeout(() => {
      if (this.on) return;
      this.stopLofi();
      ctx.suspend();
    }, 700);
  }

  /** 0..1 loudness of the music right now, for the desk speaker's cone and light. */
  level() {
    if (!this.on || !this.analyser || !this.wave) return 0;
    this.analyser.getByteTimeDomainData(this.wave);
    let sum = 0;
    for (let i = 0; i < this.wave.length; i++) {
      const v = (this.wave[i] - 128) / 128;
      sum += v * v;
    }
    return Math.min(1, Math.sqrt(sum / this.wave.length) * 6);
  }

  private whiteNoise() {
    if (!this.white) this.white = this.noise(1);
    return this.white;
  }

  private startLofi() {
    if (this.lofi) return;
    const ctx = this.ctx!;
    // music bus → warm low-pass ("through an old speaker") → analyser → master
    const bus = ctx.createGain();
    bus.gain.value = 0.6;
    const warm = ctx.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.value = 2300;
    warm.Q.value = 0.4;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.wave = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
    bus.connect(warm).connect(this.analyser).connect(this.master!);

    // chords get a slow tremolo; every pitched voice gets tape "wow"
    const keys = ctx.createGain();
    keys.connect(bus);
    const trem = ctx.createOscillator();
    trem.frequency.value = 3.2;
    const tremDepth = ctx.createGain();
    tremDepth.gain.value = 0.14;
    trem.connect(tremDepth).connect(keys.gain);
    const wowOsc = ctx.createOscillator();
    wowOsc.frequency.value = 0.42;
    const wow = ctx.createGain();
    wow.gain.value = 9; // cents
    wowOsc.connect(wow);

    // vinyl: faint hiss plus sparse pops and crackles
    const len = ctx.sampleRate * 6;
    const vinyl = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = vinyl.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.006;
      if (Math.random() < 0.00028) {
        const amp = (Math.random() * 2 - 1) * (0.25 + Math.random() * 0.5);
        for (let k = 0; k < 40 && i + k < len; k++) d[i + k] += amp * Math.exp(-k / 6);
      }
    }
    const crackle = ctx.createBufferSource();
    crackle.buffer = vinyl;
    crackle.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    const cg = ctx.createGain();
    cg.gain.value = 0.32;
    crackle.connect(hp).connect(cg).connect(this.master!);

    trem.start();
    wowOsc.start();
    crackle.start();
    const lofi: Lofi = { bus, keys, wow, nodes: [trem, wowOsc, crackle], timer: 0, step: 0, next: ctx.currentTime + 0.15 };
    const eighth = 60 / BPM / 2;
    const tick = () => {
      if (!this.ctx || this.ctx.state !== "running") return;
      while (lofi.next < this.ctx.currentTime + 1.2) {
        this.schedule(lofi, lofi.step, lofi.next, eighth);
        lofi.next += eighth;
        lofi.step++;
      }
    };
    lofi.timer = window.setInterval(tick, 90);
    this.lofi = lofi;
    tick();
  }

  private stopLofi() {
    const l = this.lofi;
    if (!l) return;
    window.clearInterval(l.timer);
    l.nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
    l.bus.disconnect();
    this.lofi = null;
  }

  /** One swung eighth-note step: chords, bass, drums and the odd melody note. */
  private schedule(l: Lofi, step: number, t: number, eighth: number) {
    const e = step % 8;
    const bar = Math.floor(step / 8) % PROGRESSION.length;
    const at = t + (e % 2 ? eighth * 0.3 : 0); // swing
    const [root, ...chord] = PROGRESSION[bar];

    if (e === 0) chord.forEach((m, i) => this.rhodes(l, m, at + i * 0.018, 0.85, 3.2));
    if (e === 5 && bar % 2 === 1) chord.slice(1).forEach((m, i) => this.rhodes(l, m, at + i * 0.012, 0.38, 1.4));
    if (e === 0) this.bass(l, root, at, eighth * 5);
    if (e === 6) this.bass(l, root + (bar === 1 ? 7 : 12), at, eighth * 1.6);

    if (e === 0 || e === 5 || (e === 3 && bar % 2 === 1)) this.kick(l, at, e === 0 ? 1 : 0.7);
    if (e === 2 || e === 6) this.snare(l, at);
    if (!(e === 7 && Math.random() < 0.3)) this.hat(l, at, e % 2 ? 0.55 : 0.9);

    if ((e === 1 || e === 3 || e === 4 || e === 7) && Math.random() < 0.2) {
      const m = PENTA[Math.floor(Math.random() * PENTA.length)];
      this.bell(l, m, at);
    }
  }

  private voice(l: Lofi, type: OscillatorType, hz: number) {
    const o = this.ctx!.createOscillator();
    o.type = type;
    o.frequency.value = hz;
    l.wow.connect(o.detune);
    o.onended = () => l.wow.disconnect(o.detune);
    return o;
  }

  /** FM electric piano: a sine carrier whose bright attack (modulator index) fades fast. */
  private rhodes(l: Lofi, m: number, t: number, vel: number, dur: number) {
    const ctx = this.ctx!;
    const hz = mtof(m);
    const car = this.voice(l, "sine", hz);
    const mod = ctx.createOscillator();
    mod.frequency.value = hz;
    const index = ctx.createGain();
    index.gain.setValueAtTime(hz * 1.4, t);
    index.gain.exponentialRampToValueAtTime(hz * 0.12, t + 0.5);
    mod.connect(index).connect(car.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05 * vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(g).connect(l.keys);
    car.start(t);
    mod.start(t);
    car.stop(t + dur + 0.05);
    mod.stop(t + dur + 0.05);
  }

  private bass(l: Lofi, m: number, t: number, dur: number) {
    const ctx = this.ctx!;
    const o = this.voice(l, "triangle", mtof(m));
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(l.bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private bell(l: Lofi, m: number, t: number) {
    const ctx = this.ctx!;
    const o = this.voice(l, "sine", mtof(m));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.028, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    o.connect(g).connect(l.bus);
    o.start(t);
    o.stop(t + 1.7);
  }

  private kick(l: Lofi, t: number, vel: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(115, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.55 * vel, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(l.bus);
    o.start(t);
    o.stop(t + 0.32);
  }

  private snare(l: Lofi, t: number) {
    const ctx = this.ctx!;
    const n = ctx.createBufferSource();
    n.buffer = this.whiteNoise();
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1700;
    f.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.13, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    n.connect(f).connect(g).connect(l.bus);
    n.start(t, Math.random() * 0.5, 0.22);
    const body = ctx.createOscillator();
    body.frequency.value = 185;
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.08, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    body.connect(bg).connect(l.bus);
    body.start(t);
    body.stop(t + 0.08);
  }

  private hat(l: Lofi, t: number, vel: number) {
    const ctx = this.ctx!;
    const n = ctx.createBufferSource();
    n.buffer = this.whiteNoise();
    const f = ctx.createBiquadFilter();
    f.type = "highpass";
    f.frequency.value = 6500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.032 * vel, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    n.connect(f).connect(g).connect(l.bus);
    n.start(t, Math.random() * 0.5, 0.06);
  }

  /** A soft mechanical key click. */
  key() {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx;
    if (ctx.currentTime - this.lastKey < 0.05) return;
    this.lastKey = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise(0.03);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 2400 + Math.random() * 1600;
    f.Q.value = 2;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.03 + Math.random() * 0.02, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    src.connect(f).connect(g).connect(this.master!);
    src.start(t);
  }

  /** Karplus–Strong plucked strings, strummed as an E minor chord. */
  strum() {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx;
    if (!this.strumBuffers) {
      this.strumBuffers = [82.41, 123.47, 164.81, 196.0, 246.94, 329.63].map((hz) => {
        const len = Math.floor(ctx.sampleRate * 2.6);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        const period = Math.round(ctx.sampleRate / hz);
        const ring = new Float32Array(period).map(() => Math.random() * 2 - 1);
        for (let i = 0; i < len; i++) {
          const j = i % period;
          const next = (j + 1) % period;
          const v = 0.4985 * (ring[j] + ring[next]);
          d[i] = ring[j];
          ring[j] = v;
        }
        return buf;
      });
    }
    const t = ctx.currentTime;
    this.strumBuffers.forEach((buf, i) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.value = 0.11;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 3200;
      src.connect(f).connect(g).connect(this.master!);
      src.start(t + i * 0.028);
    });
  }

  /** Two soft thumps: a ball bouncing on wood. */
  bounce() {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx;
    [0, 0.42, 0.7].forEach((dt, i) => {
      const t = ctx.currentTime + dt;
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(55, t + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35 / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(this.master!);
      o.start(t);
      o.stop(t + 0.2);
    });
  }

  /** Quiet UI blip when the camera moves to a station. */
  blip(up = true) {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(up ? 520 : 780, t);
    o.frequency.exponentialRampToValueAtTime(up ? 780 : 520, t + 0.09);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.15);
  }
}

export const roomAudio = new RoomAudio();
