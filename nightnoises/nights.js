// Sample nights and the "Why" statistics, ported from the iPhone app
// (NightStore.seedDemo, Models.swift and Analysis.swift).

export const KINDS = {
  fart: ['💨', 'Farts', 'fart', 'farts', '#8cd973', 'body'],
  snoring: ['😴', 'Snoring', 'snore', 'min snoring', '#9e8cff', 'body'],
  sleepTalk: ['💬', 'Sleep talking', 'sleep talk', 'sleep talks', '#59bfff', 'body'],
  cough: ['😷', 'Coughs', 'cough', 'coughs', '#ff8c73', 'body'],
  laugh: ['😂', 'Sleep laughing', 'laugh', 'laughs', '#ffd166', 'body'],
  crying: ['😢', 'Crying', 'cry', 'cries', '#bfbfbf', 'body'],
  gasp: ['😮‍💨', 'Gasps', 'gasp', 'gasps', '#bfbfbf', 'body'],
  sneeze: ['🤧', 'Sneezes', 'sneeze', 'sneezes', '#bfbfbf', 'body'],
  burp: ['🫧', 'Burps', 'burp', 'burps', '#bfbfbf', 'body'],
  hiccup: ['🫢', 'Hiccups', 'hiccup', 'hiccups', '#bfbfbf', 'body'],
  baby: ['👶', 'Baby', 'baby noise', 'baby noises', '#bfbfbf', 'room'],
  pet: ['🐶', 'Pets', 'pet noise', 'pet noises', '#bfbfbf', 'room'],
  toilet: ['🚽', 'Toilet flushes', 'flush', 'flushes', '#bfbfbf', 'room'],
  weather: ['⛈️', 'Thunder & rain', 'storm sound', 'storm sounds', '#bfbfbf', 'room'],
  outside: ['🚨', 'Sirens & traffic', 'outside noise', 'outside noises', '#bfbfbf', 'room'],
  household: ['🚪', 'Bumps & alarms', 'bump or alarm', 'bumps & alarms', '#bfbfbf', 'room'],
};
for (const k in KINDS) {
  const [emoji, title, one, many, color, group] = KINDS[k];
  KINDS[k] = { emoji, title, one, many, color, group };
}

export const TAGS = {
  beans: ['🫘', 'Beans & lentils', 'Food'], cruciferous: ['🥦', 'Broccoli & cabbage', 'Food'],
  onionGarlic: ['🧅', 'Onion & garlic', 'Food'], dairy: ['🧀', 'Dairy', 'Food'], spicy: ['🌶️', 'Spicy food', 'Food'],
  fried: ['🍟', 'Greasy food', 'Food'], redMeat: ['🥩', 'Red meat', 'Food'], sweetener: ['🍬', 'Sugar-free sweets', 'Food'],
  bigDinner: ['🍽️', 'Big dinner', 'Food'], fizzy: ['🥤', 'Fizzy drinks', 'Drinks'], alcohol: ['🍷', 'Alcohol', 'Drinks'],
  caffeine: ['☕️', 'Caffeine', 'Drinks'], workout: ['🏋️', 'Workout', 'Your day'], sick: ['🤒', 'Sick', 'Your day'],
  stress: ['😬', 'Stressed', 'Your day'],
};
for (const k in TAGS) TAGS[k] = { emoji: TAGS[k][0], title: TAGS[k][1], group: TAGS[k][2] };

export const BLOAT = ['Not at all', 'A bit puffy', 'Very puffy', 'Parade balloon'];
export const MOOD = ['Happy', 'Grumbly', 'Sore', 'Full mutiny'];
export const TRIPS = ['None yet', '1', '2', '3 or more'];

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
const between = (r, a, b) => a + (b - a) * r();
function poisson(lambda, r) {
  const l = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= r(); } while (p > l);
  return k - 1;
}

