/* The light that follows you down the page. It leaves the globe, runs beside the words, passes along the "One thing happens"
   systems and the steps of the offer, and ends in the bird. Scrolling moves it; it never moves the scrolling.
   Three sections are held still on screen while it runs through them (see holds), if they fit the window.
   Each section lights up once as it gets there. Then that section's energy runs along its edges into a smaller light, which
   flies off and joins the first with a short flash, so it arrives a little brighter. Scrolling only sets this off: it plays
   on its own clock, so it stays smooth on a mouse wheel. The end is the same: the light drifts in, hovers by the bird and is
   eaten, and world.js answers with a burst.
   All of it is drawn on one see-through canvas, a little taller than the window, and only while something moves. The canvas
   lies on the page rather than on the window, so between two drawings it scrolls along with the words beside it. */
{
const canvas = document.getElementById('thread'), pen = canvas.getContext('2d'), $ = id => document.getElementById(id), main = $('main');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let off = still || !pen, path = [], marks = [], joins = [], lamps = [], fades = [], picks = [], bursts = [], W = 0, H = 0, now = scrollY, ticking = false, last = 0, jumped = null, picked = null, paidUp = null, link = [0, 0], way1 = 0, inner = [0, 0, 0], dpr = 1, tall = 0, room = 0, dock = null, q = 0;
/* The held sections: { e, wrap, from, long, secs }, secs being the least time the light takes to run through. Scrolled between from and from + long, the section stays where it is on screen,
   so on the page it slides down by as much. Everything planned below is where it is before that slide */
const holds = [['.trace', 1.1, 2.6], ['.race', 3, 10], ['.offer', 1.6, 4], ['.questions', 1.5, 2.2],
  /* these only stop for a moment, to be read, when they fit the window */
  ['.spread', .45, .6], ['.get', .5, .7], ['.fits', .5, .7], ['.free', .5, .7], ['.maker', .4, .6], ['.safe', .45, .6], ['.choose', 2.1, 7]].map(([name, screens, secs]) => { const e = document.querySelector(name); return { e, wrap: e.querySelector('.wrap'), screens, secs, from: 0, long: 0 }; });
const slide = i => i < 0 || !holds[i].long ? 0 : Math.max(0, Math.min(holds[i].long, scrollY - holds[i].from));
const screen = document.createElement('div'); screen.style.cssText = 'position:absolute;top:0;width:0;height:100svh;visibility:hidden'; document.body.append(screen);      // the height that a phone's address bar doesn't change
function hold() {
  const all = screen.offsetHeight, bar = document.querySelector('.top').offsetHeight, pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  for (const h of holds) {
    const c = getComputedStyle(h.wrap), above = parseFloat(c.paddingTop), free = all - bar - (h.wrap.offsetHeight - above - parseFloat(c.paddingBottom)), pause = h.e.matches('.questions'),
      rest = Math.round(pause ? bar - above + Math.min(40, free - 24) : bar + free * .4 - above);      // the questions always pause: if an open answer makes them too tall, they do so once their end is on screen
    h.long = still || !pen || free < 30 && !pause ? 0 : Math.round(all * h.screens);
    h.e.classList.toggle('held', h.long > 0);
    for (const [k, v] of [['--hold', h.long], ['--rest', rest], ['--land', rest - pad]]) if (h.long) h.e.style.setProperty(k, v + 'px'); else h.e.style.removeProperty(k);
    h.rest = rest;
  }
  for (const h of holds) h.from = h.e.getBoundingClientRect().top + scrollY - h.rest;
}
const SPARE = 160, FILL = 1.15, FLY = .75;      // extra canvas above and below the window; seconds to fill a small light, and for it to fly
const COME = 2, HOVER = 1.3, BITE = .55, MEAL = COME + HOVER + BITE;      // the end, in seconds: drifting in, waiting by the bird, being eaten

/* Points along the way: { x, y, s, w }, where s is how far down the page is scrolled when the light gets there, and w how much
   the point moves along with each held section */
function plan() {
  hold();
  W = document.documentElement.clientWidth; H = innerHeight;
  dpr = Math.min(devicePixelRatio || 1, PACE.sharp); room = document.body.offsetHeight; tall = Math.min(H + SPARE * 2, room);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(tall * dpr)) { canvas.width = W * dpr; canvas.height = tall * dpr; canvas.style.width = W + 'px'; canvas.style.height = tall + 'px'; }
  const within = e => holds.findIndex(h => h.long && h.wrap.contains(e)), box = e => { const r = e.getBoundingClientRect(), up = scrollY - slide(within(e.startContainer ?? e)); return { l: r.left, r: r.right, t: r.top + up, b: r.bottom + up }; };
  const wide = W > 900, world = box($('world')), words = box(document.querySelector('.pitch h1')), see = box($('see')), chain = [...$('chain').children], steps = [...$('flow').querySelectorAll('li')];
  const race = box(document.querySelector('.race .wrap')), table = box($('answers').querySelector('table')), offer = box(document.querySelector('.offer .wrap')), ask = box(document.querySelector('.questions .wrap')), five = document.querySelector('.five'), dot5 = box(five), ways = box(document.querySelector('.ways')), start = box($('start'));
  const pageL = box(document.querySelector('#answers .side')).l, left = wide ? Math.max(8, pageL - 16) : 9, right = W - left;
  const before = joins; path = []; marks = []; joins = [];
  const add = (x, y, bend = 'S', at = .7, inside = -1, when = null) => {      // inside: the held section it belongs to; when: how far through the hold, 0 to 1
    const last = path.at(-1), h = holds[inside]?.long ? holds[inside] : null, want = h && when !== null ? h.from + h.long * when : y - at * H, w = holds.map((_, i) => +(!!h && i === inside));
    if (!last) { path.push({ x, y, s: 0, w }); return; }
    const far = Math.hypot(x - last.x, y - last.y), s = Math.max(want, last.s + far * (h && when !== null ? .02 : .13)), n = Math.max(2, Math.ceil(far / 14));
    const [ax, ay, bx, by] = bend === 'in' ? [last.x, y, last.x, y] : bend === 'out' ? [x, last.y, x, last.y] : bend === 'H' ? [last.x, last.y, x, y] : [last.x, (last.y + y) / 2, x, (last.y + y) / 2];
    for (let i = 1; i <= n; i++) { const k = i / n, j = 1 - k; path.push({ x: j * j * j * last.x + 3 * j * j * k * ax + 3 * j * k * k * bx + k * k * k * x, y: j * j * j * last.y + 3 * j * j * k * ay + 3 * j * k * k * by + k * k * k * y, s: last.s + (s - last.s) * k, w: w.map((to, i) => { const soft = k * k * (3 - 2 * k); return last.w[i] + (to - last.w[i]) * soft; }) }); }
  };
  /* out of a held section: from here on, places are counted from where it lies once its hold is over */
  const leave = i => { const h = holds[i], l = path.at(-1); if (h.long) { const s = Math.max(l.s, h.from + h.long); path.push({ ...l, s }, { ...l, s, y: l.y + h.long, w: holds.map(() => 0) }); } };
  const mark = (e, name) => marks.push({ e, name, s: path.at(-1).s });
  const dots = chain.map(li => { const r = box(li); return [r.l + (wide ? (li === chain.at(-1) ? 11 : 6) : 11), r.t + (wide ? 10 : 14)]; });
  const stops = steps.map(li => { const r = box(li); return [r.l + 17, r.t + parseFloat(getComputedStyle(li, '::before').top) + 17]; });
  const run = (list, els, name, inside) => list.forEach(([x, y], i) => {                         // along a row on a wide screen, down a column on a phone
    const when = .01 + .74 * i / (list.length - 1);
    if (wide) add(x, y, i ? 'H' : 'in', .74 - .17 * i / (list.length - 1), inside, when); else add(x, y, 'S', .7, inside, when);
    mark(els[i], name);
  });

  const upto = document.querySelector('.upto');
  /* step 5 takes the light in. It stays inside while you read the two ways, then comes out underneath them. inner: where it reaches the 5, is gone, and comes out again */
  const choose = () => {
    const x = (dot5.l + dot5.r) / 2; add(x, dot5.t, 'S', .6, 10, .03); link[1] = path.length; inner[0] = path.length - 1; mark(five.closest('section'), 'done');
    add(x, (dot5.t + dot5.b) / 2, 'S', .6, 10, .06); inner[1] = path.length - 1; add(x, ways.b, 'S', .7, 10, .9); inner[2] = path.length - 1; add(x, ways.b + 24, 'S', .7, 10, 1);
  };
  const mid = wide ? (box(document.querySelector('.pitch')).r + W) / 2 : W / 2;
  add(mid, (world.t + world.b) / 2);
  if (wide) {
    const spread = box(holds[4].wrap), gap0 = box(document.querySelector('.spread ul')).l - 32, get = box(holds[5].wrap), fits = box(holds[6].wrap), gap = box(document.querySelector('.sample')).l - 32, gap2 = table.l - 32;
    add(mid, world.b - 10); add(gap0, spread.t + 90, 'S', .84, 4); add(gap0, spread.b - 90, 'S', .84, 4, .6); leave(4); add(gap, see.t + 90, 'S', .84); add(gap, see.b - 90, 'S', .98);
    add(left, see.b + 60); add(left, dots[0][1] - 60, 'S', .7, 0); run(dots, chain, 'on', 0); add(right, dots[0][1] + 110, 'out', .7, 0, .97); leave(0);
    add(right, race.t + 130, 'S', .7, 1); add(right, race.b - 60, 'S', .7, 1, .9); leave(1); add(right, get.t + 90, 'S', .84, 5); add(right, get.b - 90, 'S', .84, 5, .6); leave(5); add(gap2, table.t, 'S', .84); add(gap2, table.b, 'S', .95); add(left, fits.t + 90, 'S', .84, 6); add(left, fits.b - 90, 'S', .84, 6, .6); leave(6);
    add(left, offer.t + 60); add(left, stops[0][1] - 60, 'S', .7, 2); run(stops, steps, 'done', 2); add(offer.r - pageL, stops[3][1], 'H', .55, 2, .92); paidUp = path.at(-1); link[0] = path.length - 1; add(right, stops[3][1] + 40, 'out', .7, 2, .95); add(right, box($('flow')).b + 6, 'S', .7, 2, .99); leave(2);
    choose(); leave(10);
    for (const i of [7, 9, 8]) { const r = box(holds[i].wrap); add(right, r.t + 90, 'S', .84, i); add(right, r.b - 90, 'S', .84, i, .6); leave(i); }
    add(right, ask.t + 100, 'S', .84, 3); add(right, ask.b - 80, 'S', .92, 3, .5); leave(3);
  } else {
    add(left, world.b); add(left, dots[0][1] - 50, 'S', .7, 0); run(dots, chain, 'on', 0); add(left, dots.at(-1)[1] + 60, 'S', .7, 0, .95); leave(0);
    if (holds[1].long) { add(left, race.t + 100, 'S', .7, 1); add(left, race.b - 60, 'S', .7, 1, .9); leave(1); }
    add(left, stops[0][1] - 50, 'S', .7, 2); run(stops, steps, 'done', 2); paidUp = path.at(-1); add(stops[3][0], box(upto).t, 'S', .7, 2); mark(upto, 'shown'); add(stops[3][0], box(upto).b + 23, 'S', .7, 2, .95); link[0] = path.length - 1; leave(2);
    choose(); leave(10); add(left, box(document.querySelector('.free h2')).t - 12, 'S', .7);
    add(left, ask.t + 60, 'S', .8, 3); add(left, ask.b - 60, 'S', .8, 3, .5); leave(3);
    add(left, box(document.querySelector('.send')).b + 10);
  }

  way1 = path.findIndex(p => p.x === stops[0][0] && p.y === stops[0][1]);
  for (const p of path) p.dot = stops.some(([x, y]) => Math.hypot(p.x - x, p.y - y) < 17);      // under a step's number, where no line is drawn

  /* what each section keeps unlit until the light is level with it, or until it is on screen if that comes first: nothing in view waits */
  const level = y => path.find(p => p.y >= y)?.s ?? path.at(-1).s;
  for (const e of document.querySelectorAll('#biz,.sheet,#who,#say,#figs,#jobs,.see .fine,#events,#hand,.track,.qs details,.spread li,.shot,.get li,.kinds li,.both>div,.safe dl div,.photo')) { const r = box(e); marks.push({ e, name: 'shown', s: Math.min(level(r.t + Math.min(26, (r.b - r.t) / 2)), r.t - .92 * H) }); }
  for (const e of $('answers').querySelectorAll('tr')) { const s = box(e).t - .92 * H; marks.push({ e, name: 'shown', s }); if (e.parentNode === $('asks')) marks.push({ e, name: 'on', s: s + 10 }); }
  for (const m of marks.filter(m => m.e.matches('#chain li,.flow li'))) marks.push({ e: m.e, name: 'shown', s: m.s });
  const note = document.querySelector('.trace .fine'); marks.push({ e: note, name: 'shown', s: marks.findLast(m => m.e.parentNode === $('chain')).s + 20 });
  for (const m of marks) if (m.name === 'shown') m.e.classList.add('veil');

  /* the page may be too short for the light to get there: squeeze the last stretch so it always arrives */
  const end = document.documentElement.scrollHeight - H - 40, over = path.at(-1).s;
  if (over > end) { const from = path.findLast(p => p.s < end - H * .5)?.s ?? 0, fit = s => s <= from ? s : from + (s - from) * (end - from) / (over - from); path.forEach(p => { p.s = fit(p.s); }); marks.forEach(m => { m.s = fit(m.s); }); }

  /* the bird, placed as world.js places it: its heart, and where the light waits beside its head */
  const unit = wide ? Math.min(W * .19, (start.b - start.t) * .37) : W * .4, bx = wide ? W * .72 : W / 2, by = wide ? (start.t + start.b) / 2 : start.b - W * .46, wait = { x: bx + unit * .92, y: by - unit * .72 }, out = path.at(-1);
  dock = { out, wait, heart: { x: bx, y: by + unit * .1 }, go: Math.min(end, Math.max(out.s, by - H * .92)) };

  /* A section lights up when the light is level with its heading */
  lamps = [...document.querySelectorAll('main>section:not(.hero)')].map(e => { const h = box(e.querySelector('h2')), y = (h.t + h.b) / 2; return { e, s: Math.min(path.find(p => p.y >= y)?.s ?? dock.go, dock.go) }; });
  /* One light from each section, except the offer, whose line has somewhere of its own to go: out of the thing it shows, down into the empty space under it, and across to the main light */
  for (const [id, thing, part, boxed = 'none'] of [['spread', 'ul', .4], ['see', '.sheet', .8, '.sheet'], ['trace', '#chain', .5], ['race', '#auto', .5, '#auto .stage'], ['get', '.shot', .4, '.shot'], ['answers', 'table', .6], ['fits', '.kinds', .5], ['free', '.both', .5], ['safe', 'dl', .5], ['maker', '.photo', .5, '.photo'], ['questions', '.qs', .5]]) {
    const section = document.querySelector('.' + id), from = box(section.querySelector(thing)), gap = box(section.querySelector('.wrap')).b, inside = within(section.querySelector('.wrap')), h = holds[inside], beside = !wide && boxed !== 'none', x = beside ? from.r + 10 : from.l + (from.r - from.l) * part, end = path.find(p => p.y >= gap) ?? out;
    let y = from.b;
    for (const e of section.querySelectorAll('p,button')) { const q = document.createRange(); q.selectNodeContents(e); const t = box(q); if (t.b > y && t.l < x + 16 && t.r > x - 16) y = t.b; }      // start below any words in the way
    y = Math.min(y + 10, gap);
    /* where its energy runs: down both edges of a box, or in from both sides under anything without one. A phone has words
       right under its boxes, so there the light sits in the margin beside them */
    const frame = section.querySelector(boxed), e = frame && box(frame), reach = Math.min(300, W * .42);
    const rails = [-1, 1].map(d => { const at = e && (d < 0 ? e.l : e.r); if (beside && d > 0) return [[at, e.t + 16], [at, e.b - 16], [x, e.b], [x, y]]; return e ? [[at, e.t + 16], [at, e.b - 16], [at - d * 5, e.b - 5], [at - d * 16, e.b], [x, e.b], [x, y]] : [[Math.max(from.l, Math.min(from.r, x + d * reach)), y], [x, y]]; });
    /* it starts as soon as the thing is in view, and after the light has run along its row (in a held section, partway through the hold), so it is over while there is plenty left to see */
    const row = marks.findLast(m => m.name !== 'on' || m.e.parentNode === chain[0]?.parentNode ? section.contains(m.e) : false), go = Math.min(h ? h.from + h.long * (id === 'race' ? .9 : id === 'trace' || id === 'offer' ? .5 : .05) : Math.max(y - H * .92, row && wide ? row.s : 0), dock.go - 60), sides = rails.map(rail => { const long = rail.slice(1).map((p, i) => Math.hypot(p[0] - rail[i][0], p[1] - rail[i][1])); return { rail, long, all: long.reduce((a, b) => a + b, 0) }; });
    joins.push({ id, inside, boxed: boxed !== 'none', x, y, gap, sides, area: from, go, p: before.find(j => j.id === id)?.p ?? (now > go ? FILL + FLY : 0) });      // p: seconds into its own little show
  }
  document.documentElement.classList.toggle('reveals', !off);
  /* A section fades out as it leaves, before the next one fades in, so there is one thing to look at. All in scroll positions.
     On a phone, where a section can be taller than the screen, it only fades once its last lines are near the top */
  const [from1, to1, from2, to2] = wide ? [.88, .66, .7, .44] : [.9, .7, .46, .2];
  const quiet = holds[3].long && holds[3];      // the questions fade while they are still held, before anything of the last section shows
  fades = [...document.querySelectorAll('main>section')].map((e, i, all) => {
    const wrap = e.querySelector('.wrap') ?? e, pad = getComputedStyle(wrap), b = box(wrap), h = holds[within(wrap)], t = b.t + parseFloat(pad.paddingTop), end = b.b - (i ? parseFloat(pad.paddingBottom) : 0) + (h ? h.long : 0);
    const full = i ? t - to1 * H : -1, go = i === all.length - 1 ? Infinity : Math.max(end - from2 * H, full + 40, h ? h.from + h.long : 0);
    if (quiet && quiet.e === e) return { e: wrap, in: t - from1 * H, full, go: h.from + h.long * .84, gone: h.from + h.long };
    return { e: wrap, in: i ? t - from1 * H : -2, full, go, gone: go + (from2 - to2) * H };
  });
  const final = fades.at(-1); fades.push({ ...final, e: $('finale'), in: Math.max(final.in, quiet ? quiet.from + quiet.long : 0) }); final.in = fades.at(-1).in; for (const f of fades.slice(-2)) f.full = Math.max(f.full, f.in + H * .12);
  draw();
}

