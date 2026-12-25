// PulseClass's live board, phone and watch, all showing the same simulated class. One second here is one second in the class.
// Copied from the PulseClass repo's public/ (about.html, about.js, sim.js, zones.js).
// Heart rate zones as % of max HR. Shared by the athlete app and dashboard.
const ZONES = [
  { zone: 0, name: 'Rest',      min: 0,  color: 'var(--z0)' },
  { zone: 1, name: 'Warm-up',   min: 50, color: 'var(--z1)' },
  { zone: 2, name: 'Easy',      min: 60, color: 'var(--z2)' },
  { zone: 3, name: 'Aerobic',   min: 70, color: 'var(--z3)' },
  { zone: 4, name: 'Threshold', min: 80, color: 'var(--z4)' },
  { zone: 5, name: 'Max',       min: 90, color: 'var(--z5)' },
];

const zoneFor = (bpm, maxHr) => zoneForPct(Math.round((bpm / maxHr) * 100));

function zoneForPct(pct) {
  let z = ZONES[0];
  for (const candidate of ZONES) if (pct >= candidate.min) z = candidate;
  return { ...z, pct };
}

/**
 * One simulated athlete. step() moves their heart rate on by one second:
 * toward `effort` (the class's target, as a fraction of max HR) when given,
 * otherwise toward a target that jumps now and then.
 */
function simAthlete({ age, rand = Math.random } = {}) {
  const years = age ?? 20 + Math.floor(rand() * 35);
  const maxHr = 220 - years;
  // Some people push harder than the class, some ease off.
  const drive = (rand() - 0.5) * 0.16;
  let bpm = 65 + rand() * 20;
  let target = bpm;
  return {
    maxHr,
    get bpm() { return Math.round(bpm); },
    step(effort = null) {
      if (effort == null) {
        if (rand() < 0.04) target = maxHr * (0.5 + rand() * 0.45);
      } else {
        target = maxHr * Math.min(0.97, Math.max(0.4, effort + drive));
      }
      bpm += (target - bpm) * 0.07 + (rand() - 0.5) * 3;
      return Math.round(bpm);
    },
  };
}

/**
 * A HIIT class, as the target fraction of max HR `sec` seconds in: a 3-minute
 * warm-up, then rounds of 40 s work and 20 s rest that get harder over 4 rounds.
 */
function hiitEffort(sec) {
  const WARM_UP = 180;
  if (sec < WARM_UP) return 0.55 + 0.12 * (sec / WARM_UP);
  const into = sec - WARM_UP;
  const round = Math.floor(into / 60);
  return into % 60 < 40 ? 0.83 + 0.025 * (round % 4) : 0.66;
}