const HOUR = 3600e3;
const QUOTES = ['No, the purple one', 'I didn’t eat the last donut', 'Five more minutes', 'Tell the penguins I said hi',
  'That wasn’t me, that was the dog', 'Put it on the spreadsheet', 'Who moved my tacos'];

/** One made-up night. Beans and friends raise the fart rate by the amounts the app's own sample data uses. */
export function sleep({ start, hours, tags, lastMeal, change, pressure, rng: r, yours = false, off = [] }) {
  const end = start + hours * HOUR;
  const gap = lastMeal ? (start - lastMeal) / HOUR : null;
  const events = [];
  const add = (kind, count, lo = 1, hi = 3, late = false) => {
    if (off.includes(kind)) return;
    for (let i = 0; i < count; i++) {
      let f = r();
      if (late) f = Math.max(f, r());
      const duration = between(r, lo, hi);
      events.push({
        kind, duration, start: start + Math.min(f * hours * HOUR, hours * HOUR - duration * 1000 - 60e3),
        confidence: kind === 'fart' ? between(r, 0.8, 0.97) : between(r, 0.62, 0.97), peakDB: between(r, -52, -22),
      });
    }
  };
  const has = t => tags.includes(t);
  let rate = 0.25;
  if (has('beans')) rate += 0.55;
  if (has('cruciferous')) rate += 0.25;
  if (has('fizzy')) rate += 0.15;
  if (change < -2) rate += 0.25;
  if (gap !== null && gap < 1.5) rate += 0.2;
  const least = yours ? 1 : 0; // The visitor's night always has something to show.
  add('fart', Math.max(least, poisson(rate * hours, r)), 0.8, 5, true);
  add('snoring', 1 + Math.floor(r() * 4) + (has('alcohol') ? 3 : 0), 180, 1500);
  add('sleepTalk', Math.max(least, poisson(0.4, r)), 2, 8);
  add('cough', poisson(has('sick') ? 9 : 0.8, r));
  add('burp', poisson(has('fizzy') ? 1.2 : 0.2, r));
  add('pet', poisson(0.6, r));
  add('toilet', poisson(0.5, r), 1, 3, true);
  add('sneeze', poisson(0.3, r));
  add('laugh', poisson(0.15, r));
  add('outside', poisson(0.7, r));
  events.sort((a, b) => a.start - b.start);
  events.forEach((e, i) => {
    e.id = i;
    if (e.kind === 'sleepTalk') e.quote = QUOTES[Math.floor(r() * QUOTES.length)];
    if (e.kind === 'fart') e.rating = rating(e);
  });
  const loudness = [];
  for (let t = start; t <= end; t += 5 * 60e3) {
    const snoring = events.some(e => e.kind === 'snoring' && e.start <= t && t < e.start + e.duration * 1000);
    loudness.push([t, -64 + between(r, -3, 3) + (snoring ? 14 : 0)]);
  }
  return { start, end, tags, events, loudness, lastMeal, change, pressure, yours, kinds: Object.keys(KINDS).filter(k => !off.includes(k)) };
}

export function rating(e) {
  if (e.peakDB > -25) return 'Thunder';
  if (e.duration > 4) return 'Trombone';
  if (e.peakDB < -45) return 'Ninja';
  if (e.duration < 1.6) return 'Squeaker';
  return 'Classic';
}

export function sampleNights(seed, today = new Date()) {
  const r = makeRng(seed);
  const nights = [];
  const chances = { beans: 0.3, dairy: 0.35, alcohol: 0.3, spicy: 0.25, cruciferous: 0.2, fizzy: 0.25, caffeine: 0.5, workout: 0.3, sick: 0.08, fried: 0.25 };
  for (let i = 1; i <= 30; i++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i, 22, Math.floor(r() * 60));
    const start = day.getTime() + between(r, -1800e3, 5400e3);
    const tags = Object.keys(chances).filter(t => r() < chances[t]);
    const n = sleep({
      start, tags, hours: between(r, 6.2, 8.6), pressure: between(r, 1002, 1024), change: between(r, -5, 4),
      lastMeal: start - between(r, 0.5, 4.5) * HOUR, rng: r,
    });
    const bloat = (tags.includes('beans') ? 1.3 : 0) + (tags.includes('dairy') ? 0.8 : 0) + between(r, 0, 1.2);
    const grumble = (tags.includes('fried') ? 1.4 : 0) + (tags.includes('sick') ? 1 : 0) + between(r, 0, 1.2);
    n.gut = { bloating: Math.min(3, Math.floor(bloat)), mood: Math.min(3, Math.floor(grumble)), trips: Math.floor(r() * 3) };
    nights.push(n);
  }
  return nights; // newest first
}