const ease = x => x * x * (3 - 2 * x), clamp = x => Math.max(0, Math.min(1, x));
function orb(x, y, r, light) {
  const g = pen.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${light})`); g.addColorStop(.18, `rgba(240,255,244,${light})`); g.addColorStop(.3, `rgba(180,239,196,${.5 * light})`); g.addColorStop(1, 'rgba(180,239,196,0)');
  pen.fillStyle = g; pen.fillRect(x - r, y - r, r * 2, r * 2);
}

/* The small light filling up, k from 0 to 1: the glow on the section's edges drains into it, with sparks */
function fill(j, k) {
  const c = ease(k), t = j.p, on = clamp(k * 5), { x, y } = j;
  pen.lineCap = 'butt';
  for (const { rail, long, all } of j.sides) {
    const at = d => { let i = 0; while (i < long.length - 1 && d > long[i]) d -= long[i++]; const f = clamp(d / (long[i] || 1)), a = rail[i], b = rail[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    const piece = (from, to, width, light) => { if (to <= from || light < .01) return; const n = Math.max(1, Math.ceil((to - from) / 8)); pen.beginPath(); for (let i = 0; i <= n; i++) pen.lineTo(...at(from + (to - from) * i / n)); pen.lineWidth = width; pen.strokeStyle = `rgba(190,246,206,${light})`; pen.stroke(); };
    const from = c * all, bits = 20, step = (all - from) / bits;
    for (let i = 0; i < bits; i++) { const light = on * ((i + .5) / bits) ** 1.3; piece(from + step * i, from + step * (i + 1), 6, .16 * light); piece(from + step * i, from + step * (i + 1), 1.6, .8 * light); }
    if (j.boxed) for (let i = 0; i < 3; i++) {                                                         // brighter runs of light, speeding up towards the dot
      const u = k * 1.5 - .1 - i * .2, d = u * u * all, tail = 30 + 60 * clamp(u); if (u <= 0 || d - tail > all) continue;
      for (let q = 0; q < 8; q++) piece(Math.max(0, d - tail * (q + 1) / 8), Math.min(all, d - tail * q / 8), 3.4 - q * .25, .95 * clamp(u * 4) * (1 - q / 8) ** 1.5);
    }
  }
  for (let i = 0; i < 28; i++) {                                                          // sparks lifted off the section itself, each making the trip once
    const u = clamp((k - i * .618 % 1 * .5) / .5), e = u * u * (1.6 - .6 * u), a = j.area, x0 = a.l + (a.r - a.l) * (i * .381 % 1), y0 = a.b - Math.min(a.b - a.t, 190) * (i * .271 % 1), light = Math.sin(Math.PI * Math.sqrt(u));
    if (light < .02) continue;
    pen.fillStyle = `rgba(225,252,233,${.9 * light})`; pen.beginPath(); pen.arc(x0 + (x - x0) * e, y0 + (y - y0) * e, 1.5, 0, 7); pen.fill();
  }
  orb(x, y, 7 + 17 * c + 1.2 * Math.sin(t * 9) * c, (.35 + .65 * c) * on);
}

/* That light on its way to wherever the main one is now, k from 0 to 1, with a tail */
function drop(j, k, head) {
  const low = j.gap, at = k => { const e = k * k * (1.7 - .7 * k), f = 1 - e, a = f * f * f, b = 3 * f * f * e, c = 3 * f * e * e, d = e * e * e; return [a * j.x + b * j.x + c * head.x + d * head.x, a * j.y + b * j.gap + c * low + d * head.y]; };
  pen.lineCap = 'butt';
  for (let i = 0, n = 26; i < n; i++) { const a = at(Math.max(0, k - .013 * (i + 1.15))), b = at(Math.max(0, k - .013 * i)); pen.beginPath(); pen.moveTo(...a); pen.lineTo(...b); pen.lineWidth = 3.6 - i * .11; pen.strokeStyle = `rgba(190,246,206,${.8 * (1 - i / n) ** 1.4})`; pen.stroke(); }
  orb(...at(k), 24, 1);
}

/* Where the light is, q seconds into the end */
function ending(q) {
  const { out, wait, heart } = dock, mix = (a, b, k) => a + (b - a) * k, u = clamp((q - COME) / HOVER);
  if (q < COME) { const k = ease(clamp(q / COME)), j = 1 - k, low = Math.max(out.y, wait.y) - 30; return [j * j * j * out.x + 3 * j * j * k * out.x + 3 * j * k * k * mix(out.x, wait.x, .8) + k * k * k * wait.x, j * j * j * out.y + 3 * j * j * k * mix(out.y, low, .6) + 3 * j * k * k * (wait.y + 40) + k * k * k * wait.y]; }
  if (q < COME + HOVER) { const calm = Math.sin(Math.PI * u); return [wait.x + Math.sin(u * 9) * 11 * calm, wait.y + Math.sin(u * 12.5) * 9 * calm]; }
  const k = clamp((q - COME - HOVER) / BITE) ** 2; return [mix(wait.x, heart.x, k), mix(wait.y, heart.y, k) - Math.sin(Math.PI * k) * 46];
}

/* The flash where the two lights meet: a bloom and a few sparks, over in under a second */
function flash(x, y, k) {
  const out = 1 - (1 - k) ** 3, fade = (1 - k) ** 2, r = 34 + 26 * out, g = pen.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${fade})`); g.addColorStop(.25, `rgba(205,250,218,${.7 * fade})`); g.addColorStop(1, 'rgba(180,239,196,0)');
  pen.fillStyle = g; pen.fillRect(x - r, y - r, r * 2, r * 2);
  pen.fillStyle = `rgba(235,255,240,${1 - k})`;
  for (let i = 0; i < 14; i++) { const way = i * 2.4, d = (22 + i * 37 % 34) * out; pen.beginPath(); pen.arc(x + Math.cos(way) * d, y + Math.sin(way) * d + 10 * k * k, 2 * (1 - k) + .3, 0, 7); pen.fill(); }
}

