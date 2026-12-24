/* By hand, or by MorningBird: the same job done two ways, on two plain canvases laid out alike. The same named cards come in
   on the left, someone deals with them in the middle, and they end up on the page on the right. By hand, a person made of
   points of light carries one card at a time while more land on the pile, so most of the page stays empty. By MorningBird,
   the cards turn into light, the light makes the bird, and the whole page fills in. */
race: {
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 700;
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => (x = clamp(x)) * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const KINDS = ['Bookings', 'Sales', 'Stock', 'Shifts', 'Bills'], TINTS = ['#b4efc4', '#e3fbe9', '#8fd9a5', '#cdf5d8', '#a2e4b5'];
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const probe = document.createElement('canvas').getContext('2d');
if (!probe) break race;      // no canvas here: the words still say it
const sample = (shape, n, w, h) => { const out = []; while (out.length < n) { const x = rnd() * w, y = rnd() * h; if (probe.isPointInPath(shape, x, y)) out.push([x, y, rnd(), rnd() * 6.3]); } return out; };

function stage(id) {
  const box = document.querySelector(`#${id} .stage`), canvas = box.querySelector('canvas'), pen = canvas.getContext('2d');
  return { box, canvas, pen, W: 0 };
}
const L = stage('hand'), R = stage('auto');
function fit(s) { const dpr = Math.min(devicePixelRatio || 1, 2), w = s.box.clientWidth, h = s.box.clientHeight; if (s.canvas.width !== Math.round(w * dpr)) { s.canvas.width = Math.round(w * dpr); s.canvas.height = Math.round(h * dpr); } s.dpr = dpr; s.W = w; s.unit = h / 100; }      // everything is drawn on a grid 160 wide and 100 high

/* ---- The person: a round head, shoulders, and two arms that bend at the elbow ---- */
const bust = new Path2D('M62 90C62 80 58 70 60 63C62 58.5 68 57.5 73 55C75.5 53.5 76 52 76 47L84 47C84 52 84.5 53.5 87 55C92 57.5 98 58.5 100 63C102 70 98 80 98 90z'), headShape = new Path2D('M12 1C19 1 21.5 6 21 11C22.8 10.5 23 15 20.5 15.5C19.5 20 16 23.5 12 23.5C8 23.5 4.5 20 3.5 15.5C1 15 1.2 10.5 3 11C2.5 6 5 1 12 1z');
const body = sample(bust, small ? 700 : 1400, 160, 100), head = sample(headShape, small ? 420 : 800, 24, 24), arms = [0, 1].map(() => Array.from({ length: small ? 300 : 560 }, () => [rnd() * 2, rnd() * 2 - 1, rnd(), rnd() * 6.3]));

/* ---- What both pictures share: the cards, and the page they should end up on ---- */
const DESK = 88, CARD = 29, TALL = 7.4, PAGE = { x: 119, y: 27, w: 38, row: i => 43.5 + i * 8.7 };
const font = (pen, size, weight = 500) => { pen.font = `${weight} ${size}px Figtree, system-ui, sans-serif`; pen.textBaseline = 'middle'; };
function card(pen, kind, x, y, light = 1, tilt = 0) {
  if (light <= 0) return;
  pen.save(); pen.translate(x, y); pen.rotate(tilt); pen.globalAlpha = light; pen.fillStyle = TINTS[kind]; pen.beginPath(); pen.roundRect(-CARD / 2, -TALL / 2, CARD, TALL, 1.8); pen.fill();
  font(pen, 5, 600); pen.textAlign = 'center'; pen.fillStyle = '#06140b'; pen.fillText(KINDS[kind], 0, .3); pen.restore();
}
function page(pen, done, all) {                       // done: how far each row has got, 0 to 1
  const { x, y, w } = PAGE;
  pen.globalAlpha = 1; pen.fillStyle = '#101c14'; pen.strokeStyle = all > 0 ? `rgba(180,239,196,${.3 + .6 * all})` : 'rgba(180,239,196,.3)'; pen.lineWidth = .4; pen.beginPath(); pen.roundRect(x, y, w, DESK - y, 2.6); pen.fill(); pen.stroke();
  pen.textAlign = 'left'; font(pen, 5.2, 600); pen.fillStyle = '#eff7f1'; pen.fillText('Your page', x + 4, y + 7.4);
  font(pen, 4.8);
  done.forEach((k, i) => {
    const cy = PAGE.row(i); pen.lineWidth = .45; pen.globalAlpha = 1; pen.strokeStyle = '#4c6c58'; pen.beginPath(); pen.arc(x + 6, cy, 1.9, 0, 7); pen.stroke();
    pen.fillStyle = '#7f9a89'; pen.globalAlpha = 1 - k; pen.fillText(KINDS[i], x + 11, cy + .2);
    pen.globalAlpha = k; pen.fillStyle = '#b4efc4'; pen.beginPath(); pen.arc(x + 6, cy, 1.9 + 1.6 * Math.sin(Math.PI * k), 0, 7); pen.fill(); pen.fillStyle = '#eff7f1'; pen.fillText(KINDS[i], x + 11, cy + .2);
  });
  pen.globalAlpha = 1;
}

/* By hand: what is on the pile, bottom first, when each new card lands, and when the person picks up the top one */
const TURN = 2.7, LONG = TURN * 2, FALL = .8, START = [4, 3, 2, 1, 0], COMING = [[1.2, 4], [2.2, 1], [4, 2], [5, 3], [6.2, 0], [7.2, 4]], TAKEN = [0, 1];
const spot = i => [20 + (i * 7 % 5 - 2) * .8, DESK - TALL / 2 - .6 - i * (TALL + .5)], lean = i => (i * 11 % 7 - 3) * .018;
function person(t, life) {
  const { pen, W, unit, dpr } = L; if (!W) return;
  const px = 1 / unit, off = (W - 160 * unit) / 2;
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, 100 * unit); pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * off, 0);
  const work = Math.min(t, LONG), turns = Math.min(2, Math.floor(work / TURN)), k = work / TURN - turns, busy = t < LONG, held = TAKEN[turns];
  const pileAt = when => { const pile = [...START], takes = TAKEN.map((_, i) => (i + .22) * TURN).filter(x => x <= when); let c = 0; for (const x of [...takes, when]) { while (c < COMING.length && COMING[c][0] <= x) pile.push(COMING[c++][1]); if (takes.includes(x) && takes.indexOf(x) === takes.length - takes.filter(q => q >= x).length) pile.pop(); } return pile; };
  const pile = pileAt(t), left = pile.length - (busy && k < .22 ? 1 : 0);
  /* the desk */
  pen.fillStyle = 'rgb(180 239 196 / .5)'; for (let x = 3; x < 158; x += 1.7) pen.fillRect(x, DESK, px * 1.3, px * 1.3);
  page(pen, KINDS.map((_, i) => { const n = TAKEN.indexOf(i); return n < 0 ? 0 : ease((t - (n + .84) * TURN) / .4); }), 0);
  /* the pile, and what is still falling onto it */
  pile.forEach((kind, i) => card(pen, kind, ...spot(i), 1, lean(i)));
  COMING.filter(([at]) => at > t && at - t < FALL).forEach(([at, kind], i) => { const u = 1 - (at - t) / FALL, [x, y] = spot(pile.length + i); card(pen, kind, mix(x + (i % 2 ? 8 : -5), x, u), mix(-8, y, u * u), 1, (1 - u) * .35); });
  /* where the hands are: take one, look at it, set it down on the other side */
  const top = spot(Math.max(0, left)), take = [top[0] + 16, top[1]], look = [72, 74], put = [PAGE.x, PAGE.row(held ?? 0)];
  const lx = k < .22 ? [mix(look[0], take[0], ease(k / .22)), mix(look[1], take[1], ease(k / .22))] : [mix(take[0], look[0], ease((k - .22) / .26)), mix(take[1], look[1], ease((k - .22) / .26))];
  const rest = [93, 83], reach = [put[0] - 2, put[1] + 1], rx = k < .62 ? [mix(rest[0], 82, ease((k - .4) / .2)), mix(rest[1], 76, ease((k - .4) / .2))] : k < .84 ? [mix(82, reach[0], ease((k - .62) / .22)), mix(76, reach[1], ease((k - .62) / .22))] : [mix(reach[0], rest[0], ease((k - .84) / .16)), mix(reach[1], rest[1], ease((k - .84) / .16))];
  const brow = ease((t - LONG - .3) / .9); rx[0] = mix(rx[0], 89, brow); rx[1] = mix(rx[1], 31, brow);      // in the end, a hand to the forehead
  const hands = busy ? [lx, rx] : [[70, 85], rx];
  const turnHead = busy ? (k < .3 ? -1 : k < .6 ? 0 : 1) : -.8 * brow, was = k < .3 ? (turns ? 1 : 0) : k < .6 ? -1 : 0, look_ = busy ? mix(was, turnHead, ease((k < .3 ? k : k < .6 ? k - .3 : k - .6) / .16)) : turnHead + (1 - brow) * ease(1 - (t - LONG) / .3), breath = Math.sin(life * 2) * .35;
  const dot = (x, y, a, r, light = 1) => { const s = px * (1.15 + .75 * a); pen.globalAlpha = light * (.5 + .5 * a) * (.72 + .28 * Math.sin(life * 2.2 + r)); pen.fillRect(x, y, s, s); };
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
  if (busy && k > .22 && k < .9) {                                                          // the card in hand: from the pile, to the chest, to its row
    const pass = ease((k - .48) / .14), [ax, ay] = hands[0], [bx, by] = hands[1];
    card(pen, held, mix(ax - 14 * (1 - ease((k - .22) / .26)) + 7 * ease((k - .22) / .26), bx - 6 * (1 - ease((k - .62) / .2)) + 4, pass), mix(ay, by, pass) - 1, 1 - ease((k - .82) / .08), -.05);
  }
}

