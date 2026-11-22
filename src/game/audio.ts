let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
export let muted = false;

export function setMuted(next: boolean) {
  muted = next;
  if (muted && ctx && ctx.state === "running") {
    void ctx.suspend();
  } else if (!muted) {
    unlockAudio();
  }
}

export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) ctx = new AudioContext();
  if (!noise) {
    const dur = 0.12;
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (!muted && ctx.state === "suspended") void ctx.resume();
}

function envGain(start: number, peak: number, end: number, dur: number) {
  if (!ctx) return null;
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(start, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.01);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, end), t + dur);
  return g;
}

export function sfxCrinkle(amount = 1) {
  if (!ctx || muted || !noise) return;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400 + Math.random() * 900;
  filter.Q.value = 0.7;
  const g = envGain(0.0001, Math.min(0.16, 0.05 + amount * 0.012), 0.0001, 0.09);
  if (!g) return;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
  src.stop(ctx.currentTime + 0.1);
}

export function sfxDump() {
  if (!ctx || muted) return;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(220, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.16);
  const g = envGain(0.0001, 0.12, 0.0001, 0.2);
  if (!g) return;
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.22);
  const spark = ctx.createOscillator();
  spark.type = "triangle";
  spark.frequency.value = 740;
  const gs = envGain(0.0001, 0.05, 0.0001, 0.18);
  if (!gs) return;
  spark.connect(gs).connect(ctx.destination);
  spark.start(ctx.currentTime + 0.05);
  spark.stop(ctx.currentTime + 0.24);
}

export function sfxUpgrade() {
  if (!ctx || muted) return;
  [523, 659, 784, 1046].forEach((freq, i) => {
    const o = ctx!.createOscillator();
    o.type = "triangle";
    o.frequency.value = freq;
    const g = ctx!.createGain();
    const t = ctx!.currentTime + i * 0.07;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g).connect(ctx!.destination);
    o.start(t);
    o.stop(t + 0.2);
  });
}

export function sfxFoot() {
  if (!ctx || muted || !noise) return;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 280;
  const g = envGain(0.0001, 0.03, 0.0001, 0.06);
  if (!g) return;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
  src.stop(ctx.currentTime + 0.07);
}