function draw() {
  /* things come out as the light reaches them, and go back in when it runs back up. Two exceptions, both until you scroll back:
     a section you jumped to from the menu, and an example you picked (.again), show all they have */
  const passed = slow() ? now : Math.max(now, scrollY - H * .15);
  if (jumped?.going && Math.abs(scrollY - jumped.at) < 40) jumped.going = false; if (jumped && !jumped.going && scrollY < jumped.at - 60) jumped = null;
  if (picked !== null && scrollY < picked - 30) { picked = null; $('chain').classList.remove('again'); }
  for (const m of marks) if (m.name !== 'shown') m.e.classList.toggle(m.name, off || now >= m.s - 1); else m.e.classList.toggle('shown', off || passed >= m.s - 1 || !!jumped?.e.contains(m.e) || m.e.parentNode.classList.contains('again'));
  for (const l of lamps) { if (!off && now >= l.s) l.e.classList.add('lit'); else if (off || now < l.s - H * .25) l.e.classList.remove('lit'); }      // some slack, so small scrolls don't make it blink
  for (const f of fades) { const o = off ? 1 : Math.min(clamp((scrollY - f.in) / (f.full - f.in)), 1 - clamp((scrollY - f.go) / (f.gone - f.go))), v = o > .995 ? '' : o.toFixed(3); if (f.v !== v) f.e.style.opacity = f.v = v; }
  /* "You pay nothing" and its line keep level with the light from the first step to the last */
  const first = marks.find(m => m.name === 'done' && m.e.parentNode.parentNode === $('flow'))?.s ?? 0, final = paidUp?.s ?? 0, n5 = path.findIndex(p => p.s > now), ends = [path.find(p => p.s >= first)?.x ?? 0, paidUp?.x ?? 0];
  const paid = off || jumped?.e.contains($('flow')) || now >= final - 1 ? 1 : now <= first || n5 < 1 ? 0 : clamp((path[n5 - 1].x + (path[n5].x - path[n5 - 1].x) * (now - path[n5 - 1].s) / (path[n5].s - path[n5 - 1].s || 1) - ends[0]) / (ends[1] - ends[0] || 1));
  $('flow').style.setProperty('--paid', paid.toFixed(4));
  if (!pen) return;
  /* while a section is held, the canvas is held with it, so the two can't drift apart between drawings */
  const slides = holds.map((_, i) => slide(i)), fixed = holds.some((h, i) => slides[i] > 0 && slides[i] < h.long), top = fixed ? scrollY - SPARE : Math.max(0, Math.min(room - tall, Math.floor(scrollY) - SPARE)), foot = top + tall;
  for (const p of path) { p.v = p.y; for (let i = 0; i < slides.length; i++) p.v += p.w[i] * slides[i]; }      // where it is now
  canvas.style.position = fixed ? 'fixed' : ''; canvas.style.transform = `translateY(${fixed ? -SPARE : top}px)`; pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, tall); pen.translate(0, -top);      // from here on, places are places on the page
  if (off || now < 4 || !path.length) return;
  let n = path.findIndex(p => p.s > now); if (n < 0) n = path.length; if (n < 1) return;
  if (q > 0) n = path.length;
  const a = path[n - 1], b = path[n] ?? a, k = b.s > a.s ? (now - a.s) / (b.s - a.s) : 0, head = { x: a.x + (b.x - a.x) * k, y: a.v + (b.v - a.v) * k };
  if (q > 0) [head.x, head.y] = ending(q);
  const i5 = n - 1 + k, out5 = q > 0 || i5 <= inner[0] ? 1 : i5 < inner[1] ? 1 - (i5 - inner[0]) / (inner[1] - inner[0]) : clamp((i5 - inner[2]) / 1.5), hidden = i5 > inner[0] && i5 < inner[2];      // how much of the light is outside step 5
  const show = Math.min(1, now / 80) * clamp(MEAL + 1 - q), eaten = q >= MEAL;
  pen.lineCap = 'round'; pen.lineJoin = 'round';
  const line = (from, to, width, colour, tip) => { pen.beginPath(); let on = false, far = null; for (let i = Math.max(0, from); i < to; i++) { const p = path[i]; if (p.dot || i > inner[0] && i < inner[2]) { on = false; far = null; continue; } const out = p.v < top - 20 || p.v > foot + 20; if (on) pen.lineTo(p.x, p.v); else if (!out) { if (far) { pen.moveTo(far.x, far.v); pen.lineTo(p.x, p.v); } else pen.moveTo(p.x, p.v); } on = !out; far = out ? p : null; } if (tip && on && !hidden) pen.lineTo(q > 0 ? dock.out.x : head.x, q > 0 ? dock.out.y : head.y); pen.lineWidth = width; pen.strokeStyle = colour; pen.stroke(); };
  const joined = joins.filter(j => j.p >= FILL + FLY);      // brighter with each one
  line(0, n, 1.2, `rgba(180,239,196,${(.17 + .025 * joined.length) * show})`, true);
  line(way1, link[1], 2, `rgba(180,239,196,${.22 * show})`);      // faint all along the steps and on to the 5, so the line has no gaps ahead of the light
  line(link[0], Math.min(n, link[1]), 3, `rgba(180,239,196,${.85 * show})`, n > link[0] && n < link[1]);      // the end of the free month leads on to step 5
  for (let i = 0; i < 5; i++) line(n - 26 + i * 5, n, 1 + i * (.42 + .04 * joined.length), `rgba(200,245,212,${.16 * show * clamp(1 - q)})`, true);
  if (q > 0 && !eaten) { pen.lineCap = 'butt'; for (let i = 0; i < 30; i++) { pen.beginPath(); pen.moveTo(...ending(Math.max(0, q - .022 * i))); pen.lineTo(...ending(Math.max(0, q - .022 * (i + 1.15)))); pen.lineWidth = 3.4 - i * .1; pen.strokeStyle = `rgba(200,245,212,${.7 * (1 - i / 30) ** 1.5})`; pen.stroke(); } }
  for (const j of joins) {
    if (j.p <= 0 || j.p >= FILL + FLY) continue;
    const down = slides[j.inside] ?? 0; pen.save(); pen.translate(0, down);
    if (j.p < FILL) fill(j, j.p / FILL); else drop(j, (j.p - FILL) / FLY, { x: head.x, y: head.y - down });
    pen.restore();
  }
  const x = head.x, y = head.y, r = 26 + joined.length * 1.6 + 7 * clamp((q - COME) / HOVER), leave = eaten ? 0 : out5, g = pen.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${show * leave})`); g.addColorStop(.14, `rgba(235,255,240,${.95 * show * leave})`); g.addColorStop(.24, `rgba(180,239,196,${.4 * show * leave})`); g.addColorStop(1, 'rgba(180,239,196,0)');
  pen.fillStyle = g; pen.fillRect(x - r, y - r, r * 2, r * 2);
  for (const p of picks) {                                                                                // a system picked in the last section, on its way into the bird, or back out
    const k = clamp(p.k), at = k => { const e = p.back ? 1 - ease(k) : k * k * (1.9 - .9 * k), j = 1 - e, [ax, ay, bx, by] = p.way; return [j * j * ax + 2 * j * e * (ax + bx) / 2 + e * e * bx, j * j * ay + 2 * j * e * (Math.min(ay, by) - 90) + e * e * by]; };
    for (let i = 0; i < 22; i++) { pen.beginPath(); pen.moveTo(...at(clamp(k - .014 * (i + 1.15)))); pen.lineTo(...at(clamp(k - .014 * i))); pen.lineCap = 'butt'; pen.lineWidth = 3.4 - i * .12; pen.strokeStyle = `rgba(190,246,206,${.75 * (1 - i / 22) ** 1.4})`; pen.stroke(); }
    orb(...at(k), 22, 1);
  }
  for (const b of bursts) flash(x, y, Math.min(1, (performance.now() - b) / 800));
}
/* the held section the light is in now, while you are still there to see it: it isn't hurried through */
const slow = () => holds.find(h => h.long && now > h.from && now < h.from + h.long && scrollY > h.from - H * .2 && scrollY < h.from + h.long + H * .2);
const due = j => now > j.go ? FILL + FLY : now < j.go - 60 ? 0 : j.p;
const meal = () => !dock ? 0 : now >= dock.go - 1 ? MEAL + 1 : now < dock.go - 90 ? 0 : q;
const feast = (fed, burst) => document.dispatchEvent(new CustomEvent('feast', { detail: { fed, burst } }));
function frame(time) {
  const dt = Math.min(.05, last ? (time - last) / 1000 : .016), gap = scrollY - now; last = time;
  const h = slow(), most = h ? h.long / h.secs * dt * (gap < 0 ? 2.5 : 1) : Infinity;
  now = Math.abs(gap) < .5 ? scrollY : now + Math.max(-most, Math.min(most, gap * (1 - Math.exp(-10 * dt))));                                // the light glides after the scroll
  for (const j of joins) {
    const to = due(j), was = j.p; if (to === was) continue;
    if (j.p === 0 && Math.abs(j.y + slide(j.inside) - scrollY - H / 2) > H) { j.p = to; continue; }                          // jumped past it: nothing to see
    const late = 1 + 4 * clamp((scrollY - j.go) / H - .25);                                               // scrolled well past it: hurry up
    j.p = to > was ? Math.min(to, was + dt * late) : Math.max(to, was - dt * 2.5);
    if (j.p >= FILL + FLY) bursts.push(time);
  }
  const fed = q >= MEAL, end = meal();                                                                    // the end waits until the last section's light is on its way
  if (end !== q && (end < q || joins.every(j => j.p >= FILL))) q = end > q ? Math.min(end, q + dt) : Math.max(end, q - dt * 2.5);
  if (fed !== q >= MEAL) feast(!fed, true);
  for (const p of picks) if ((p.k += dt / 1.15) >= 1 && !p.back) document.dispatchEvent(new CustomEvent('landed'));
  picks = picks.filter(p => p.k < 1);
  bursts = bursts.filter(b => time - b < 800);
  draw(); if ((now !== scrollY || bursts.length || picks.length || meal() !== q || joins.some(j => due(j) !== j.p)) && !off) requestAnimationFrame(frame); else { ticking = false; last = 0; }
}
const go = () => { if (!ticking && !off) { ticking = true; requestAnimationFrame(frame); } };
document.addEventListener('lighter', () => { plan(); go(); });
/* pick.js: a system was tapped */
document.addEventListener('pick', e => { if (off || !dock) return; const r = e.detail.from.getBoundingClientRect(); picks.push({ k: 0, back: !e.detail.on, way: [(r.left + r.right) / 2, (r.top + r.bottom) / 2 + scrollY, dock.heart.x, dock.heart.y] }); go(); });
addEventListener('scroll', go, { passive: true });
document.addEventListener('motion', e => { off = !e.detail || !pen; document.documentElement.classList.toggle('reveals', !off); now = scrollY; bursts = []; for (const j of joins) j.p = due(j); q = meal(); feast(q >= MEAL, false); draw(); go(); });
new ResizeObserver(plan).observe(main); addEventListener('resize', plan);
new MutationObserver(() => { picked = scrollY; plan(); }).observe($('chain'), { childList: true });
/* A menu link goes straight to a section, so everything in it shows on arrival */
const land = hash => { const to = document.getElementById(hash.slice(1)), e = to?.closest('main>section'); if (e) { const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; jumped = { e, at: Math.max(0, to.getBoundingClientRect().top + scrollY - pad - (parseFloat(getComputedStyle(to).scrollMarginTop) || 0)), going: true }; go(); } return to; };
for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener('click', () => land(a.hash));
plan(); land(location.hash)?.scrollIntoView({ behavior: 'instant' });      // the holds moved it
document.fonts.ready.then(plan);
}