// ---- Night summaries

export const hoursOf = n => (n.end - n.start) / HOUR;
export function value(n, kind) {
  const list = n.events.filter(e => e.kind === kind);
  return kind === 'snoring' ? Math.round(list.reduce((s, e) => s + e.duration, 0) / 60) : list.length;
}
export function headline(n) {
  const v = k => value(n, k);
  if (!n.events.length) return 'Silent Night';
  if (v('fart') >= 6) return 'The Brass Section';
  if (v('snoring') >= 90) return 'Chainsaw Night';
  if (v('sleepTalk') >= 3) return 'Late-Night Talk Show';
  if (v('cough') >= 8) return 'Cough Drop Night';
  if (v('fart') >= 3) return 'A Little Windy';
  if (v('snoring') >= 30) return 'Sawing Some Logs';
  if (v('sleepTalk') >= 1) return 'You Said Something';
  return 'A Pretty Quiet Night';
}
export const summary = n => Object.keys(KINDS).filter(k => value(n, k) > 0).slice(0, 5)
  .map(k => `${KINDS[k].emoji} ${value(n, k)}${k === 'snoring' ? 'm' : ''}`).join('  ') || 'Nothing heard';

export function moon(time) {
  let p = ((time - 947182440e3) / 86400e3 / 29.530588853) % 1;
  if (p < 0) p += 1;
  const i = Math.round(p * 8) % 8;
  return {
    lit: (1 - Math.cos(2 * Math.PI * p)) / 2, emoji: ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][i],
    name: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'][i],
  };
}

// ---- Why: permutation tests, bootstrap range, Benjamini–Hochberg

export const METRICS = {
  fart: { emoji: '💨', title: 'Farts', unit: 'farts', color: KINDS.fart.color },
  bloating: { emoji: '🎈', title: 'Bloating', unit: 'bloating', score: 'bloating', color: '#ffd166' },
  soreness: { emoji: '🌋', title: 'Sore gut', unit: 'gut trouble', score: 'mood', color: '#ffd166' },
  snoring: { emoji: '😴', title: 'Snoring', unit: 'snoring', color: KINDS.snoring.color },
  sleepTalk: { emoji: '💬', title: 'Sleep talking', unit: 'sleep talks', color: KINDS.sleepTalk.color },
  cough: { emoji: '😷', title: 'Coughs', unit: 'coughs', color: KINDS.cough.color },
};
export const metricValue = (n, m) => METRICS[m].score ? n.gut?.[METRICS[m].score] ?? null : n.kinds.includes(m) ? value(n, m) : null;
export const metricRate = (n, m) => {
  const v = metricValue(n, m);
  return v === null || METRICS[m].score ? v : v / Math.max(hoursOf(n), 0.5);
};
export const usable = (nights, m) => nights.filter(n => metricValue(n, m) !== null && (METRICS[m].score || hoursOf(n) >= 1));
export const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
export const fmt = x => x >= 10 ? x.toFixed(0) : x.toFixed(1);
const fmtP = p => p < 0.001 ? 'p\u00a0<\u00a00.001' : `p\u00a0=\u00a0${p.toFixed(p < 0.01 ? 3 : 2)}`;
const SHUFFLES = 4000;