/* ---- The bird: each card breaks up into points of light, more light joins from every side, and it all settles into the bird ---- */
const GATHER = 3.4, FILLED = 3, SMALL = .62, slot = i => [20, 22 + i * 14], leaves = i => .7 + i * .22;
const flock = sample(new Path2D(BIRD), small ? 1700 : 3400, 100, 100).map(([x, y, a, r], n) => {
  const side = rnd() * 6.3, out = 95 + rnd() * 30, i = n % 10, own = i < 5, [cx, cy] = slot(i % 5);
  return { x: x - 50, y: y - 56, a, r, sx: own ? cx - 80 + (rnd() - .5) * CARD : Math.cos(side) * out, sy: own ? cy - 52 + (rnd() - .5) * TALL : Math.sin(side) * out * .75, late: own ? leaves(i) + rnd() * .5 : .5 + rnd() * 1.5, spin: own ? 0 : .5 + rnd() * .5, arc: own ? (rnd() - .5) * 26 : 0 };
});
const AGAIN = 2.4, sparks = Array.from({ length: 60 }, () => [rnd() - .5, rnd() - .5, rnd(), rnd() - .5]);      // afterwards: one more card every so often
function bird(t, life) {
  const { pen, W, unit, dpr } = R; if (!W) return;
  const px = 1 / unit, off = (W - 160 * unit) / 2, more = R.idle - 1.5, stay = clamp((t - R.end + .3) / .3), n = more > 0 ? Math.floor(more / AGAIN) : -1, u2 = more > 0 ? more / AGAIN - n : 0, kind = (n * 2 + 5) % 5, bump = more > 0 ? Math.exp(-(((u2 - .72) / .08) ** 2)) : 0;
  const full = ease((t - 1.8) / 1.7), glow = full + .55 * Math.exp(-(((t - GATHER) / .4) ** 2)) + .3 * bump, breath = Math.sin(life * 1.2) * .012;
  const grid = (x, y) => pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * (off + x * unit), dpr * y * unit);
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, 100 * unit); grid(0, 0);
  page(pen, KINDS.map((_, i) => ease((t - FILLED - .55 - i * .22) / .4)), ease((t - FILLED - 1.6) / .5));
  for (let i = 0; i < 5; i++) card(pen, i, ...slot(i), ease(t / .3) * (1 - ease((t - leaves(i)) / .5)));
  if (n >= 0) card(pen, kind, ...slot(2), stay * ease(u2 / .1) * (1 - ease((u2 - .3) / .15)));
  grid(80, 52);
  const shine = pen.createRadialGradient(0, 5, 0, 0, 5, 17); shine.addColorStop(0, `rgba(180,239,196,${.3 * glow})`); shine.addColorStop(1, 'rgba(180,239,196,0)'); pen.fillStyle = shine; pen.fillRect(-20, -18, 40, 42);
  pen.globalCompositeOperation = 'lighter';
  for (const p of flock) {
    const u = clamp((t - p.late) / 1.3); if (u <= 0) continue;
    const e = p.arc ? ease(u) : 1 - (1 - u) ** 3, low = clamp((p.y + 30) / 20), tx = p.x * SMALL * (1 - low * (.3 - .3 * full - breath)), ty = p.y * SMALL, way = (1 - e) * p.spin, c = Math.cos(way), s = Math.sin(way), X = mix(p.sx, tx, e), Y = mix(p.sy, ty, e) + Math.sin(Math.PI * e) * p.arc * (u < 1), belly = clamp(1 - Math.hypot(p.x, p.y - 5) / 27);
    pen.fillStyle = p.r > 3 ? '#a9ecbc' : '#eafdef'; pen.globalAlpha = Math.min(1, (.36 + .42 * p.a * (.6 + .4 * Math.sin(life * 2 + p.r)) + .5 * belly * glow) * clamp(u * 5) * (u < 1 ? 1.4 : 1));
    const size = px * (1.05 + .6 * p.a); pen.fillRect(X * c - Y * s, X * s + Y * c, size, size);
  }
  /* out of the bird and onto the page, a light for each row */
  const fly = (row, u) => { if (u <= 0 || u >= 1) return; const to = [PAGE.x + 6 - 80, PAGE.row(row) - 52]; for (let q = 0; q < 9; q++) { const e = ease(u - q * .02), z = px * (4.2 - q * .35); pen.globalAlpha = 1 - q / 9; pen.fillStyle = '#eafdef'; pen.fillRect(mix(14, to[0], e) - z / 2, mix(5, to[1], e) - z / 2, z, z); } };
  for (let i = 0; i < 5; i++) fly(i, (t - FILLED - i * .22) / .6);
  if (n >= 0) {
    const [cx, cy] = slot(2);
    for (const [a, b, c, d] of sparks) { const u = clamp((u2 - .3 - c * .14) / .3); if (u <= 0 || u >= 1) continue; const e = ease(u); pen.globalAlpha = .9; pen.fillStyle = '#eafdef'; const z = px * (1.2 + c); pen.fillRect(mix(cx - 80 + a * CARD, a * 8, e), mix(cy - 52 + b * TALL, 5 + b * 8, e) + Math.sin(Math.PI * e) * d * 22, z, z); }
    fly(kind, (u2 - .74) / .24);
  }
  pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
}

