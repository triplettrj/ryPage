/* By hand, or by MorningBird: the same job done two ways, on two plain canvases laid out alike. The same named cards come in
   on the left, someone deals with them in the middle, and they end up on the page on the right. By hand, a person at a desk
   carries one card at a time while more land on the pile, so most of the page stays empty. By MorningBird, the cards turn
   into light, the waiting bird takes it in, and the whole page fills in. Only MorningBird is drawn in light. The two are told one
   after the other, on a clock that follows the scroll but never runs too fast to read (see the end of this file). */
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
const L = stage('hand'), R = stage('auto'), SHORT = 76;
function fit(s) { const dpr = Math.min(devicePixelRatio || 1, PACE.sharp), w = s.box.clientWidth, h = s.box.clientHeight; if (s.canvas.width !== Math.round(w * dpr)) { s.canvas.width = Math.round(w * dpr); s.canvas.height = Math.round(h * dpr); } s.dpr = dpr; s.W = w; s.H = h; s.unit = Math.min(w / 160, h / SHORT); s.top = 17 * (1 - (h / s.unit - SHORT) / (100 - SHORT)); }      // everything is drawn on a grid 160 wide and 100 high. A flatter box, as on a phone, leaves out the empty strips above and below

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

/* ---- By hand. The cards land, the person takes the top one to the page, then a second, and more have landed meanwhile ---- */
const BEGIN = 2.5, TURN = 2.6, LONG = BEGIN + TURN * 2, FALL = .6, TAKEN = [0, 1];            // seconds: when they start, and how long one card takes
const COMING = [[.5, 4], [.9, 3], [1.3, 2], [1.7, 1], [2.1, 0], [3.9, 4], [4.9, 1], [6.3, 3], [7.2, 2], [8.3, 0]];      // when each card lands, and which
const spot = i => [20 + (i * 7 % 5 - 2) * .8, DESK - TALL / 2 - .3 - i * (TALL + .5)], lean = i => (i * 11 % 7 - 3) * .018;
const takes = TAKEN.map((_, i) => BEGIN + (i + .22) * TURN);
const pileAt = t => { const pile = []; for (const [, kind] of [...COMING.filter(c => c[0] <= t), ...takes.filter(x => x <= t).map(x => [x, -1])].sort((a, b) => a[0] - b[0])) kind < 0 ? pile.pop() : pile.push(kind); return pile; };
/* greys only: the person has no color, the cards and the bird do */
const SKIN = '#cfcfcf', SHADE = '#9c9c9c', HAIR = '#5e5e5e', WOOL = '#7d7d7d', WOOL2 = '#626262', TRIM = '#a3a3a3', DARK = '#1d1d1d';
const shape = (pen, fill, path) => { pen.fillStyle = fill; pen.beginPath(); path(pen); pen.fill(); };
const line = (pen, colour, width, path) => { pen.strokeStyle = colour; pen.lineWidth = width; pen.lineCap = pen.lineJoin = 'round'; pen.beginPath(); path(pen); pen.stroke(); };
/* a head about 20 wide and 25 high, its chin at 0, 0. look: -1 to the pile, 1 to the page; tired: 0 to 1 */
function face(pen, look, tired, blink) {
  shape(pen, HAIR, p => { p.ellipse(0, -14.5, 11.4, 11.6, 0, 0, 7); });
  shape(pen, SHADE, p => { p.ellipse(-10 + look * .8, -10.5, 1.9, 2.7, 0, 0, 7); p.ellipse(10 + look * .8, -10.5, 1.9, 2.7, 0, 0, 7); });
  shape(pen, SKIN, p => { p.moveTo(-9.4, -14); p.bezierCurveTo(-9.6, -4, -5.5, .4, 0, .4); p.bezierCurveTo(5.5, .4, 9.6, -4, 9.4, -14); p.bezierCurveTo(9, -22, -9, -22, -9.4, -14); });
  shape(pen, HAIR, p => { p.moveTo(-10.6, -11.5); p.bezierCurveTo(-13, -22, -6, -27.5, 1, -26.6); p.bezierCurveTo(9, -27, 13, -20, 10.6, -11.5); p.bezierCurveTo(9.8, -14, 9.6, -16.5, 7.6, -18.6); p.bezierCurveTo(3, -16.4, -2, -16.8, -4.6, -19.4); p.bezierCurveTo(-7, -17.4, -9.4, -15, -10.6, -11.5); });
  const x = look * 1.9, low = -10 + tired * .5;
  for (const d of [-1, 1]) {
    line(pen, DARK, .75, p => { p.moveTo(x + d * 2.4, low - 3.1 - tired * .9); p.lineTo(x + d * 5.6, low - 2.9 + tired * .7); });                     // brows
    if (tired > .5 || blink) line(pen, DARK, .7, p => { p.moveTo(x + d * 2.6, low); p.quadraticCurveTo(x + d * 4, low + 1, x + d * 5.4, low); });
    else shape(pen, DARK, p => { p.ellipse(x + d * 4 + look * .5, low + .2, .95, 1.15, 0, 0, 7); });
    if (tired > 0) line(pen, `rgba(80,80,80,${.7 * tired})`, .45, p => { p.moveTo(x + d * 2.9, low + 2.1); p.quadraticCurveTo(x + d * 4.1, low + 2.8, x + d * 5.2, low + 2); });
  }
  line(pen, SHADE, .7, p => { p.moveTo(x * 1.25, -8.6); p.quadraticCurveTo(x * 1.25 + 1.3, -6.6, x * 1.25 - .2, -6.2); });
  line(pen, '#4a4a4a', .75, p => { p.moveTo(x - 1.9, -3.4 + tired * .5); p.quadraticCurveTo(x, -3.2 - tired * 1.1, x + 1.9, -3.4 + tired * .5); });
}
/* a sleeve bent at the elbow, and the hand at the end of it */
function arm(pen, s, el, h, side) {
  const way = Math.atan2(h[1] - el[1], h[0] - el[0]), cuff = [h[0] - Math.cos(way) * 4.4, h[1] - Math.sin(way) * 4.4], sleeve = p => { p.moveTo(...s); p.quadraticCurveTo(mix(s[0], el[0], .7), mix(s[1], el[1], .7), ...el); p.lineTo(...cuff); };
  pen.save(); pen.translate(...h); pen.rotate(way);
  line(pen, SKIN, 4.2, p => { p.moveTo(-4, 0); p.lineTo(-1, 0); });
  shape(pen, SKIN, p => { p.ellipse(.4, 0, 3.5, 2.8, 0, 0, 7); });
  line(pen, SKIN, 1.7, p => { for (const y of [-1.8, -.6, .6, 1.8]) { p.moveTo(2, y); p.lineTo(5.2 - Math.abs(y) * .5, y * 1.05); } });
  line(pen, SHADE, .3, p => { for (const y of [-1.2, 0, 1.2]) { p.moveTo(2.8, y); p.lineTo(5, y); } });
  pen.restore();
  line(pen, WOOL2, 9.6, sleeve); line(pen, WOOL, 8.4, sleeve);
  line(pen, TRIM, 2.2, p => { p.moveTo(cuff[0] + Math.sin(way) * 3.2, cuff[1] - Math.cos(way) * 3.2); p.lineTo(cuff[0] - Math.sin(way) * 3.2, cuff[1] + Math.cos(way) * 3.2); });
}
function person(t, life) {
  const { pen, W, unit, dpr } = L; if (!W) return;
  const off = (W - 160 * unit) / 2;
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, L.H); pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * off, -dpr * L.top * unit);
  const work = clamp((t - BEGIN) / (LONG - BEGIN)) * TAKEN.length, turns = Math.min(TAKEN.length - 1, Math.floor(work)), k = work - turns, busy = t > BEGIN && t < LONG, held = TAKEN[turns];
  const pile = pileAt(t), top = spot(Math.max(0, pile.length - (k < .22 ? 1 : 0))), tired = ease((t - LONG - .2) / 1), rested = ease((t - LONG) / .6);
  page(pen, KINDS.map((_, i) => { const n = TAKEN.indexOf(i); return n < 0 ? 0 : ease((t - BEGIN - (n + .84) * TURN) / .4); }), 0);

  /* where the hands are: reach for the top card, bring it in, pass it across, put it on its row */
  const near = [73, 78], pass = [86, 78], rest = [92, 84], take = [top[0] + 9, top[1] + 3], put = [PAGE.x - 1, PAGE.row(held) + 3];
  const go = (a, b, from, to) => { const e = ease((k - from) / (to - from)); return [mix(a[0], b[0], e), mix(a[1], b[1], e)]; };
  const lh = k < .22 ? go(near, take, .02, .2) : go(take, near, .25, .46), rh = k < .62 ? go(rest, pass, .36, .5) : k < .86 ? go(pass, put, .62, .8) : go(put, rest, .88, 1);
  lh[0] = mix(lh[0], 70, rested); lh[1] = mix(lh[1], 84, rested); rh[0] = mix(rh[0], 91.5, tired); rh[1] = mix(rh[1], 46, tired);      // in the end, head in hand
  const seq = [[0, -.4], [.12, -1], [.42, -.6], [.56, 0], [.7, 1], [.9, .8], [1, turns ? 0 : -.4]], at = seq.findIndex(q => q[0] >= k) || 1, [a, b] = [seq[at - 1], seq[at]], look = mix(t < BEGIN ? -1 + .6 * ease((t - BEGIN + .5) / .5) : mix(a[1], b[1], ease((k - a[0]) / (b[0] - a[0]))), .1, tired);
  const breath = Math.sin(life * 1.6) * .3, sag = tired * 2.2;

  /* chair back, body, head */
  shape(pen, '#16241b', p => { p.roundRect(58, 50, 44, 42, 8); });
  shape(pen, WOOL, p => { p.moveTo(60, 90); p.bezierCurveTo(60, 80, 57, 70, 59, 63 + sag); p.bezierCurveTo(61, 57 + sag, 68, 56 + sag + breath, 73, 54.5 + sag + breath); p.lineTo(87, 54.5 + sag + breath); p.bezierCurveTo(92, 56 + sag + breath, 99, 57 + sag, 101, 63 + sag); p.bezierCurveTo(103, 70, 100, 80, 100, 90); });
  shape(pen, SHADE, p => { p.moveTo(75.4, 46 + sag); p.lineTo(84.6, 46 + sag); p.lineTo(85.4, 55.4 + sag + breath); p.quadraticCurveTo(80, 60 + sag + breath, 74.6, 55.4 + sag + breath); });
  line(pen, TRIM, 1.7, p => { p.moveTo(73.6, 54.8 + sag + breath); p.quadraticCurveTo(80, 61.6 + sag + breath, 86.4, 54.8 + sag + breath); });
  pen.save(); pen.translate(80 + look * 1.2 + tired * 1.2, 51 + sag + breath + Math.abs(look) * .6); pen.rotate(look * .05 + tired * .16); face(pen, look, tired, life % 4.3 < .13); pen.restore();

  /* the desk, the pile, and what is still falling onto it */
  shape(pen, '#22382b', p => { p.roundRect(2, DESK, 156, 3.4, 1.2); }); shape(pen, '#16241b', p => { p.rect(9, DESK + 3.4, 4, 9); p.rect(147, DESK + 3.4, 4, 9); });
  pile.forEach((kind, i) => card(pen, kind, ...spot(i), 1, lean(i)));
  COMING.filter(([at]) => at > t && at - t < FALL).forEach(([at, kind], i) => { const u = 1 - (at - t) / FALL, [x, y] = spot(pile.length + i); card(pen, kind, mix(x + (i % 2 ? 8 : -5), x, u), mix(-8, y, u * u), 1, (1 - u) * .35); });

  /* the arms, and the card in hand */
  [lh, rh].forEach((h, side) => {
    const s = side ? [96, 63 + sag] : [64, 63 + sag], dx = h[0] - s[0], dy = h[1] - s[1], far = Math.min(43, Math.hypot(dx, dy)), out = clamp((side ? dx : -dx) / 12), a = mix(21.7, Math.min(21.7, far * .54), out), up = Math.atan2(dy, dx), bend = Math.acos(clamp(far / 2 / a)), way = up + (side ? -bend : bend), el = [s[0] + Math.cos(way) * a, s[1] + Math.sin(way) * a];
    if (side) { el[0] = mix(el[0], 110, tired); el[1] = mix(el[1], 74, tired); }
    el[1] = Math.min(el[1], DESK - 4); arm(pen, s, el, h, side);
  });
  if (busy && k >= .22 && k < .9) {
    const over = ease((k - .5) / .12), [lx, ly] = [lh[0] - 9 * (1 - ease((k - .25) / .21)) + 3, lh[1] - 3], [rx, ry] = [rh[0] - 6 + 16 * ease((k - .62) / .18), rh[1] - 3], x = mix(lx, rx, over), y = mix(ly, ry, over), light = 1 - ease((k - .82) / .08), hold = k < .56 ? lh : rh;
    card(pen, held, x, y, light, -.03);
    pen.globalAlpha = light; line(pen, SKIN, 1.9, p => { p.moveTo(hold[0], hold[1] + 1.4); p.lineTo(hold[0] + (k < .56 ? -.5 : .5), hold[1] - .3); }); pen.globalAlpha = 1;      // a thumb over its edge
  }
}

