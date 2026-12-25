{
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const cap = s => s[0].toUpperCase() + s.slice(1);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* The offer */
for (const e of document.querySelectorAll('[data-trial]')) e.textContent = e.dataset.trial === 'cap' ? cap(OFFER.trial) : OFFER.trial;
$('slogan').textContent = OFFER.slogan;
for (const a of document.querySelectorAll('[data-line]')) { a.hidden = !OFFER.line; a.href = `https://line.me/ti/p/~${OFFER.line}`; }
for (const e of document.querySelectorAll('[data-id]')) e.textContent = OFFER.line;
for (const a of document.querySelectorAll('[data-write]')) { a.href = `mailto:${OFFER.email}?subject=${encodeURIComponent('MorningBird')}`; if ('address' in a.dataset) a.textContent = OFFER.email; }
for (const [ask, from] of ASKS) { const tr = el('tr'); tr.append(el('td', '', ask), el('td', '', from)); $('asks').append(tr); }

/* The pause button */
let moving = !still;
$('pause').hidden = still;
$('pause').onclick = () => {
  moving = !moving; $('pause').textContent = moving ? 'Pause motion' : 'Play motion';
  document.documentElement.classList.toggle('paused', !moving);
  document.dispatchEvent(new CustomEvent('motion', { detail: moving }));
};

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
if (!still) { const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen.disconnect(); roll(); } }, { threshold: .6 }); seen.observe($('figs')); }

/* One event, followed from system to system */
{
  const names = Object.keys(EVENTS); let on = 0;
  const show = () => {
    choices($('events'), names, on, i => { on = i; $('chain').classList.add('again'); show(); });
    $('chain').replaceChildren(...EVENTS[names[on]].map(([system, text], i) => { const li = el('li'); li.style.setProperty('--i', i); li.append(el('b', '', system), el('p', '', text)); return li; }));
  };
  show();
}
}
