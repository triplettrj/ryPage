/* The light that follows you down the page. It leaves the globe, runs beside the words, passes along the "One thing happens"
   systems and the steps of the offer, and ends in the bird. As it leaves each section, a smaller light comes out of that
   section and joins it, so it arrives a little brighter. Scrolling moves them all; they never move the scrolling.
   It is drawn on one see-through canvas the size of the window, and only while it moves. */
{
const canvas = document.getElementById('thread'), pen = canvas.getContext('2d'), $ = id => document.getElementById(id), main = $('main');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let off = still || !pen, path = [], marks = [], joins = [], W = 0, H = 0, now = scrollY, ticking = false;

/* Points along the way: { x, y, s }, where s is how far down the page is scrolled when the light gets there */
function plan() {
  W = document.documentElement.clientWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = W * dpr; canvas.height = H * dpr; pen?.setTransform(dpr, 0, 0, dpr, 0, 0);
  const box = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY }; };
  const wide = W > 900, world = box($('world')), words = box(document.querySelector('.pitch h1')), see = box($('see')), chain = [...$('chain').children], steps = [...$('flow').querySelectorAll('li')];
  const race = box(document.querySelector('.race')), table = box($('answers').querySelector('table')), offer = box($('offer')), ask = box($('questions')), start = box($('start'));
  const pageL = box(document.querySelector('#answers .side')).l, left = wide ? Math.max(8, pageL - 16) : 9, right = W - left;
  path = []; marks = []; joins = [];
  const add = (x, y, bend = 'S', at = .6) => {
    const last = path.at(-1), want = y - at * H;
    if (!last) { path.push({ x, y, s: 0 }); return; }
    const far = Math.hypot(x - last.x, y - last.y), s = Math.max(want, last.s + far * .3), n = Math.max(2, Math.ceil(far / 14));
    const [ax, ay, bx, by] = bend === 'in' ? [last.x, y, last.x, y] : bend === 'out' ? [x, last.y, x, last.y] : bend === 'H' ? [last.x, last.y, x, y] : [last.x, (last.y + y) / 2, x, (last.y + y) / 2];
    for (let i = 1; i <= n; i++) { const k = i / n, j = 1 - k; path.push({ x: j * j * j * last.x + 3 * j * j * k * ax + 3 * j * k * k * bx + k * k * k * x, y: j * j * j * last.y + 3 * j * j * k * ay + 3 * j * k * k * by + k * k * k * y, s: last.s + (s - last.s) * k }); }
  };
  const mark = (e, name) => marks.push({ e, name, s: path.at(-1).s });
  const dots = chain.map(li => { const r = box(li); return [r.l + (wide ? (li === chain.at(-1) ? 11 : 6) : 11), r.t + (wide ? 10 : 14)]; });
  const stops = steps.map(li => { const r = box(li); return [r.l + 17, r.t + parseFloat(getComputedStyle(li, '::before').top) + 17]; });
  const run = (list, els, name) => list.forEach(([x, y], i) => {                         // along a row on a wide screen, down a column on a phone
    if (wide) add(x, y, i ? 'H' : 'in', .64 - .26 * i / (list.length - 1)); else add(x, y);
    mark(els[i], name);
  });

  const mid = wide ? (box(document.querySelector('.pitch')).r + W) / 2 : W / 2;
  add(mid, (world.t + world.b) / 2);
  if (wide) {
    const gap = box(document.querySelector('.sample')).l - 32, gap2 = table.l - 32;
    add(mid, world.b - 10); add(gap, see.t + 90); add(gap, see.b - 90);
    add(left, see.b + 60); add(left, dots[0][1] - 60); run(dots, chain, 'on'); add(right, dots[0][1] + 110, 'out');
    add(right, race.b - 60); add(gap2, table.t); add(gap2, table.b);
    add(left, offer.t + 60); add(left, stops[0][1] - 60); run(stops, steps, 'done'); add(right - 40, stops[4][1], 'H', .36); add(right, stops[4][1] + 50, 'out');
    add(right, ask.b - 80); add(W * .72, (start.t + start.b) / 2);
  } else {
    add(left, world.b); add(left, dots[0][1] - 50); run(dots, chain, 'on'); add(left, dots.at(-1)[1] + 60);
    add(left, stops[0][1] - 50); run(stops, steps, 'done'); add(left, stops[4][1] + 60);
    add(left, box($('contact')).b + 10); add(W / 2, start.b - W * .46);
  }
  for (const row of $('asks').children) { const r = box(row); marks.push({ e: row, name: 'on', s: (r.t + r.b) / 2 - .6 * H }); }

  /* the page may be too short for the light to finish: squeeze the last stretch so it always arrives */
  const end = document.documentElement.scrollHeight - H - 6, over = path.at(-1).s;
  if (over > end) { const from = path.findLast(p => p.s < end - H * .5)?.s ?? 0, fit = s => s <= from ? s : from + (s - from) * (end - from) / (over - from); path.forEach(p => { p.s = fit(p.s); }); marks.forEach(m => { m.s = fit(m.s); }); }

  /* One light from each section: out of the thing it shows, down into the empty space under it, and across to the main light */
  for (const [id, thing, part] of [['see', '.sheet', .8], ['trace', '#chain', .5], ['race', '#auto', .5], ['answers', 'table', .6], ['offer', '#flow', .5], ['questions', '.qs', .5]]) {
    const section = document.querySelector('.' + id), from = box(section.querySelector(thing)), gap = box(section).b, x = from.l + (from.r - from.l) * part, end = path.find(p => p.y >= gap);
    if (!end) continue;
    let y = from.b;
    for (const e of section.querySelectorAll('p,button')) { const q = document.createRange(); q.selectNodeContents(e); const t = box(q); if (t.b > y && t.l < x + 16 && t.r > x - 16) y = t.b; }      // start below any words in the way
    joins.push({ x, y: Math.min(y + 8, gap), gap, end, s: end.s, span: H * .36 });
  }
  draw();
}

