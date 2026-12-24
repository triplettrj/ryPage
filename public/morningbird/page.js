{
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const cap = s => s[0].toUpperCase() + s.slice(1);
const wait = ms => new Promise(r => setTimeout(r, ms));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* The offer */
for (const e of document.querySelectorAll('[data-trial]')) e.textContent = e.dataset.trial === 'cap' ? cap(OFFER.trial) : OFFER.trial;
$('slogan').textContent = OFFER.slogan;
$('contact').href = OFFER.contact;
for (const [ask, from] of ASKS) { const tr = el('tr'); const cell = el('td'), box = el('span', 'from-cell'); box.innerHTML = sprite(ICONS[from.split(/[ ,]/)[0]]); box.append(from); cell.append(box);
  tr.append(el('td', '', ask), cell); $('asks').append(tr); }

/* Pixel pieces: flapping birds, stepped edges between sections, and the pause button */
for (const e of document.querySelectorAll('[data-bird]')) e.innerHTML = flyingBird();
$('worker').innerHTML = WORKER.map(w => sprite(w)).join('');
for (const e of document.querySelectorAll('.edge')) {
  let n = e.dataset.c.length * 7919; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
  e.innerHTML = Array.from({ length: 280 }, (_, i) => `<i style="height:${1 + (rnd() * 3 | 0)}em"></i>${rnd() < .22 ? `<b style="left:${i}em;bottom:${3 + (rnd() * 3 | 0)}em;animation-delay:${-rnd() * 6}s"></b>` : ''}`).join('');
}
let moving = !still;
$('pause').hidden = still;
$('pause').onclick = () => {
  moving = !moving; $('pause').textContent = moving ? 'Pause motion' : 'Play motion';
  document.documentElement.classList.toggle('paused', !moving);
  document.dispatchEvent(new CustomEvent('motion', { detail: moving }));
};

/* The bird travels along the steps as they scroll past */
{
  const flow = $('flow'), steps = [...flow.querySelectorAll('li')], bird = flow.querySelector('.courier');
  const place = () => {
    const box = flow.getBoundingClientRect(), wide = innerWidth > 900;
    const k = still ? 1 : Math.min(1, Math.max(0, (innerHeight * (wide ? .85 : .6) - box.top) / (wide ? innerHeight * .55 : box.height)));
    const at = k * (steps.length - 1), i = Math.min(steps.length - 2, Math.floor(at)), dot = s => { const r = s.getBoundingClientRect(), top = parseFloat(getComputedStyle(s, '::before').top); return [r.left - box.left + 15, r.top - box.top + top]; };
    const [a, b] = [dot(steps[i]), dot(steps[i + 1])];
    bird.style.transform = `translate(${Math.round(a[0] + (b[0] - a[0]) * (at - i))}px,${Math.round(a[1] + (b[1] - a[1]) * (at - i))}px)`;
    steps.forEach((s, j) => s.classList.toggle('done', j <= at + .05));
  };
  let queued = false; const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); place();
}

/* The sample page: pick a business, a person, tick the jobs */
let biz = Object.keys(SAMPLES)[0], who = 0;
const done = new Set();
const NUMBER = ['Nothing needs you', 'One thing needs you', 'Two things need you', 'Three things need you'];
const key = i => [biz, who, i].join();

function choices(box, names, current, choose) {
  box.replaceChildren(...names.map((name, i) => {
    const b = el('button', '', name);
    b.type = 'button';
    b.setAttribute('aria-pressed', i === current);
    b.onclick = () => { choose(i); box.children[i].focus(); };
    return b;
  }));
}
function headline() {
  const left = SAMPLES[biz][who][2].filter((_, i) => !done.has(key(i))).length;
  $('say').textContent = NUMBER[left] + ' today';
}
function draw() {
  const names = Object.keys(SAMPLES), [, figs, jobs] = SAMPLES[biz][who];
  choices($('biz'), names, names.indexOf(biz), i => { biz = names[i]; who = 0; draw(); });
  choices($('who'), SAMPLES[biz].map(v => v[0]), who, i => { who = i; draw(); });
  $('figs').replaceChildren(...figs.map(([n, label, from]) => {
    const d = el('div'); d.append(el('dt', '', label), el('dd', 'n', n), el('dd', 'from', from)); return d;
  }));
  $('jobs').replaceChildren(...jobs.map(([job, from], i) => {
    const li = el('li'), l = el('label'), c = el('input');
    c.type = 'checkbox'; c.id = 'job' + i; c.checked = done.has(key(i));
    c.onchange = () => { done[c.checked ? 'add' : 'delete'](key(i)); headline(); };
    l.append(c, el('span', '', job), el('span', 'from', from)); li.append(l); return li;
  }));
  headline(); roll();
}
let rolls = 0;
function roll() {
  const me = ++rolls, cells = [...document.querySelectorAll('#figs .n')], real = cells.map(c => c.textContent);
  if (still || !drawn) { drawn = true; return; }
  cells.forEach(c => c.setAttribute('aria-label', c.textContent));
  let n = 0; const tick = () => {
    if (me !== rolls) return;
    cells.forEach((c, i) => { c.textContent = [...real[i]].map((ch, k) => /\d/.test(ch) && n < 4 + k * 2 ? Math.random() * 10 | 0 : ch).join(''); });
    if (n++ < 18) setTimeout(tick, 40);
  };
  tick();
}
let drawn = false;
draw();

