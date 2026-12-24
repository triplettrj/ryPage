/* By hand, or by MorningBird. Both pictures are points of light on a plain canvas. On the left a person takes one record
   at a time from a pile that grows faster than they can clear it. On the right the same records stream in from every side
   and settle into the bird, which fills out. They start when they come into view, and only draw while they can be seen. */
race: {
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 700;
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x)) * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const TINTS = ['#ffffff', '#d3f8dd', '#b4efc4', '#7fce96'];
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const probe = document.createElement('canvas').getContext('2d');
if (!probe) break race;      // no canvas here: the captions still say it
const sample = (shape, n, w, h) => { const out = []; while (out.length < n) { const x = rnd() * w, y = rnd() * h; if (probe.isPointInPath(shape, x, y)) out.push([x, y, rnd(), rnd() * 6.3]); } return out; };

function stage(id) {
  const box = document.querySelector(`#${id} .stage`), canvas = box.querySelector('canvas'), pen = canvas.getContext('2d');
  return { box, canvas, pen, now: $(id + 'Now'), W: 0 };
}
const L = stage('hand'), R = stage('auto');
function fit(s) { const dpr = Math.min(devicePixelRatio || 1, 2), w = s.box.clientWidth, h = s.box.clientHeight; if (s.canvas.width !== Math.round(w * dpr)) { s.canvas.width = Math.round(w * dpr); s.canvas.height = Math.round(h * dpr); } s.dpr = dpr; s.W = w; s.unit = h / 100; }      // everything is drawn on a grid 160 wide and 100 high