/* ---- The bird sits there from the start, plump as everywhere else. Each card breaks up into points of light, which it takes in, and it lights up ---- */
const GATHER = 5.4, FILLED = 5.9, EACH = .5, SMALL = .62, slot = i => [20, 22 + i * 14], leaves = i => 2 + i * .35;      // seconds: when the bird is whole, when the page starts to fill, and how far apart its rows are
const flock = sample(new Path2D(BIRD), small ? 2600 : 5000, 100, 100).map(([x, y, a, r], n) => {
  const i = n % 20, own = i < 5, [cx, cy] = slot(i % 5);      // a quarter of the points come out of the cards
  const [deep, nx, ny, nz] = BODY.skin(x, y, n % 6 ? 1 : -1);
  return { x: x - 50, y: y - 56, z: deep * 50, nx, ny, nz, a, r, own, sx: cx - 80 + (rnd() - .5) * CARD, sy: cy - 52 + (rnd() - .5) * TALL, late: own ? leaves(i) + rnd() * .5 : -9, arc: (rnd() - .5) * 26 };
});
const AGAIN = 2.4, sparks = Array.from({ length: 60 }, () => [rnd() - .5, rnd() - .5, rnd(), rnd() - .5]);      // afterwards: one more card every so often
function bird(t, life) {
  const { pen, W, unit, dpr } = R; if (!W) return;
  const px = 1 / unit, off = (W - 160 * unit) / 2, more = R.idle - 1.5, stay = clamp((t - R.end + .3) / .3), n = more > 0 ? Math.floor(more / AGAIN) : -1, u2 = more > 0 ? more / AGAIN - n : 0, kind = (n * 2 + 5) % 5, bump = more > 0 ? Math.exp(-(((u2 - .72) / .08) ** 2)) : 0;
  const full = ease((t - 3.6) / 1.8), glow = full + .55 * Math.exp(-(((t - GATHER) / .4) ** 2)) + .3 * bump, breath = Math.sin(life * 1.2) * .012;
  const live = beside() && !still ? 1 : 0, puff = live * (.5 + .5 * Math.sin(life * 1.5)), gulp = live * (Math.exp(-(((t - GATHER) / .4) ** 2)) + bump), wide = .035 * puff + .07 * gulp, high = 1 + .025 * puff - .045 * gulp;      // livelier on a computer, as in world.js
  /* it is alive, as in world.js: it looks about, turns to the cards while they come in, then to the page as it fills in */
  const cards = ease((t - 1.5) / .5) * (1 - ease((t - 4.8) / .5)), filling = ease((t - FILLED + .3) / .5) * (1 - ease((t - R.end + .5) / .5)), again = n >= 0 ? ease((u2 - .1) / .1) * (1 - ease((u2 - .66) / .08)) : 0;
  const free = 1 - Math.max(cards, filling, again), yaw = .42 * Math.max(cards, again) - .42 * filling + free * .34 * Math.sin(life * .9) * Math.sin(life * .37 + 1), roll = still ? 0 : free * .1 * Math.sin(life * .7 + 2) * Math.sin(life * 1.3), cs = Math.cos(yaw), ss = Math.sin(yaw);
  const grid = (x, y) => pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * (off + x * unit), dpr * (y - R.top) * unit);
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, R.H); grid(0, 0);
  page(pen, KINDS.map((_, i) => ease((t - FILLED - .55 - i * EACH) / .4)), ease((t - FILLED - EACH * 4 - 1) / .5));
  for (let i = 0; i < 5; i++) { const e = ease((t - .1 - i * .2) / .5), [x, y] = slot(i); card(pen, i, x - 40 * (1 - e), y, 1 - ease((t - leaves(i)) / .5)); }
  if (n >= 0) card(pen, kind, ...slot(2), stay * ease(u2 / .1) * (1 - ease((u2 - .3) / .15)));
  grid(80, 52);
  const shine = pen.createRadialGradient(0, 5, 0, 0, 5, 17); shine.addColorStop(0, `rgba(180,239,196,${.3 * glow})`); shine.addColorStop(1, 'rgba(180,239,196,0)'); pen.fillStyle = shine; pen.fillRect(-20, -18, 40, 42);
  pen.globalCompositeOperation = 'lighter';
  for (let i = Math.ceil(flock.length * PACE.keep); i--;) {
    const p = flock[i];
    const u = clamp((t - p.late) / 1.6); if (u <= 0) continue;
    const e = ease(u), low = clamp((p.y + 30) / 20), fx = p.nx * cs - p.nz * ss, fz = p.nz * cs + p.nx * ss, facing = clamp((fz + .05) / .17); if (u >= 1 && !facing) continue;
    const sun = Math.max(0, -.5 * fx - .62 * p.ny + .6 * fz), lit = mix(1, (.7 + .85 * sun * sun + .3 * (1 - clamp(fz)) ** 3) * facing, e), flat = (p.x * cs - p.z * ss) * (1 + .3 * Math.abs(ss)) * SMALL * (.97 + low * (.03 * full + breath + wide)), up = (40 + (p.y - 40) * high) * SMALL, tx = flat - up * roll, ty = up + flat * roll, X = mix(p.sx, tx, e), Y = mix(p.sy, ty, e) + Math.sin(Math.PI * e) * p.arc * (u < 1), belly = clamp(1 - Math.hypot(p.x, p.y - 5) / 27);
    pen.fillStyle = p.r > 3 ? '#a9ecbc' : '#eafdef'; pen.globalAlpha = Math.min(1, lit * (.62 + .42 * p.a * (.6 + .4 * Math.sin(life * 2 + p.r)) + .5 * belly * glow) * clamp(u * 5) * (u < 1 ? 1.4 : p.own ? 1 : 1.15 - .15 * full));
    const size = px * (1.05 + .6 * p.a); pen.fillRect(X, Y, size, size);
  }
  /* out of the bird and onto the page, a light for each row */
  const fly = (row, u) => { if (u <= 0 || u >= 1) return; const to = [PAGE.x + 6 - 80, PAGE.row(row) - 52]; for (let q = 0; q < 9; q++) { const e = ease(u - q * .02), z = px * (4.2 - q * .35); pen.globalAlpha = 1 - q / 9; pen.fillStyle = '#eafdef'; pen.fillRect(mix(14, to[0], e) - z / 2, mix(5, to[1], e) - z / 2, z, z); } };
  for (let i = 0; i < 5; i++) fly(i, (t - FILLED - i * EACH) / .6);
  if (n >= 0) {
    const [cx, cy] = slot(2);
    for (const [a, b, c, d] of sparks) { const u = clamp((u2 - .3 - c * .14) / .3); if (u <= 0 || u >= 1) continue; const e = ease(u); pen.globalAlpha = .9; pen.fillStyle = '#eafdef'; const z = px * (1.2 + c); pen.fillRect(mix(cx - 80 + a * CARD, a * 8, e), mix(cy - 52 + b * TALL, 5 + b * 8, e) + Math.sin(Math.PI * e) * d * 22, z, z); }
    fly(kind, (u2 - .74) / .24);
  }
  pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
}

