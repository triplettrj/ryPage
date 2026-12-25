// The noises Night Noises itself uses (public/nightnoises/sound.js).
// Computer-made imitations. No recordings of anyone.
const RATE = 22050;

const FARTS = {
  Squeaker: { f: 215, bend: 1.5, wob: 0.1, cut: 2600, buzz: 5, air: 0.05 },
  Classic: { f: 104, bend: 0.72, wob: 0.2, cut: 1300, buzz: 7, air: 0.12 },
  Trombone: { f: 82, bend: 0.8, wob: 0.16, cut: 1050, buzz: 6, air: 0.08, slide: 0.35 },
  Thunder: { f: 54, bend: 0.85, wob: 0.34, cut: 950, buzz: 9, air: 0.22 },
  Ninja: { f: 96, bend: 0.9, wob: 0.3, cut: 700, buzz: 4, air: 0.9 },
};

function samples(kind, rating, seconds) {
  const n = Math.floor(seconds * RATE), out = new Float32Array(n);
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (kind === 'fart' || kind === 'burp') {
    const v = kind === 'burp' ? { f: 88, bend: 1.2, wob: 0.28, cut: 850, buzz: 5, air: 0.15 } : FARTS[rating];
    let phase = 0, amp = 0.8, drift = 0, aim = 0, lp1 = 0, lp2 = 0;
    const k = 1 - Math.exp(-2 * Math.PI * v.cut / RATE);
    for (let i = 0; i < n; i++) {
      const p = i / n;
      if (i % 700 === 0) aim = (r() * 2 - 1) * v.wob;
      drift += (aim - drift) * 0.004;
      const slide = v.slide ? Math.sin(p * Math.PI * 5) * v.slide * 0.5 : 0;
      phase += v.f * (1 + (v.bend - 1) * p + drift + slide) / RATE;
      if (phase >= 1) { phase -= 1; amp = r() < 0.07 ? 0.15 : 0.5 + r() * 0.5; }
      // Each cycle is one slap of the lips, then a short ring.
      const slap = Math.exp(-v.buzz * phase) * Math.sin(phase * Math.PI * 6);
      const air = (r() * 2 - 1) * v.air * (0.35 + Math.exp(-6 * phase));
      const envelope = Math.min(1, p * 28) * Math.min(1, (1 - p) * 7) * (1 - p * 0.35);
      const x = Math.tanh((slap * amp * 2.4 + air) * envelope * 1.4);
      lp1 += (x - lp1) * k; lp2 += (lp1 - lp2) * k;
      out[i] = lp2;
    }
  } else {
    let lp = 0, hp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / RATE, p = i / n;
      let env, cut;
      if (kind === 'cough') {
        env = [0, 0.38].reduce((s, at) => s + (t >= at ? Math.exp(-(t - at) * 16) : 0), 0); cut = 1900;
      } else {
        const breath = (t % 3.2) / 3.2;
        const inhale = breath < 0.45 ? Math.sin(breath / 0.45 * Math.PI) : 0;
        const exhale = breath > 0.55 ? Math.sin((breath - 0.55) / 0.45 * Math.PI) * 0.3 : 0;
        const rattle = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(Math.PI * 27 * t)), 3);
        env = inhale * rattle + exhale; cut = inhale ? 520 : 900;
      }
      lp += ((r() * 2 - 1) - lp) * (1 - Math.exp(-2 * Math.PI * cut / RATE));
      hp += (lp - hp) * 0.02;
      out[i] = (lp - hp) * env * Math.min(1, (1 - p) * 20) * 2.4;
    }
  }
  let peak = 0;
  for (const x of out) peak = Math.max(peak, Math.abs(x));
  if (peak) for (let i = 0; i < n; i++) out[i] /= peak;
  return out;
}

let ctx, source;

/** Plays one event. Call it from a tap: browsers block sound otherwise. */
export function play(event) {
  try { source?.stop(); } catch { /* it had already ended */ }
  if (!event.seconds) return;
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
  const data = samples(event.kind === 'snore' ? 'snoring' : 'fart', event.name.replace('The ', ''), event.seconds);
  const buffer = ctx.createBuffer(1, data.length, RATE), gain = ctx.createGain();
  buffer.copyToChannel(data, 0);
  gain.gain.value = event.kind === 'snore' ? 0.3 : 0.2 + event.height / 180;
  source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(gain).connect(ctx.destination);
  source.start();
}