/* ---- The person: a round head, shoulders, and two arms that bend at the elbow ---- */
const bust = new Path2D('M62 90C62 80 58 70 60 63C62 58.5 68 57.5 73 55C75.5 53.5 76 52 76 47L84 47C84 52 84.5 53.5 87 55C92 57.5 98 58.5 100 63C102 70 98 80 98 90z'), headShape = new Path2D('M12 1C19 1 21.5 6 21 11C22.8 10.5 23 15 20.5 15.5C19.5 20 16 23.5 12 23.5C8 23.5 4.5 20 3.5 15.5C1 15 1.2 10.5 3 11C2.5 6 5 1 12 1z');
const body = sample(bust, small ? 700 : 1400, 160, 100), head = sample(headShape, small ? 420 : 800, 24, 24), arms = [0, 1].map(() => Array.from({ length: small ? 300 : 560 }, () => [rnd() * 2, rnd() * 2 - 1, rnd(), rnd() * 6.3]));
const DESK = 88, BAR = 3.1, PILES = [44, 30, 16], TURN = 1.55, RUSH = .62, LONG = 11;      // seconds per record cleared, seconds between new ones, length of the whole picture
const spot = i => { const pile = Math.floor(i / 13) % 3; return [PILES[pile] + (i * 7 % 5 - 2) * .5, DESK - 2.5 - (i % 13) * BAR]; };
const doneSpot = i => [118 + (i * 3 % 4 - 1.5) * .4, DESK - 2.5 - i * BAR];
function record(pen, x, y, tint, light = 1, tilt = 0) {
  pen.save(); pen.translate(x, y); pen.rotate(tilt); pen.globalAlpha = light; pen.fillStyle = tint; pen.beginPath(); pen.roundRect(-5.5, -.85, 11, 1.7, .85); pen.fill(); pen.globalAlpha = light * .16; pen.beginPath(); pen.roundRect(-6.3, -1.65, 12.6, 3.3, 1.65); pen.fill(); pen.restore();
}
function person(t) {
  const { pen, W, unit, dpr } = L; if (!W) return;
  const px = 1 / unit, off = (W - 160 * unit) / 2;
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, 100 * unit); pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * off, 0);
  const work = Math.min(t, LONG), turns = Math.floor(work / TURN), k = work / TURN - turns, busy = t < LONG;
  const came = Math.floor(work / RUSH) + 5, left = Math.max(0, came - turns - (k > .22 && busy ? 1 : 0));
  /* the desk */
  pen.fillStyle = 'rgb(180 239 196 / .5)'; for (let x = 4; x < 157; x += 1.7) pen.fillRect(x, DESK, px * 1.3, px * 1.3);
  /* the piles, and what is still falling onto them */
  for (let i = 0; i < left; i++) { const [x, y] = spot(i); record(pen, x, y, TINTS[i * 5 % 4], .85, (i * 11 % 7 - 3) * .02); }
  if (busy) for (let i = 0; i < 4; i++) {
    const u = 1 - (((i + 1) * RUSH - work % RUSH) / (4 * RUSH)), [x, y] = spot(left + i), from = [[-6, 14], [22, -8], [60, -8], [-6, 46]][(came + i) % 4], e = u * u;
    record(pen, mix(from[0], x, u), mix(from[1], y, e), TINTS[(left + i) * 5 % 4], clamp(u * 4) * .95, (1 - u) * (i % 2 ? 1.2 : -1.4));
  }
  for (let i = 0; i < turns; i++) { const [x, y] = doneSpot(i); record(pen, x, y, TINTS[i * 5 % 4], .6); }
  /* where the hands are: take one, look at it, set it down on the other side */
  const pile = spot(Math.max(0, left)), take = [pile[0] + 5, pile[1] - 1], look = [74, 76], put = doneSpot(turns), wipe = busy && turns % 4 === 3;
  const lx = k < .22 ? [mix(look[0], take[0], ease(k / .22)), mix(look[1], take[1], ease(k / .22))] : [mix(take[0], look[0], ease((k - .22) / .26)), mix(take[1], look[1], ease((k - .22) / .26))];
  const rest = [93, 83], reach = [put[0] - 5, put[1] - 1], rx = k < .62 ? [mix(rest[0], 82, ease((k - .4) / .2)), mix(rest[1], 76, ease((k - .4) / .2))] : k < .84 ? [mix(82, reach[0], ease((k - .62) / .22)), mix(76, reach[1], ease((k - .62) / .22))] : [mix(reach[0], rest[0], ease((k - .84) / .16)), mix(reach[1], rest[1], ease((k - .84) / .16))];
  const brow = wipe && k < .4 ? Math.sin(Math.PI * k / .4) : 0; rx[0] = mix(rx[0], 89, brow); rx[1] = mix(rx[1], 31, brow);      // now and then, a hand to the forehead
  const hands = busy ? [lx, rx] : [[70, 85], [90, 85]];
  const turnHead = busy ? (k < .3 ? -1 : k < .6 ? 0 : 1) : 0, was = busy ? (k < .3 ? 1 : k < .6 ? -1 : 0) : 0, look_ = mix(was, turnHead, ease((k < .3 ? k : k < .6 ? k - .3 : k - .6) / .16)), breath = Math.sin(t * 2) * .35;
  const dot = (x, y, a, r, light = 1) => { const s = px * (1.15 + .75 * a); pen.globalAlpha = light * (.5 + .5 * a) * (.72 + .28 * Math.sin(t * 2.2 + r)); pen.fillRect(x, y, s, s); };
  pen.fillStyle = '#a5e8b8';
  for (const [x, y, a, r] of body) if (y < DESK) dot(x + look_ * .5 * (90 - y) / 40, y + breath * (90 - y) / 40, a, r, .74);
  pen.fillStyle = '#e6fcec';
  for (const [x, y, a, r] of head) dot(68 + x + look_ * 2.6, 23.5 + y * 1.08 + breath + Math.abs(look_) * .9, a, r, y + Math.abs(x - 12) * .35 < 8.5 ? 1 : .66);      // hair brighter than the face
  /* the arms: shoulder, elbow, hand */
  arms.forEach((points, side) => {
    const s = side ? [97, 62] : [63, 62], h = hands[side], dx = h[0] - s[0], dy = h[1] - s[1], far = Math.min(43, Math.hypot(dx, dy)), out = clamp((side ? dx : -dx) / 12), a = mix(21.7, Math.min(21.7, far * .54), out), up = Math.atan2(dy, dx), bend = Math.acos(clamp(far / 2 / a)), way = up + (side ? -bend : bend), el = [s[0] + Math.cos(way) * a, s[1] + Math.sin(way) * a], end = [s[0] + Math.cos(up) * far, s[1] + Math.sin(up) * far];
    if (side && brow) { el[0] = mix(el[0], 110, brow); el[1] = mix(el[1], 48, brow); }
    pen.fillStyle = '#f0fff4';
    for (const [u, v, b, r] of points) { const [p, q, f] = u < 1 ? [s, el, u] : [el, end, u - 1], ang = Math.atan2(q[1] - p[1], q[0] - p[0]), w = v * mix(3.7, 2.5, u / 2); dot(mix(p[0], q[0], f) - Math.sin(ang) * w, mix(p[1], q[1], f) + Math.cos(ang) * w, b, r); }
    for (const [u, v, b, r] of points.slice(0, points.length / 5)) dot(end[0] + Math.cos(u * 3.1416) * Math.sqrt(Math.abs(v)) * 2.9, end[1] + Math.sin(u * 3.1416) * Math.sqrt(Math.abs(v)) * 2.9, b, r, 1.1); hands[side] = end;
  });
  pen.globalAlpha = 1;
  if (busy && k > .22 && k < .84) { const [x, y] = k < .55 ? hands[0] : hands[1]; record(pen, x + (k < .55 ? 2 : -2), y - 2, '#ffffff', 1, k < .55 ? -.12 : .08); }
}