/* ---- Running it. The story has a clock that heads for wherever the scroll says it should be, forwards or backwards, but not
   faster than it can be followed: a quick flick starts it off and it plays on from there. MorningBird's half sets off
   while the person is still at it: side by side, or on a phone one above the other ---- */
const section = document.querySelector('.race'), wrap = section.querySelector('.wrap'), pair = section.querySelector('.pair'), QUICK = 1.5, BACK = 4;
L.end = LONG + 1.8; R.end = FILLED + EACH * 4 + 1.6;
L.words = [[0, 'Everything lands on one desk'], [BEGIN, 'One person, one card at a time'], [LONG + .4, 'Two done, and more waiting']];
R.words = [[0, 'The same five come in'], [2, 'They all go in together'], [FILLED, 'Each one goes in its place'], [FILLED + EACH * 4 + 1, 'All on your page']];
for (const s of [L, R]) { s.say = s.box.parentNode.querySelector('.now'); s.t = 0; }
let last = 0, life = 0, seen = false, paused = false, ticking = false;
const beside = () => innerWidth > 900, later = () => .3, all = () => Math.max(L.end, later() + R.end);
const rise = (e, from, over) => { const b = e.getBoundingClientRect(); return clamp((innerHeight * from - (b.top + b.bottom) / 2) / (innerHeight * over)); };
/* how far through the story the scroll is, 0 to 1 */
const told = () => section.classList.contains('held') ? clamp(((wrap.getBoundingClientRect().top - section.getBoundingClientRect().top) / (section.offsetHeight - wrap.offsetHeight) - .01) / .84) : rise(pair, .95, .6);
const step = (t, to, dt) => { const gap = to - t; return Math.abs(gap) < .004 ? to : t + Math.max(-BACK * dt, Math.min(QUICK * dt, gap * (1 - Math.exp(-6 * dt)))); };
let story = 0;
const split = () => { L.t = Math.min(story, L.end); R.t = clamp((story - later()) / R.end) * R.end; };
function show() {
  person(L.t, life); bird(R.t, life);
  for (const s of [L, R]) { const text = s.words.findLast(w => s.t >= w[0])[1]; if (s.say.textContent !== text) s.say.textContent = text; }
}
const finish = () => { story = all(); L.t = L.end; R.t = R.end; R.idle = 0; };
const size = () => { fit(L); fit(R); show(); };
function frame(time) {
  if (!seen || paused || document.hidden) { ticking = false; last = 0; return; }
  requestAnimationFrame(frame); PACE.beat(time); const dt = Math.min(.05, last ? (time - last) / 1000 : .016); last = time; life += dt;
  story = step(story, told() * all(), dt); split();
  R.idle = R.t > R.end - .3 ? R.idle + dt : 0;
  show();
}
const go = () => { if (!ticking && seen && !paused && !still) { ticking = true; requestAnimationFrame(frame); } };
R.idle = 0; if (still) finish();
/* coming into view from above it starts at the beginning; from below, at the end */
new IntersectionObserver(es => { const was = seen; seen = es.at(-1).isIntersecting; if (seen && !was && !still) { if (pair.getBoundingClientRect().top < 0) finish(); else { story = L.t = R.t = 0; } } go(); }, { threshold: .02 }).observe(pair);
document.addEventListener('visibilitychange', go);
document.addEventListener('motion', e => { paused = !e.detail; if (paused) { finish(); show(); } go(); });
document.addEventListener('lighter', size);
for (const s of [L, R]) new ResizeObserver(size).observe(s.box);
size(); document.fonts.ready.then(show);
}
