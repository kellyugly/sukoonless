/**
 * Calm background sounds made on the spot with the browser's audio engine (no recordings):
 * rain, waves, wind and a fire. They play under the music, each with its own volume.
 */
export const SOUNDS = [
  { id: "rain", label: "Rain" },
  { id: "waves", label: "Waves" },
  { id: "wind", label: "Wind" },
  { id: "fire", label: "Fire" },
] as const;
export type SoundId = (typeof SOUNDS)[number]["id"];
export type Levels = Record<SoundId, number>;

const EMPTY: Levels = { rain: 0, waves: 0, wind: 0, fire: 0 };
type Ctor = typeof AudioContext;

class Ambience {
  private ctx: AudioContext | null = null;
  private gains = new Map<SoundId, GainNode>();
  private master: GainNode | null = null;
  levels: Levels = { ...EMPTY };

  private noise(kind: "white" | "brown", seconds = 6) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") d[i] = w;
      else {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      }
    }
    // blend the end into the start so the loop has no click
    const fade = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      d[i] = d[i] * k + d[d.length - fade + i] * (1 - k);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.start();
    return src;
  }

  private lfo(rate: number, depth: number, target: AudioParam) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = rate;
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
  }

  private build() {
    if (this.ctx) return;
    const AC: Ctor | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    this.master = master;
    const out = (id: SoundId) => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(master);
      this.gains.set(id, g);
      return g;
    };

    // Rain: a bright hiss over a soft low rumble.
    {
      const g = out("rain");
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 900;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 9000;
      this.noise("white").connect(hp).connect(lp).connect(g);
      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 350;
      const lowGain = ctx.createGain();
      lowGain.gain.value = 0.5;
      this.noise("brown").connect(low).connect(lowGain).connect(g);
    }
    // Waves: slow swells of low noise.
    {
      const g = out("waves");
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 900;
      const swell = ctx.createGain();
      swell.gain.value = 0.55;
      this.lfo(0.11, 0.45, swell.gain);
      this.noise("brown").connect(lp).connect(swell).connect(g);
    }
    // Wind: a band of noise that drifts up and down.
    {
      const g = out("wind");
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 520;
      bp.Q.value = 0.8;
      this.lfo(0.06, 260, bp.frequency);
      const gust = ctx.createGain();
      gust.gain.value = 0.7;
      this.lfo(0.09, 0.3, gust.gain);
      this.noise("white").connect(bp).connect(gust).connect(g);
    }
    // Fire: a low roar with random crackles.
    {
      const g = out("fire");
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 500;
      const roar = ctx.createGain();
      roar.gain.value = 0.5;
      this.noise("brown").connect(lp).connect(roar).connect(g);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 1800;
      const crackle = ctx.createGain();
      crackle.gain.value = 0;
      this.noise("white").connect(hp).connect(crackle).connect(g);
      window.setInterval(() => {
        if (ctx.state !== "running" || this.levels.fire === 0 || Math.random() > 0.55) return;
        const t = ctx.currentTime;
        const peak = 0.15 + Math.random() * 0.6;
        crackle.gain.cancelScheduledValues(t);
        crackle.gain.setValueAtTime(0, t);
        crackle.gain.linearRampToValueAtTime(peak, t + 0.004);
        crackle.gain.exponentialRampToValueAtTime(0.001, t + 0.04 + Math.random() * 0.09);
      }, 90);
    }
  }

  set(id: SoundId, level: number) {
    this.levels = { ...this.levels, [id]: level };
    if (level > 0) {
      this.build();
      void this.ctx?.resume();
    }
    const g = this.gains.get(id);
    if (g && this.ctx) g.gain.setTargetAtTime((level / 100) * 0.6, this.ctx.currentTime, 0.15);
  }

  /** Fade everything out over a few seconds, then rest. */
  fadeOut(seconds = 3) {
    if (!this.ctx || !this.master) return;
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, seconds / 3);
    window.setTimeout(() => {
      for (const s of SOUNDS) this.set(s.id, 0);
      this.master?.gain.setValueAtTime(1, this.ctx?.currentTime ?? 0);
      void this.ctx?.suspend();
    }, seconds * 1000);
  }

  get active() {
    return Object.values(this.levels).some((v) => v > 0);
  }
}

let shared: Ambience | null = null;
export const ambience = () => (shared ??= new Ambience());