function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
}
function permP(a, b, r) {
  const all = [...a, ...b], sum = all.reduce((s, x) => s + x, 0), gap = Math.abs(mean(a) - mean(b)) - 1e-12;
  let hits = 0;
  for (let s = 0; s < SHUFFLES; s++) {
    shuffle(all, r);
    let part = 0;
    for (let i = 0; i < a.length; i++) part += all[i];
    if (Math.abs(part / a.length - (sum - part) / b.length) >= gap) hits++;
  }
  return (hits + 1) / (SHUFFLES + 1);
}
function ratioRange(a, b, r) {
  const out = [], pick = x => { let s = 0; for (let i = 0; i < x.length; i++) s += x[Math.floor(r() * x.length)]; return s / x.length; };
  for (let i = 0; i < 2000; i++) { const y = pick(b); if (y > 0) out.push(pick(a) / y); }
  if (out.length < 1000) return null;
  out.sort((x, y) => x - y);
  return [out[Math.floor(out.length * 0.025)], out[Math.floor(out.length * 0.975)]];
}
function ranks(a) {
  const order = a.map((x, i) => [x, i]).sort((x, y) => x[0] - y[0]), out = [];
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j < order.length && order[j][0] === order[i][0]) j++;
    for (let k = i; k < j; k++) out[order[k][1]] = (i + j - 1) / 2;
    i = j;
  }
  return out;
}
function rankP(xs, ys, r) {
  const center = a => { const m = mean(a); return a.map(x => x - m); };
  const x = center(ranks(xs)), y = center(ranks(ys));
  const dot = () => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * y[i]; return Math.abs(s); };
  const seen = dot() - 1e-9;
  let hits = 0;
  for (let s = 0; s < SHUFFLES; s++) { shuffle(y, r); if (dot() >= seen) hits++; }
  return (hits + 1) / (SHUFFLES + 1);
}

export const EVIDENCE = { more: 'Need more nights', none: 'No clear link', hint: 'Hint', some: 'Likely link', strong: 'Strong link' };
const LEVEL = { more: 0, none: 1, hint: 2, some: 3, strong: 4 };

