/* By hand, or by MorningBird: the same job done two ways, on two plain canvases laid out alike. The same named cards come in
   on the left, someone deals with them in the middle, and they end up on the page on the right. By hand, a person at a desk
   carries one card at a time while more land on the pile, so most of the page stays empty. By MorningBird, each card turns
   into one point of light, the waiting bird takes them in one after another, and then fills in the whole page at once. Only MorningBird is drawn in light. The two are told
   side by side, or one above the other on a phone, and play by themselves once they are on screen (see the end of this file). */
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
function fit(s) { const dpr = Math.min(devicePixelRatio || 1, PACE.sharp), w = s.box.clientWidth, h = s.box.clientHeight; if (s.canvas.width !== Math.round(w * dpr)) { s.canvas.width = Math.round(w * dpr); s.canvas.height = Math.round(h * dpr); } s.dpr = dpr; s.W = w; s.unit = h / 100; }      // everything is drawn on a grid 160 wide and 100 high

/* ---- What both pictures share: the cards, and the page they should end up on ---- */
const DESK = 88, CARD = 29, TALL = 7.4, PAGE = { x: 119, y: 27, w: 38, row: i => 43.5 + i * 8.7 };
const font = (pen, size, weight = 500) => { pen.font = `${weight} ${size}px Figtree, system-ui, sans-serif`; pen.textBaseline = 'middle'; };
function card(pen, kind, x, y, light = 1, tilt = 0, size = 1) {
  if (light <= 0) return;
  pen.save(); pen.translate(x, y); pen.rotate(tilt); pen.scale(size, size); pen.globalAlpha = light; pen.fillStyle = TINTS[kind]; pen.beginPath(); pen.roundRect(-CARD / 2, -TALL / 2, CARD, TALL, 1.8); pen.fill();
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
const SKIN = '#d79f7b', SHADE = '#b97f5e', HAIR = '#7a4f3a', WOOL = '#4f7f86', WOOL2 = '#3d666d', DARK = '#3a231a';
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
    if (tired > 0) line(pen, `rgba(140,85,60,${.7 * tired})`, .45, p => { p.moveTo(x + d * 2.9, low + 2.1); p.quadraticCurveTo(x + d * 4.1, low + 2.8, x + d * 5.2, low + 2); });
  }
  line(pen, SHADE, .7, p => { p.moveTo(x * 1.25, -8.6); p.quadraticCurveTo(x * 1.25 + 1.3, -6.6, x * 1.25 - .2, -6.2); });
  line(pen, '#8c4a3a', .75, p => { p.moveTo(x - 1.9, -3.4 + tired * .5); p.quadraticCurveTo(x, -3.2 - tired * 1.1, x + 1.9, -3.4 + tired * .5); });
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
  line(pen, '#6b9ca2', 2.2, p => { p.moveTo(cuff[0] + Math.sin(way) * 3.2, cuff[1] - Math.cos(way) * 3.2); p.lineTo(cuff[0] - Math.sin(way) * 3.2, cuff[1] + Math.cos(way) * 3.2); });
}
function person(t, life) {
  const { pen, W, unit, dpr } = L; if (!W) return;
  const off = (W - 160 * unit) / 2;
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, 100 * unit); pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * off, 0);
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
  line(pen, '#6b9ca2', 1.7, p => { p.moveTo(73.6, 54.8 + sag + breath); p.quadraticCurveTo(80, 61.6 + sag + breath, 86.4, 54.8 + sag + breath); });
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

