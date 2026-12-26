// The first scene of PulseClass's own page: one watch becomes a tile on the gym TV as you scroll.
// Copied from pulseclass-enyn.onrender.com/about (about.html, about.js, scenes.js, sim.js, zones.js).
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

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** How far p is from a to b, eased at both ends. */
const part = (p, a, b) => { const x = clamp((p - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const put = (el, x, y, scale, opacity) => {
  el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  if (opacity != null) el.style.opacity = opacity;
};

/** Where an element sits inside `stage`, leaving out any transform on it. */
function spot(el, stage) {
  let x = 0, y = 0;
  const w = el.offsetWidth, h = el.offsetHeight;
  for (let e = el; e && e !== stage; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  return { x: x + w / 2, y: y + h / 2, w, h };
}

const HTML = `<p class="cap" data-id="capWrist">It starts on one wrist.</p><p class="cap" data-id="capRoom">Then the whole room is on the board.</p><div class="tv" data-id="tv" role="img" aria-label="Preview of the gym TV: twelve simulated athletes, each with live heart rate, zone and effort points, ranked by effort"><div class="tv-head"><span class="tv-name"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg> 6 AM HIIT</span><span class="tv-live"><span class="dot on"></span> <b>12</b> live</span><span class="tv-left"><b data-id="pvClock">26:40</b> left</span><span class="tv-join">Join <b>CYCLE1</b></span></div><div class="tv-grid" data-id="pvGrid"></div></div><div class="wt" data-id="watch" aria-hidden="true"><span class="wt-strap"></span><div class="wt-case"><div class="wt-face"><span class="wt-time" data-id="wTime">3:20</span><span class="wt-bpm"><b data-id="wBpm">152</b><svg data-id="wHeart" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg></span><span class="wt-zone" data-id="wZone">Z4 Threshold</span><span class="wt-pts"><b data-id="wPts">34</b> PTS</span><span class="wt-rank"><i></i><span data-id="wRank">2nd of 12</span></span></div></div></div>`;

export function mount(stage, { again }) {
stage.insertAdjacentHTML('beforeend', HTML);
const parts = {}; for (const e of stage.querySelectorAll('[data-id]')) parts[e.dataset.id] = e;
const $ = id => parts[id];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let flying = false, stale = true, seen = true;
const reranked = () => { stale = true; again(); };
const copy = stage.querySelector('.wrist-copy'), watch = $('watch'), strap = watch.querySelector('.wt-strap'), tv = $('tv'), grid = $('pvGrid'), head = tv.querySelector('.tv-head');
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
const SIM_NAMES = ['Ava', 'Ben', 'Chloe', 'Diego', 'Emma', 'Finn', 'Grace', 'Hiro', 'Isla', 'Jack',  'Kai', 'Lena', 'Maya', 'Noah', 'Omar', 'Priya', 'Quinn', 'Ruby', 'Sam', 'Theo'];
const people = SIM_NAMES.slice(0, 12).map(name => ({ name, sim: simAthlete({ rand }), points: 0, history: [] }));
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
let ranked = '';
function rerank() {
  // Tiles stay put while the watch is flying into its place on the board (scenes.js).
  if (flying) return;
  // Like the TV: ranked by % of max, re-sorted every few seconds so tiles don't jump on every beat.
  order = [...people].sort((a, b) => b.zone.pct - a.zone.pct);
  const now = order.map(p => p.name).join();
  if (now === ranked) return;
  ranked = now;
  $('pvGrid').replaceChildren(...order.map(p => tvTiles.get(p)));
  reranked();
}

// The athlete wearing the watch and holding the phone: one of the class's harder workers.
const me = [...people].sort((a, b) => b.points - a.points)[1];
tvTiles.get(me).classList.add('me');
function render() {
  order.forEach((p, i) => paint(tvTiles.get(p), p, i + 1));
  const left = Math.max(0, CLASS_SEC - sec);
  $('pvClock').textContent = clock(left);
  const rank = order.indexOf(me) + 1;
  const byPoints = [...people].sort((a, b) => b.points - a.points).indexOf(me) + 1;
  $('wTime').textContent = clock(sec);
  $('wBpm').textContent = me.bpm;
  $('wZone').textContent = `Z${me.zone.zone} ${me.zone.name}`;
  $('watch').style.setProperty('--wz', me.zone.color);
  $('watch').style.setProperty('--beat', `${60 / me.bpm}s`);
  $('wPts').textContent = Math.floor(me.points);
  $('wRank').textContent = `${ordinal(rank)} of ${people.length}`;
}

rerank();
render();
const beatTimer = setInterval(() => {
  if (document.hidden || !seen) return;
  step();
  if (sec % 4 === 0) rerank();
  render();
}, 1000);

let W, H, start, home, tiles, frame;
const scene = {
    measure() {
      W = stage.clientWidth; H = stage.clientHeight;
      const w = watch.offsetHeight;
      // At the top of the page the watch waits under the words, partly below the edge.
      start = Math.max(copy.offsetTop + copy.offsetHeight + 34 + w / 2, H * .72) - H / 2;
      frame = spot(tv, stage);
      tiles = [...grid.children].map((el, i) => {
        const s = spot(el, stage), dx = s.x - frame.x, dy = s.y - frame.y;
        const far = Math.hypot(dx / frame.w, dy / frame.h) || .1;
        return { el, me: el.classList.contains('me'), dx: dx * 1.5 + (dx < 0 ? -1 : 1) * W * .22, dy: dy * 1.2 + (dy < 0 ? -1 : 1) * H * .2, wait: far * .16, s };
      });
      const me = tiles.find(t => t.me).s;
      home = { x: me.x - W / 2, y: me.y - H / 2, scale: me.h / w };
    },
    draw(p) {
      flying = p > .27 && p < .86;
      const away = part(p, .01, .13);
      copy.style.opacity = 1 - away;
      copy.style.transform = `translate3d(0, ${-away * 70}px, 0)`;
      copy.style.visibility = away === 1 ? 'hidden' : '';

      const rise = part(p, 0, .17), fly = part(p, .32, .54), land = part(p, .485, .53);
      put(watch, home.x * fly, mix(mix(start, H * .05, rise), home.y, fly), mix(mix(1, 1.12, rise), home.scale, fly), 1 - land);
      watch.style.visibility = land === 1 ? 'hidden' : '';
      strap.style.opacity = 1 - part(p, .3, .42);

      $('capWrist').style.opacity = part(p, .13, .2) * (1 - part(p, .31, .38));
      $('capRoom').style.opacity = part(p, .68, .78);

      const on = part(p, .32, .44);
      tv.style.opacity = on;
      head.style.opacity = part(p, .4, .5);
      for (const t of tiles) {
        if (t.me) { put(t.el, 0, 0, 1, land); continue; }
        const k = part(p, .4 + t.wait, .6 + t.wait);
        put(t.el, t.dx * (1 - k), t.dy * (1 - k), mix(.35, 1, k), clamp(k * 1.6));
      }
    },
};
const eye = new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; }); eye.observe(stage);
const sizes = new ResizeObserver(reranked); sizes.observe(stage); document.fonts?.ready.then(reranked);
return {
  draw(p) { if (calm) return; if (stale) { stale = false; scene.measure(); } scene.draw(p); },
  stop() { clearInterval(beatTimer); eye.disconnect(); sizes.disconnect(); },
};
}