export function findings(all, m) {
  const nights = usable(all, m), { unit, score } = METRICS[m], out = [];
  const yesNo = (id, emoji, title, label, test) => {
    const a = nights.filter(test).map(n => metricRate(n, m)), b = nights.filter(n => !test(n)).map(n => metricRate(n, m));
    const counts = `${a.length} nights with, ${b.length} without`;
    if (a.length < 3 || b.length < 3) return out.push({ id, emoji, title, effect: 'Needs more nights to compare', detail: counts, evidence: 'more', strength: 0 });
    const r = makeRng(hash(id + m)), p = permP(a, b, r), x = mean(a), y = mean(b);
    let effect, detail = counts, strength;
    if (score) {
      strength = Math.abs(x - y);
      effect = strength < 0.15 ? `About the same on ${label}` : `${x > y ? 'More' : 'Less'} ${unit} after ${label}: ${x.toFixed(1)} vs ${y.toFixed(1)} out of 3`;
    } else if (x > 0 && y > 0) {
      const q = x / y;
      strength = Math.abs(Math.log(q));
      effect = Math.abs(q - 1) < 0.05 ? `About the same on ${label}` : q >= 1 ? `${fmt(q)}× more ${unit} per hour on ${label}`
        : `${fmt(1 / q)}× ${m === 'snoring' ? 'less' : 'fewer'} ${unit} per hour on ${label}`;
      const ci = ratioRange(a, b, r);
      if (ci) detail += ` · 95% range ${fmt(ci[0])}–${fmt(ci[1])}×`;
    } else {
      strength = x || y ? 3 : 0;
      effect = x ? `Only happens on ${label}` : y ? `Never happens on ${label}` : 'None either way';
    }
    out.push({ id, emoji, title, effect, detail: `${detail} · ${fmtP(p)}`, strength, p, up: x > y });
  };
  const number = (id, emoji, title, high, low, get) => {
    const pairs = nights.map(n => [get(n), metricRate(n, m)]).filter(q => q[0] != null);
    if (pairs.length < 8) return out.push({ id, emoji, title, evidence: 'more', effect: '', detail: '', strength: 0 });
    const p = rankP(pairs.map(q => q[0]), pairs.map(q => q[1]), makeRng(hash(id + m)));
    pairs.sort((a, b) => a[0] - b[0]);
    const half = Math.floor(pairs.length / 2), lo = mean(pairs.slice(0, half).map(q => q[1])), hi = mean(pairs.slice(-half).map(q => q[1]));
    const worse = hi > lo ? high : low, top = Math.max(hi, lo), bottom = Math.min(hi, lo);
    const same = score ? top - bottom < 0.15 : bottom > 0 && top / bottom < 1.05;
    const effect = !top ? 'None either way' : same ? 'About the same either way'
      : score ? `More ${unit} with ${worse}: ${top.toFixed(1)} vs ${bottom.toFixed(1)} out of 3`
        : bottom > 0 ? `${fmt(top / bottom)}× more ${unit} with ${worse}` : `Only with ${worse}`;
    out.push({ id, emoji, title, effect, detail: `${pairs.length} nights · ${fmtP(p)}`, p, strength: score ? top - bottom : bottom > 0 ? Math.log(top / bottom) : 3, up: hi > lo });
  };
  for (const t in TAGS) if (nights.some(n => n.tags.includes(t))) yesNo('tag.' + t, TAGS[t].emoji, TAGS[t].title, `${TAGS[t].title.toLowerCase()} nights`, n => n.tags.includes(t));
  yesNo('weekend', '🎉', 'Weekend nights', 'Friday and Saturday nights', n => [5, 6].includes(new Date(n.start - 6 * HOUR).getDay()));
  number('moon', '🌕', 'Moon phase', 'a fuller moon', 'a darker moon', n => moon((n.start + n.end) / 2).lit);
  number('pressure', '🌡️', 'Air pressure', 'higher air pressure', 'lower air pressure', n => n.pressure);
  number('change', '🌦️', 'Weather changing', 'rising pressure (clearing)', 'falling pressure (weather coming in)', n => n.change);
  number('meal', '🍴', 'Time since last meal', 'a longer gap after eating', 'eating close to bed', n => n.lastMeal ? (n.start - n.lastMeal) / HOUR : null);
  number('bedtime', '🛏️', 'Bedtime', 'a later bedtime', 'an earlier bedtime', n => {
    const d = new Date(n.start), h = d.getHours() + d.getMinutes() / 60;
    return h < 12 ? h + 6 : h - 18;
  });
  number('length', '⏱️', 'Night length', 'longer nights', 'shorter nights', hoursOf);

  const tested = out.filter(f => f.p != null).sort((a, b) => b.p - a.p);
  let floor = 1;
  tested.forEach((f, i) => {
    floor = Math.min(floor, f.p * tested.length / (tested.length - i));
    f.evidence = floor < 0.01 ? 'strong' : floor < 0.05 ? 'some' : floor < 0.2 ? 'hint' : 'none';
  });
  return out.sort((a, b) => LEVEL[b.evidence] - LEVEL[a.evidence] || b.strength - a.strength);
}

export function suspects(nights, look = findings) {
  const charges = {};
  for (const m of ['fart', 'bloating', 'soreness'])
    for (const f of look(nights, m)) {
      const t = f.id.slice(4);
      if (f.id.startsWith('tag.') && f.up && LEVEL[f.evidence] >= 2 && TAGS[t].group !== 'Your day')
        (charges[t] ??= []).push({ unit: METRICS[m].unit, evidence: f.evidence });
    }
  return Object.entries(charges).map(([tag, list]) => {
    list.sort((a, b) => LEVEL[b.evidence] - LEVEL[a.evidence]);
    return { tag, units: list.map(c => c.unit), evidence: list[0].evidence };
  }).sort((a, b) => LEVEL[b.evidence] - LEVEL[a.evidence] || b.units.length - a.units.length);
}