/* ---- The bird: every point flies in from the edges and takes its place ---- */
const GATHER = 3, flock = sample(new Path2D(BIRD), small ? 1700 : 3400, 100, 100).map(([x, y, a, r]) => { const side = rnd() * 6.3, out = 95 + rnd() * 30; return { x: x - 50, y: y - 56, a, r, sx: Math.cos(side) * out, sy: Math.sin(side) * out * .75, late: rnd() ** 1.3 * (GATHER - 1.3), spin: .5 + rnd() * .7 }; });
const SMALL = .72;
function bird(t) {
  const { pen, W, unit, dpr } = R; if (!W) return;
  const px = 1 / unit, full = ease((t - 1.6) / 1.9), glow = full + .55 * Math.exp(-(((t - GATHER - .35) / .4) ** 2)), breath = Math.sin(t * 1.2) * .012;
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, 100 * unit); pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * W / 2, dpr * unit * 53);
  const shine = pen.createRadialGradient(0, 5, 0, 0, 5, 19); shine.addColorStop(0, `rgba(180,239,196,${.3 * glow})`); shine.addColorStop(1, 'rgba(180,239,196,0)'); pen.fillStyle = shine; pen.fillRect(-24, -22, 48, 48);
  pen.globalCompositeOperation = 'lighter';
  for (const p of flock) {
    const u = clamp((t - p.late) / 1.3); if (u <= 0) continue;
    const e = 1 - (1 - u) ** 3, low = clamp((p.y + 30) / 20), tx = p.x * SMALL * (1 - low * (.3 - .3 * full - breath)), ty = p.y * SMALL, way = (1 - e) * p.spin, c = Math.cos(way), s = Math.sin(way), X = mix(p.sx, tx, e), Y = mix(p.sy, ty, e), belly = clamp(1 - Math.hypot(p.x, p.y - 5) / 27);
    pen.fillStyle = p.r > 3 ? '#a9ecbc' : '#eafdef'; pen.globalAlpha = Math.min(1, (.36 + .42 * p.a * (.6 + .4 * Math.sin(t * 2 + p.r)) + .5 * belly * glow) * clamp(u * 5) * (u < 1 ? 1.25 : 1));
    const size = px * (1.05 + .6 * p.a); pen.fillRect(X * c - Y * s, X * s + Y * c, size, size);
  }
  /* and it goes on by itself: now and then another light glides in */
  for (let i = 0; i < 5; i++) {
    const age = t - GATHER - i * .8; if (age < 0) continue;
    const n = Math.floor(age / 4), u = age / 4 - n, e = u * u * (3 - 2 * u), a = (n * 5 + i) * 2.4, x = Math.cos(a) * 92 * (1 - e), y = Math.sin(a) * 60 * (1 - e) + 3 * e;
    for (let q = 0; q < 7; q++) { const f = Math.max(0, u - q * .012), g = f * f * (3 - 2 * f); pen.globalAlpha = clamp(u * 6) * clamp((1 - u) * 8) * (1 - q / 7) * .9; pen.fillStyle = '#eafdef'; const z = px * (3.4 - q * .35); pen.fillRect(Math.cos(a) * 92 * (1 - g) - z / 2, Math.sin(a) * 60 * (1 - g) + 3 * g - z / 2, z, z); }
  }
  pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
}

/* ---- Running it. Each picture has its own clock, which starts once thread.js has let it show ---- */
let last = 0, seen = false, paused = false, ticking = false;
const DONE = LONG + 5.2; L.t = R.t = still ? DONE : 0;
const say = (s, text) => { if (s.now.textContent !== text) s.now.textContent = text; };
const ready = s => !document.documentElement.classList.contains('reveals') || s.box.parentNode.classList.contains('shown');
function show() {
  person(L.t); bird(R.t);
  say(L, L.t < 2.5 ? 'One record at a time' : L.t < LONG ? 'More coming in than going out' : 'Still a pile to get through');
  say(R, R.t < GATHER ? 'Coming in from every system' : 'All in one place');
}
const size = () => { fit(L); fit(R); show(); };
function frame(time) {
  if (!seen || paused || document.hidden) { ticking = false; last = 0; return; }
  requestAnimationFrame(frame); const dt = Math.min(.05, last ? (time - last) / 1000 : .016); last = time;
  for (const s of [L, R]) if (ready(s)) s.t += dt;
  show();
}
const go = () => { if (!ticking && seen && !paused && !still) { ticking = true; requestAnimationFrame(frame); } };
if (still) $('replay').hidden = true;
$('replay').onclick = () => { L.t = R.t = 0; show(); go(); };
new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; go(); }, { threshold: .05 }).observe(document.querySelector('.pair'));
document.addEventListener('visibilitychange', go);
document.addEventListener('motion', e => { paused = !e.detail; if (paused) { for (const s of [L, R]) if (s.t < GATHER + 1) s.t = DONE; show(); } go(); });
for (const s of [L, R]) new ResizeObserver(size).observe(s.box);
size();
}