export function mount(tv, { wear }) {
tv.innerHTML = `<div class="screen"><div class="screen-head"><span class="screen-title"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>6 AM HIIT</span><span class="screen-stats"><span class="dot on"></span> <b data-id="pvLive">8</b> live <b class="pv-clock" data-id="pvClock">26:40</b> left</span><span class="screen-join">Join <b>CYCLE1</b></span></div><div class="pv-grid" data-id="pvGrid"></div></div>`;
wear.innerHTML = `<div class="pc-phone" aria-hidden="true"><div class="phone-in"><div class="ph-class">6 AM HIIT · <span class="ph-run">points counting</span></div><div class="ph-bpm" data-id="phBpm">148</div><div class="ph-unit">BPM · <span data-id="phPct">82</span>% of max</div><div class="ph-zone" data-id="phZone">Zone 4 · Threshold</div><div class="ph-bar"><span data-id="phBar"></span></div><div class="ph-rows"><div class="ph-row"><span>Effort points</span><b data-id="phPts">34</b></div><div class="ph-row"><span>Class rank</span><b data-id="phRank">2nd of 8</b></div></div></div></div><div class="pc-watch" aria-hidden="true"><div class="watch-face"><div class="watch-time" data-id="wTime">3:20</div><div class="watch-bpm"><span data-id="wBpm">152</span><small>BPM</small></div><div class="watch-zone" data-id="wZone">Zone 4 · Threshold</div><div class="watch-pts"><span data-id="wPts">34</span> pts · <span data-id="wRank">2nd</span></div></div></div>`;
const parts = {}; for (const e of [...tv.querySelectorAll('[data-id]'), ...wear.querySelectorAll('[data-id]')]) parts[e.dataset.id] = e;
const $ = id => parts[id];
let seen = true; const eye = new IntersectionObserver(l => { for (const e of l) e.target.seen = e.isIntersecting; seen = tv.seen || wear.seen; }); eye.observe(tv); eye.observe(wear);
const POINTS_PER_MIN = [0, 1, 2, 3, 4, 5]; // as on the server
const CLASS_SEC = 30 * 60;
const ordinal = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
const clock = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

// ---------- preview ----------

// A seeded random source, so the preview looks the same on every visit.
function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

const rand = seeded(7);
const PREVIEW_NAMES = ['Ava', 'Ben', 'Chloe', 'Diego', 'Emma', 'Hiro', 'Maya', 'Noah'];
const people = PREVIEW_NAMES.map(name => ({ name, sim: simAthlete({ rand }), points: 0, history: [] }));
let sec = 0;

function step() {
  sec += 1;
  const effort = hiitEffort(sec);
  for (const p of people) {
    p.bpm = p.sim.step(effort);
    p.zone = zoneFor(p.bpm, p.sim.maxHr);
    p.points += POINTS_PER_MIN[p.zone.zone] / 60;
    if (sec % 5 === 0) {
      p.history.push(p.bpm);
      if (p.history.length > 40) p.history.shift();
    }
  }
}
// Start a few minutes into the class, past the warm-up.
for (let i = 0; i < 260; i++) step();

function tile(p, { rank, spark } = {}) {
  const el = document.createElement('div');
  el.className = 'pv-tile';
  el.innerHTML = `
    <div class="pv-top">${rank ? '<span class="pv-rank"></span>' : ''}<span class="pv-name"></span></div>
    <div class="pv-big"><span class="pv-bpm"></span><span class="pv-pct"></span></div>
    <div class="pv-bar"><span></span></div>
    ${spark ? '<svg viewBox="0 0 100 22" preserveAspectRatio="none"><path/></svg>' : ''}
    <div class="pv-meta"><span class="pv-zone"></span><span class="pv-pts"></span></div>`;
  el.querySelector('.pv-name').textContent = p.name;
  return el;
}

function paint(el, p, rank) {
  el.style.setProperty('--zc', p.zone.color);
  if (rank) el.querySelector('.pv-rank').textContent = rank;
  el.querySelector('.pv-bpm').textContent = p.bpm;
  el.querySelector('.pv-pct').textContent = `${p.zone.pct}%`;
  el.querySelector('.pv-bar span').style.width = `${Math.min(100, Math.max(0, (p.zone.pct - 40) / 60 * 100))}%`;
  el.querySelector('.pv-zone').textContent = p.zone.name;
  el.querySelector('.pv-pts').textContent = `${Math.floor(p.points)} pts`;
  const path = el.querySelector('svg path');
  if (path && p.history.length > 1) {
    const lo = 60, hi = 200;
    const pts = p.history.map((b, i) => `${(i / (p.history.length - 1)) * 100},${22 - ((b - lo) / (hi - lo)) * 20}`);
    path.setAttribute('d', `M${pts.join('L')}`);
  }
}

const tvTiles = new Map(people.map(p => [p, tile(p, { rank: true })]));

let order = [];
function rerank() {
  // Like the TV: ranked by % of max, re-sorted every few seconds so tiles don't jump on every beat.
  order = [...people].sort((a, b) => b.zone.pct - a.zone.pct);
  $('pvGrid').replaceChildren(...order.map(p => tvTiles.get(p)));
}

// The athlete wearing the watch and holding the phone: one of the class's harder workers.
const me = [...people].sort((a, b) => b.points - a.points)[1];
function render() {
  order.forEach((p, i) => paint(tvTiles.get(p), p, i + 1));
  const left = Math.max(0, CLASS_SEC - sec);
  $('pvClock').textContent = clock(left);
  const rank = order.indexOf(me) + 1;
  const byPoints = [...people].sort((a, b) => b.points - a.points).indexOf(me) + 1;
  $('wTime').textContent = clock(sec);
  $('wBpm').textContent = me.bpm;
  $('wZone').textContent = `Zone ${me.zone.zone} · ${me.zone.name}`;
  $('wZone').style.setProperty('--wz', me.zone.color);
  $('wPts').textContent = Math.floor(me.points);
  $('wRank').textContent = ordinal(rank);
  const phone = wear.querySelector('.phone-in');
  phone.style.setProperty('--pz', me.zone.color);
  $('phBpm').textContent = me.bpm;
  $('phPct').textContent = me.zone.pct;
  $('phZone').textContent = `Zone ${me.zone.zone} · ${me.zone.name}`;
  $('phBar').style.width = `${Math.min(100, me.zone.pct)}%`;
  $('phPts').textContent = Math.floor(me.points);
  $('phRank').textContent = `${ordinal(byPoints)} of ${people.length}`;
}

rerank();
render();
const beat = setInterval(() => {
  if (document.hidden || !seen) return;
  step();
  if (sec % 4 === 0) rerank();
  render();
}, 1000);
return { stop() { clearInterval(beat); eye.disconnect(); } };
}