/* ---- Running it. Scrolling moves both pictures, forwards and backwards: through the hold when the section is held (see
   thread.js), and otherwise as each picture comes up the screen. They glide after the scroll, so a mouse wheel looks smooth ---- */
const section = document.querySelector('.race'), wrap = section.querySelector('.wrap');
L.end = LONG + 1.3; L.span = [.02, .6]; R.end = FILLED + 2.2; R.span = [.36, .9];
let last = 0, life = 0, seen = false, paused = false, ticking = false;
function target(s) {
  if (still || paused) return s.end;
  if (section.classList.contains('held')) { const p = (wrap.getBoundingClientRect().top - section.getBoundingClientRect().top) / (section.offsetHeight - wrap.offsetHeight); return s.end * clamp((p - s.span[0]) / (s.span[1] - s.span[0])); }
  const b = s.box.getBoundingClientRect(); return s.end * clamp((innerHeight * .92 - (b.top + b.bottom) / 2) / (innerHeight * .5));
}
function show() { person(L.t, life); bird(R.t, life); }
const jump = () => { for (const s of [L, R]) s.t = target(s); R.idle = 0; };
const size = () => { fit(L); fit(R); show(); };
function frame(time) {
  if (!seen || paused || document.hidden) { ticking = false; last = 0; return; }
  requestAnimationFrame(frame); const dt = Math.min(.05, last ? (time - last) / 1000 : .016); last = time; life += dt;
  for (const s of [L, R]) { const to = target(s), gap = to - s.t; s.t = Math.abs(gap) < .004 ? to : s.t + gap * (1 - Math.exp(-6 * dt)); }
  R.idle = R.t > R.end - .3 ? R.idle + dt : 0;
  show();
}
const go = () => { if (!ticking && seen && !paused && !still) { ticking = true; requestAnimationFrame(frame); } };
jump();
new IntersectionObserver(es => { const was = seen; seen = es.at(-1).isIntersecting; if (seen && !was) jump(); go(); }, { threshold: .02 }).observe(document.querySelector('.pair'));
document.addEventListener('visibilitychange', go);
document.addEventListener('motion', e => { paused = !e.detail; if (paused) { jump(); show(); } go(); });
for (const s of [L, R]) new ResizeObserver(size).observe(s.box);
size(); document.fonts.ready.then(show);
}