/* A small light at k of its way, from 0 to 1, with a short tail */
function drop(j, k) {
  const at = k => { const e = k * k * (1.7 - .7 * k), f = 1 - e, a = f * f * f, b = 3 * f * f * e, c = 3 * f * e * e, d = e * e * e; return [a * j.x + b * j.x + c * (j.x + j.end.x) / 2 + d * j.end.x, a * j.y + (b + c) * j.gap + d * j.end.y - scrollY]; };
  const show = Math.min(1, k * 6), [x, y] = at(k), r = 15;
  for (let i = 0; i < 12; i++) { const a = at(Math.max(0, k - .016 * (i + 1))), b = at(Math.max(0, k - .016 * i)); pen.beginPath(); pen.moveTo(...a); pen.lineTo(...b); pen.lineWidth = 2.2 - i * .13; pen.strokeStyle = `rgba(180,239,196,${.6 * show * (1 - i / 12)})`; pen.stroke(); }
  const g = pen.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${show})`); g.addColorStop(.17, `rgba(225,252,233,${.9 * show})`); g.addColorStop(.3, `rgba(180,239,196,${.3 * show})`); g.addColorStop(1, 'rgba(180,239,196,0)');
  pen.fillStyle = g; pen.fillRect(x - r, y - r, r * 2, r * 2);
}

function draw() {
  for (const m of marks) m.e.classList.toggle(m.name, off || now >= m.s - 1);
  pen?.clearRect(0, 0, W, H);
  if (off || now < 4 || !path.length) return;
  let n = path.findIndex(p => p.s > now); if (n < 0) n = path.length; if (n < 1) return;
  const a = path[n - 1], b = path[n] ?? a, k = b.s > a.s ? (now - a.s) / (b.s - a.s) : 0, head = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, top = scrollY;
  const show = Math.min(1, now / 80, Math.max(0, (path.at(-1).s - now) / 140)), leave = n >= path.length ? 0 : 1;
  pen.lineCap = 'round'; pen.lineJoin = 'round';
  const line = (from, to, width, colour, tip) => { pen.beginPath(); let on = false; for (let i = Math.max(0, from); i < to; i++) { const p = path[i], y = p.y - top; if (y < -60 || y > H + 60) { on = false; continue; } on ? pen.lineTo(p.x, y) : pen.moveTo(p.x, y); on = true; } if (tip && on) pen.lineTo(head.x, head.y - top); pen.lineWidth = width; pen.strokeStyle = colour; pen.stroke(); };
  const joined = joins.filter(j => now >= j.s), flash = joined.length ? Math.exp((joined.at(-1).s - now) / 60) : 0;      // brighter with each one, with a short flash as it lands
  line(0, n, 1.2, `rgba(180,239,196,${(.17 + .025 * joined.length) * show})`, true);
  for (let i = 0; i < 5; i++) line(n - 26 + i * 5, n, 1 + i * (.42 + .04 * joined.length), `rgba(200,245,212,${.16 * show})`, true);
  for (const j of joins) { const k = 1 - (j.s - now) / j.span; if (k > 0 && k < 1) drop(j, k); }
  const x = head.x, y = head.y - top, r = 26 + joined.length * 1.4 + flash * 7, g = pen.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${show * leave})`); g.addColorStop(.14, `rgba(235,255,240,${.95 * show * leave})`); g.addColorStop(.24, `rgba(180,239,196,${.4 * show * leave})`); g.addColorStop(1, 'rgba(180,239,196,0)');
  pen.fillStyle = g; pen.fillRect(x - r, y - r, r * 2, r * 2);
}
function frame() {
  const gap = scrollY - now; now = Math.abs(gap) < .5 ? scrollY : now + gap * .16;      // the light glides after the scroll
  draw(); if (now !== scrollY && !off) requestAnimationFrame(frame); else ticking = false;
}
const go = () => { if (!ticking && !off) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', go, { passive: true });
document.addEventListener('motion', e => { off = !e.detail || !pen; now = scrollY; draw(); });
new ResizeObserver(plan).observe(main); addEventListener('resize', plan);
new MutationObserver(plan).observe($('chain'), { childList: true });
document.fonts.ready.then(plan);
}