/* ---- The bird sits there from the start, at its full shape, the same as the logo. Each card draws together into a single point of light, which flies into it. It lights up at each one and grows denser, but never changes shape ---- */
const FILLED = 6, OUT = .7, SMALL = .62, slot = i => [20, 22 + i * 14], leaves = i => 1.9 + i * .62, DRAW = .35, TRIP = .75, HEART = [0, 5];      // seconds: when the bird, with all five in, fills the page; how long that takes to get there; and for a card to draw together and its light to fly
const flock = sample(new Path2D(BIRD), small ? 1700 : 3400, 100, 100).map(([x, y, a, r], n) => {
  const [, nx, ny, nz] = BODY.skin(x, y), sun = Math.max(0, -.5 * nx - .62 * ny + .6 * nz);
  return { x: x - 50, y: y - 56, a, r, own: n % 10 < 5, lit: .42 + 1.05 * sun * sun + .3 * (1 - nz) ** 3 };      // own: comes up only as the lights go in
});
const AGAIN = 2.4;      // afterwards: one more card every so often
function bird(t, life) {
  const { pen, W, unit, dpr } = R; if (!W) return;
  const px = 1 / unit, off = (W - 160 * unit) / 2, more = R.idle - 1.5, stay = clamp((t - R.end + .3) / .3), n = more > 0 ? Math.floor(more / AGAIN) : -1, u2 = more > 0 ? more / AGAIN - n : 0, kind = (n * 2 + 5) % 5, after = d => d < 0 ? 0 : Math.min(1, d / .07) * Math.exp(-3.4 * Math.max(0, d - .07));      // since a light went in: up at once, then fading
  const lands = i => leaves(i) + DRAW + TRIP, back = .3 + (DRAW + TRIP) / AGAIN;
  let pulse = more > 0 ? after((u2 - back) * AGAIN) : 0, full = 0; for (let i = 0; i < 5; i++) { pulse = Math.max(pulse, after(t - lands(i))); full += ease((t - lands(i)) / .3) / 5; }
  pulse = Math.max(pulse, after(t - FILLED));
  const glow = full * .8 + 1.5 * pulse, breath = Math.sin(life * 1.2) * .012;
  const grid = (x, y) => pen.setTransform(dpr * unit, 0, 0, dpr * unit, dpr * (off + x * unit), dpr * y * unit);
  pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, 100 * unit); grid(0, 0);
  page(pen, KINDS.map(() => ease((t - FILLED - OUT * .92) / .35)), ease((t - FILLED - OUT * .92) / .5));
  for (let i = 0; i < 5; i++) { const e = ease((t - .1 - i * .2) / .5), [x, y] = slot(i); const k = ease((t - leaves(i)) / DRAW); card(pen, i, x - 40 * (1 - e), y, 1 - k * k, 0, 1 - .85 * k); }
  if (n >= 0) { const k = ease((u2 - .3) * AGAIN / DRAW); card(pen, kind, ...slot(2), stay * ease(u2 / .1) * (1 - k * k), 0, 1 - .85 * k); }
  grid(80, 52);
  const shine = pen.createRadialGradient(0, 5, 0, 0, 5, 17); shine.addColorStop(0, `rgba(180,239,196,${.3 * glow})`); shine.addColorStop(1, 'rgba(180,239,196,0)'); pen.fillStyle = shine; pen.fillRect(-20, -18, 40, 42);
  pen.globalCompositeOperation = 'lighter';
  for (let i = Math.ceil(flock.length * PACE.keep); i--;) {
    const p = flock[i];
    const here = p.own ? full : 1; if (here <= 0) continue;
    const low = clamp((p.y + 30) / 20), X = p.x * SMALL * (1 + low * breath + .04 * pulse), Y = p.y * SMALL * (1 + .04 * pulse), belly = clamp(1 - Math.hypot(p.x, p.y - 5) / 27);
    pen.fillStyle = p.r > 3 - 3 * pulse ? '#a9ecbc' : '#eafdef'; pen.globalAlpha = Math.min(1, ((.36 + .42 * p.a * (.6 + .4 * Math.sin(life * 2 + p.r)) + .25 * belly * glow) * p.lit * (p.own ? 1 : 1.35 - .35 * full) + .5 * pulse) * here);
    const size = px * (1.05 + .6 * p.a + .7 * pulse); pen.fillRect(X, Y, size, size);
  }
  /* one point of light with a short tail, u from 0 to 1 along a shallow arc */
  const point = ([x0, y0], [x1, y1], u, rise) => {
    if (u <= 0 || u >= 1) return;
    const at = u => { const e = u < 0 ? 0 : u * u * (2 - u); return [mix(x0, x1, e), mix(y0, y1, e) - Math.sin(Math.PI * e) * rise]; }, [x, y] = at(u), g = pen.createRadialGradient(x, y, 0, x, y, 6);
    pen.lineCap = 'butt'; pen.strokeStyle = '#c8f5d4'; for (let q = 0; q < 12; q++) { pen.globalAlpha = .6 * (1 - q / 12) ** 1.5; pen.lineWidth = 1.2 - q * .08; pen.beginPath(); pen.moveTo(...at(u - q * .025)); pen.lineTo(...at(u - (q + 1) * .025)); pen.stroke(); }
    g.addColorStop(0, '#fff'); g.addColorStop(.2, '#f0fff4'); g.addColorStop(.34, 'rgba(180,239,196,.45)'); g.addColorStop(1, 'rgba(180,239,196,0)'); pen.globalAlpha = Math.min(1, u * 8); pen.fillStyle = g; pen.fillRect(x - 6, y - 6, 12, 12);
  };
  const into = (i, u) => { const [x, y] = slot(i); point([x - 80, y - 52], HEART, u, 7); }, fly = (row, u) => point(HEART, [PAGE.x + 6 - 80, PAGE.row(row) - 52], u, 2);
  for (let i = 0; i < 5; i++) { into(i, (t - leaves(i) - DRAW * .7) / (TRIP + DRAW * .3)); fly(i, (t - FILLED) / OUT); }      // in from each card, one by one, then out to every row together
  if (n >= 0) { into(2, ((u2 - .3) * AGAIN - DRAW * .7) / (TRIP + DRAW * .3)); fly(kind, (u2 - .8) / .19); }
  pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over';
}

/* ---- Running it. The story has a clock that heads for wherever the scroll says it should be, forwards or backwards, but not
   faster than it can be followed. It sets off when the pictures are on screen and plays to the end, so nobody has to keep scrolling to see it.
   MorningBird's half sets off while the person is still at it ---- */
const section = document.querySelector('.race'), wrap = section.querySelector('.wrap'), pair = section.querySelector('.pair'), QUICK = 1.5, BACK = 4;
L.end = LONG + 1.8; R.end = FILLED + 2.4;
L.words = [[0, 'Everything lands on one desk'], [BEGIN, 'One person, one card at a time'], [LONG + .4, 'Two done, and more waiting']];
R.words = [[0, 'The same five come in'], [1.9, 'Each becomes one point of light'], [FILLED, 'Then it fills in your page at once'], [FILLED + 1.6, 'All on your page']];
for (const s of [L, R]) { s.say = s.box.parentNode.querySelector('.now'); s.t = 0; }
let last = 0, life = 0, seen = false, paused = false, ticking = false;
const later = () => .3, all = () => Math.max(L.end, later() + R.end);
/* on screen: the top of the pictures is well up the window */
const told = () => pair.getBoundingClientRect().top < innerHeight * .62 ? 1 : 0;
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