/* The race: the same twelve files, by hand and all at once */
const TINT = ['#e8a78f', '#efd37a', '#7fc4a2', '#8fb8d8', '#c98f63', '#b9b3e0'];
const at = (e, x, y) => { e.style.left = x + '%'; e.style.top = y + '%'; };
const home = i => [4 + (i % 2) * 10, 8 + (i >> 1) * 14.5];
const slot = i => [74, 11 + i * 6.4];
function lane(id) {
  const stage = document.querySelector(`#${id} .stage`), sheet = stage.querySelector('.target');
  const rows = TINT.flatMap(c => [c, c]).map(c => { const r = el('i'); r.style.setProperty('--c', c); sheet.append(r); return r; });
  const files = rows.map((_, i) => { const f = el('span', 'file'); f.style.background = TINT[i >> 1]; stage.append(f); return f; });
  return { stage, rows, files, now: $(id + 'Now') };
}
const H = lane('hand'), A = lane('auto');
let run = 0;
function reset(l) {
  l.stage.classList.add('snap'); l.stage.classList.remove('busy');
  l.files.forEach((f, i) => { at(f, ...home(i)); f.classList.remove('gone', 'bad'); });
  l.rows.forEach(r => r.classList.remove('on'));
  l.stage.offsetWidth; l.stage.classList.remove('snap');
}
async function byHand(id) {
  H.stage.classList.add('busy');
  for (let i = 0; i < 12; i++) {
    const f = H.files[i];
    H.now.textContent = `Copying file ${i + 1} of 12`;
    at(f, 47, 52); await wait(650); if (id !== run) return;
    if (i % 4 === 3) { f.classList.add('bad'); H.now.textContent = 'The dates don’t match. Fixing them'; await wait(1500); if (id !== run) return; f.classList.remove('bad'); }
    at(f, ...slot(i)); await wait(600); if (id !== run) return;
    f.classList.add('gone'); H.rows[i].classList.add('on');
  }
  H.stage.classList.remove('busy');
  H.now.textContent = 'Finished. Same again next week';
}
async function byItself(id) {
  A.stage.classList.add('busy'); A.now.textContent = 'Collecting from six systems';
  A.files.forEach((f, i) => { f.style.transitionDelay = i * 35 + 'ms'; at(f, 46, 44); });
  await wait(1250); if (id !== run) return;
  A.files.forEach((f, i) => { f.style.transitionDelay = i * 45 + 'ms'; at(f, ...slot(i)); });
  await wait(1250); if (id !== run) return;
  A.files.forEach(f => { f.style.transitionDelay = ''; f.classList.add('gone'); });
  A.rows.forEach(r => r.classList.add('on'));
  A.stage.classList.remove('busy'); A.now.textContent = 'Finished. Nobody had to touch it';
}
function finish() {
  for (const l of [H, A]) { l.files.forEach(f => f.classList.add('gone')); l.rows.forEach(r => r.classList.add('on')); }
  H.now.textContent = 'Twelve files copied, one at a time'; A.now.textContent = 'Nobody had to touch it';
}
function play() { const id = ++run; reset(H); reset(A); byHand(id); byItself(id); }
reset(H); reset(A);
if (still) { finish(); $('replay').hidden = true; }
else {
  H.now.textContent = A.now.textContent = 'Ready';
  const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen.disconnect(); play(); } }, { threshold: .5 });
  seen.observe(H.stage);
  $('replay').onclick = play;
}
}
