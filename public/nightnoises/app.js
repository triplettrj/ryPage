import {
  KINDS, TAGS, BLOAT, MOOD, TRIPS, METRICS, EVIDENCE, makeRng, sampleNights, sleep, value, headline, summary, hoursOf,
  moon, findings, suspects, usable, metricValue, metricRate, mean, fmt,
} from './nights.js';
import { play, stop, wake, samples, canPlay } from './sound.js';

const $ = id => document.getElementById(id);
const HOUR = 3600e3, NIGHT_SECONDS = 20;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const time = t => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const day = (t, weekday = 'short') => new Date(t).toLocaleDateString('en-US', { weekday, month: 'short', day: 'numeric' });
const cap = s => s[0].toUpperCase() + s.slice(1);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const icon = (d, solid) => `<svg class="ic${solid ? ' solid' : ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  moon: icon('<path d="M14.500 3.500a9 9 0 1 0 6 12.200A7.500 7.500 0 0 1 14.500 3.500z"/>', true),
  nights: icon('<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 2.500v4M16 2.500v4"/>'),
  why: icon('<path d="M3.500 3.500v14a3 3 0 0 0 3 3h14"/><path d="M7.500 14.500l4-5 3.500 3 5-7"/>'),
  settings: icon('<path d="M4 7h9M17.500 7H20M4 17h2.500M11 17h9"/><circle cx="15.200" cy="7" r="2.300"/><circle cx="8.700" cy="17" r="2.300"/>'),
  next: icon('<path d="M9 5l7 7-7 7"/>'), back: icon('<path d="M15 5l-7 7 7 7"/>'),
  play: icon('<circle cx="12" cy="12" r="11"/><path class="cut" d="M9.500 7.500v9l7.500-4.500z"/>', true),
  stop: icon('<circle cx="12" cy="12" r="11"/><rect class="cut" x="8" y="8" width="8" height="8" rx="1"/>', true),
};

const s = {
  nights: sampleNights(51), tab: 'tonight', open: null, phase: 'evening', tags: new Set(['beans']), meal: null,
  metric: 'fart', filter: null, method: false, off: new Set(), sound: true, playing: null, slept: 0, suspect: 'beans', live: null,
};

// The tests reshuffle thousands of times, so keep each answer until a night changes.
let cache = new Map();
const look = (nights, m) => {
  if (!cache.has(m)) cache.set(m, findings(nights, m));
  return cache.get(m);
};

// ---- Phone screens

const chip = (text, on, act, val) => `<button type="button" class="chip" aria-pressed="${!!on}" data-act="${act}" data-val="${val}"><span>${text}</span></button>`;
const card = (html, cls = '') => `<div class="card ${cls}">${html}</div>`;
const badge = e => `<span class="badge ${e}">${EVIDENCE[e]}</span>`;

function tonight() {
  const last = s.nights[0], now = new Date(), m = moon(+now), h = now.getHours();
  const greeting = h < 5 || h >= 21 ? 'Ready for bed?' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const kinds = Object.keys(KINDS).filter(k => !s.off.has(k));
  const groups = ['Food', 'Drinks', 'Your day'].map(g => `<h4>${g}</h4><div class="chips">${Object.keys(TAGS)
    .filter(t => TAGS[t].group === g).map(t => chip(`${TAGS[t].emoji} ${TAGS[t].title}`, s.tags.has(t), 'tag', t)).join('')}</div>`).join('');
  return {
    body: `<div class="top"><div><h2>Night Noises</h2><p>${greeting}</p></div><div class="lune" role="img" aria-label="${m.name}, ${Math.round(m.lit * 100)} percent lit"><b>${m.emoji}</b>${Math.round(m.lit * 100)}%</div></div>
    <button type="button" class="card press" data-act="open" data-val="0"><span class="hint-line">Last night${I.next}</span><strong class="t2">${headline(last)}</strong><span class="t3">${summary(last)}</span><span class="cap">${dateLine(last)}</span></button>
    ${card(`<h3>What happened today?</h3><p class="foot">Tag it so the Why tab can test what changes your night.</p>${groups}`)}
    ${card(`<div class="meal"><span class="em">🍴</span><div><h3>Last meal</h3><p class="foot">Add it and the Why tab can test whether late dinners matter.</p></div>${s.meal === null
      ? '<button type="button" class="tint" data-act="meal">Add time</button>'
      : `<input type="time" id="meal" aria-label="Last meal" value="${s.meal}">`}</div>`)}
    ${card(`<div class="split"><h3>Listening for</h3><span class="foot">${plural(kinds.length, 'sound', 'sounds')}</span></div><div class="chips tight">${kinds.map(k => `<span class="chip still"><span>${KINDS[k].emoji} ${KINDS[k].title}</span></span>`).join('')}</div>`)}
    <p class="foot mid">Plug in your phone and put it face down near your pillow. It keeps listening with the screen locked. Sharing the room? Tell them it’s listening.</p>`,
    dock: `<button type="button" class="start" data-act="start" ${kinds.length ? '' : 'disabled'}>${I.moon}Start night</button>`,
  };
}

const dateLine = n => {
  const mins = Math.floor((n.end - n.start) / 60e3);
  return `${day(n.start)} · ${time(n.start)} – ${time(n.end)} · ${Math.floor(mins / 60)}h ${mins % 60}m`;
};

function nightsList() {
  return { title: 'Nights', body: `<div class="list">${s.nights.map((n, i) => `<button type="button" class="night-row" data-act="open" data-val="${i}"><span class="split"><b>${day(n.start)}</b><span class="cap">${n.yours ? '' : '<em>sample</em> '}${hoursOf(n).toFixed(1)}h</span></span><strong>${headline(n)}</strong><span>${summary(n)}</span></button>`).join('')}</div>` };
}

function compare(n, k) {
  const rates = s.nights.filter(o => o !== n && o.kinds.includes(k)).map(o => value(o, k) / hoursOf(o)).sort((a, b) => a - b);
  if (rates.length < 3) return '';
  const usual = rates[Math.floor(rates.length / 2)];
  if (!usual) return 'Usually none';
  const q = value(n, k) / hoursOf(n) / usual;
  return q > 1.15 ? `${fmt(q)}× your usual` : q < 0.87 ? 'Less than usual' : 'About usual';
}

function chart(n) {
  const W = 326, H = 170, x = t => (t - n.start) / (n.end - n.start) * W, y = db => H - Math.max(0, db + 80) / 70 * H;
  const area = `M0 ${H}` + n.loudness.map(([t, db]) => `L${x(t).toFixed(1)} ${y(db).toFixed(1)}`).join('') + `L${W} ${H}z`;
  const snores = n.events.filter(e => e.kind === 'snoring').map(e => `<rect x="${x(e.start).toFixed(1)}" y="${H - 11}" width="${Math.max(2, x(e.start + e.duration * 1000) - x(e.start)).toFixed(1)}" height="11" fill="#9e8cff"/>`).join('');
  const dots = n.events.filter(e => e.kind !== 'snoring').map(e => `<text x="${Math.min(W - 8, Math.max(8, x(e.start))).toFixed(1)}" y="${y(e.peakDB).toFixed(1)}">${KINDS[e.kind].emoji}</text>`).join('');
  let hours = '';
  const first = new Date(n.start); first.setMinutes(0, 0, 0);
  for (let t = +first + HOUR; t < n.end; t += HOUR) if (new Date(t).getHours() % 2 === 0) {
    hours += `<path d="M${x(t).toFixed(1)} 0V${H}"/><text class="hr" x="${x(t).toFixed(1)}" y="${H + 16}">${new Date(t).toLocaleTimeString('en-US', { hour: 'numeric' })}</text>`;
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H + 22}" role="img" aria-label="Loudness over the night with ${n.events.length} sounds marked"><g class="grid">${hours}</g><path class="loud" d="${area}"/>${snores}<g class="ems">${dots}</g></svg><p class="key"><i></i>snoring · shading is room loudness</p>`;
}

function eventRow(n, e) {
  const k = KINDS[e.kind], id = `${s.nights.indexOf(n)}.${e.id}`, on = s.playing === id;
  const long = e.duration >= 60 ? `${Math.floor(e.duration / 60)} min` : `${Math.round(e.duration)} s`;
  return `<li><span class="em">${k.emoji}</span><div><b>${cap(k.one)}${e.rating ? ` <span class="rate">${e.rating}</span>` : ''}</b><span class="cap">${time(e.start)} · ${long} · ${Math.floor(e.confidence * 100)}% sure</span>${e.quote ? `<q>${e.quote}</q>` : ''}</div>${canPlay(e)
    ? `<button type="button" class="playb" data-act="play" data-val="${id}" aria-label="${on ? 'Stop' : 'Play'} ${k.one}, ${time(e.start)}">${on ? I.stop : I.play}</button>` : ''}</li>`;
}

function report(n) {
  const heard = n.kinds.filter(k => value(n, k) > 0), quiet = n.kinds.filter(k => !value(n, k) && KINDS[k].group === 'body');
  const m = moon((n.start + n.end) / 2), g = n.gut || {};
  const trend = n.change <= -1.5 ? 'falling' : n.change >= 1.5 ? 'rising' : 'steady';
  const loudest = k => n.events.filter(e => e.kind === k).sort((a, b) => b.peakDB - a.peakDB)[0];
  const picks = [loudest('fart'), ...n.events.filter(e => e.kind === 'sleepTalk').slice(0, 3), loudest('snoring'), n.events.find(e => e.kind === 'laugh')].filter(Boolean);
  const ask = (q, options, key) => `<p class="ask">${q}</p><div class="chips">${options.map((o, i) => chip(o, g[key] === i, 'gut', `${key}.${i}`)).join('')}</div>`;
  const shown = n.events.filter(e => !s.filter || e.kind === s.filter);
  return {
    nav: day(n.start), body: `<div>${n.yours ? '' : '<p class="sample">Sample night</p>'}<h2>${headline(n)}</h2><p class="sub">${dateLine(n)}</p></div>
    ${heard.length ? `<div class="tiles">${heard.map(k => {
      const v = value(n, k);
      return `<div class="tile"><span class="em">${KINDS[k].emoji}</span><b>${v}${k === 'snoring' ? ' min' : ''}</b><span>${k === 'snoring' ? 'snoring' : v === 1 ? KINDS[k].one : KINDS[k].many}</span><small style="color:${KINDS[k].color}">${compare(n, k)}</small></div>`;
    }).join('')}</div>` : card('<p class="t3">Not a peep all night. 🤫</p>')}
    ${quiet.length ? `<p class="foot">Quiet: no ${quiet.map(k => k === 'snoring' ? 'snoring' : KINDS[k].many).join(', ')}</p>` : ''}
    ${card(`<h3>Morning gut check</h3>${ask('How bloated are you?', BLOAT, 'bloating')}${ask('How does your gut feel?', MOOD, 'mood')}${ask('Bathroom trips since you woke up?', TRIPS, 'trips')}`)}
    ${card(`<h3>Your night, minute by minute</h3>${chart(n)}`)}
    ${card(`<h3>Tonight’s conditions</h3><ul class="facts"><li><span>${m.emoji}</span>${m.name}, ${Math.round(m.lit * 100)}% lit</li><li><span>🌡️</span>Air pressure ${Math.round(n.pressure)} hPa, ${trend} (${n.change >= 0 ? '+' : ''}${n.change.toFixed(1)})</li>${n.lastMeal ? `<li><span>🍴</span>Last ate ${((n.start - n.lastMeal) / HOUR).toFixed(1)} h before bed</li>` : ''}${n.tags.length ? `<li><span>🏷️</span>${n.tags.map(t => `${TAGS[t].emoji} ${TAGS[t].title}`).join(', ')}</li>` : ''}</ul>`)}
    ${picks.length ? card(`<h3>Highlights</h3><ul class="events">${picks.map(e => eventRow(n, e)).join('')}</ul>`) : ''}
    ${n.events.length ? card(`<h3>Everything we heard</h3><div class="slide">${chip('All', !s.filter, 'filter', '')}${heard.map(k => chip(`${KINDS[k].emoji} ${KINDS[k].title}`, s.filter === k, 'filter', k)).join('')}</div><ul class="events">${shown.map(e => eventRow(n, e)).join('')}</ul>`) : ''}`,
  };
}

function why() {
  const guilty = suspects(s.nights, look), list = look(s.nights, s.metric), M = METRICS[s.metric];
  const tested = list.filter(f => f.evidence !== 'more'), waiting = list.filter(f => f.evidence === 'more');
  const nights = usable(s.nights, s.metric).slice(0, 21).reverse(), vals = nights.map(n => metricValue(n, s.metric)), avg = mean(vals), top = Math.max(1, ...vals);
  const show = v => M.score ? `${v.toFixed(1)} of 3` : s.metric === 'snoring' ? `${Math.round(v)} min` : fmt(v);
  const W = 326, step = W / nights.length;
  const bars = nights.map((n, i) => `<rect x="${(i * step + 2).toFixed(1)}" y="${(124 - vals[i] / top * 118).toFixed(1)}" width="${(step - 4).toFixed(1)}" height="${(vals[i] / top * 118).toFixed(1)}" rx="3" fill="${n.yours ? '#fff' : M.color}"/>`).join('');
  const labels = nights.map((n, i) => i % 7 ? '' : `<text class="hr" x="${(i * step + 2).toFixed(1)}" y="142" style="text-anchor:start">${new Date(n.start - 12 * HOUR).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</text>`).join('');
  return {
    title: 'Why?', body: `${card(`<h3>The usual suspects</h3>${guilty.length ? `<ul class="suspects">${guilty.slice(0, 4).map(g => `<li><span class="em">${TAGS[g.tag].emoji}</span><div><b>${TAGS[g.tag].title}</b><span>Goes with more ${new Intl.ListFormat('en').format(g.units)}</span></div>${badge(g.evidence)}</li>`).join('')}</ul><p class="cap">These are patterns in your own nights, not a diagnosis. If your gut is worrying you, see a doctor.</p>` : '<p class="foot">Nobody’s guilty yet.</p>'}`)}
    <div class="slide">${Object.keys(METRICS).map(m => chip(`${METRICS[m].emoji} ${METRICS[m].title}`, m === s.metric, 'metric', m)).join('')}</div>
    ${card(`<div class="split"><h3>Last ${nights.length} nights</h3><span class="foot">avg ${show(avg)}</span></div><svg class="chart" viewBox="0 0 ${W} 146" role="img" aria-label="${M.title} for each of the last ${nights.length} nights, average ${show(avg)}">${bars}<path class="avg" d="M0 ${(124 - avg / top * 118).toFixed(1)}H${W}"/>${labels}</svg>`)}
    ${card(`<h3>What goes with more ${M.unit}</h3><ul class="links">${tested.map(f => `<li class="${f.evidence}"><div class="split"><b>${f.emoji} ${f.title}</b>${badge(f.evidence)}</div><p>${f.effect}</p><span class="cap">${f.detail}</span></li>`).join('')}</ul>${waiting.length ? `<p class="cap">Waiting for more nights: ${waiting.map(f => `${f.emoji} ${f.title}`).join(', ')}</p>` : ''}<p class="cap">A link isn’t proof. Other things you did on the same nights can be the real cause.</p>`)}
    ${card(`<button type="button" class="fold" data-act="method" aria-expanded="${s.method}"><b>How this is worked out</b>${I.next}</button>${s.method ? '<p class="foot">Every night becomes a rate (sounds per hour of listening), so long nights don’t count more just for being long.</p><p class="foot">For yes/no factors like beans, we compare nights with and without. A permutation test shuffles the labels 4,000 times to see how often chance alone makes a gap that big, and a bootstrap gives the 95% range of the ratio.</p><p class="foot">Testing many factors at once means some look linked by luck, so p-values are adjusted (Benjamini–Hochberg). Strong link: adjusted p under 0.01. Likely: under 0.05. Hint: under 0.2.</p><p class="foot">This demo runs the same tests in your browser.</p>' : ''}`)}`,
  };
}

function settings() {
  const group = (name, g) => `<h4 class="form-h">Listen for: ${name}</h4><div class="list">${Object.keys(KINDS).filter(k => KINDS[k].group === g).map(k => `<button type="button" class="toggle" role="switch" aria-checked="${!s.off.has(k)}" data-act="kind" data-val="${k}"><span>${KINDS[k].emoji}&nbsp; ${KINDS[k].title}</span><i></i></button>`).join('')}</div>`;
  return { title: 'Settings', body: `<div>${group('your body', 'body')}${group('the room', 'room')}<h4 class="form-h">Privacy</h4>${card('<p class="foot">Night Noises listens on this iPhone only. Nothing is uploaded. Only short clips around each sound are saved, never the whole night, and sleep talking is transcribed on the device.</p><p class="foot">Your nights are also left out of iCloud and computer backups, so they don’t move to a new iPhone.</p>')}</div>` };
}

const TABS = { tonight: ['Tonight', I.moon], nights: ['Nights', I.nights], why: ['Why', I.why], settings: ['Settings', I.settings] };

/** Redraws the phone. Keeps the scroll position and keyboard focus unless the screen changed. */
let shownScreen;
function draw() {
  const app = $('app');
  if (s.phase === 'night') return;
  const screen = s.open !== null ? `open${s.open}` : s.tab, same = screen === shownScreen;
  const at = app.querySelector('.scroll')?.scrollTop || 0, slides = [...app.querySelectorAll('.slide')].map(e => e.scrollLeft);
  const held = app.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
  const v = s.open !== null ? report(s.nights[s.open]) : { tonight, nights: nightsList, why, settings }[s.tab]();
  app.className = 'app';
  app.innerHTML = `${v.nav ? `<div class="nav"><button type="button" data-act="close">${I.back}Done</button><b>${v.nav}</b></div>` : ''}
    <div class="scroll" tabindex="0" role="region" aria-label="${v.title || v.nav || 'Tonight'}">${v.title ? `<h2>${v.title}</h2>` : ''}${v.body}</div>
    ${v.dock ? `<div class="dock">${v.dock}</div>` : ''}
    <div class="tabs">${Object.keys(TABS).map(t => `<button type="button" data-act="tab" data-val="${t}" ${s.tab === t ? 'aria-current="page"' : ''}>${TABS[t][1]}<span>${TABS[t][0]}</span></button>`).join('')}</div>`;
  if (same) {
    app.querySelector('.scroll').scrollTop = at;
    app.querySelectorAll('.slide').forEach((e, i) => { e.scrollLeft = slides[i] || 0; });
  }
  if (held) {
    const twin = [...app.querySelectorAll('[data-act]')].find(b => b.dataset.act === held.act && b.dataset.val === held.val);
    (twin || app.querySelector('.scroll')).focus({ preventScroll: true });
  }
  shownScreen = screen;
}

// ---- The night

function setPhase(p) {
  s.phase = document.body.dataset.phase = p;
  document.querySelectorAll('.line').forEach(l => { l.hidden = l.dataset.for !== p; });
  document.querySelector('meta[name=theme-color]').content = { evening: '#2b2272', night: '#0a0f26', morning: '#ffd166' }[p];
}

const REMARK = {
  Thunder: 'The neighbors heard that.', Trombone: 'That one had a second verse.', Ninja: 'Silent. Nobody is safe.',
  Squeaker: 'Tiny, but you meant it.', Classic: 'Textbook.', snoring: 'Somebody start that mower.', cough: 'Cough.',
  laugh: 'You laughed. We don’t know at what.', burp: 'Wrong end, still counts.', pet: 'The dog. Not guilty, for once.',
  toilet: 'Someone got up.', outside: 'A siren. Not here for you.', sneeze: 'Bless you.',
};

function startNight() {
  if (s.phase === 'night') return;
  if (s.sound) wake();
  stop();
  const now = new Date();
  // Each go is the next evening, so nights never overlap.
  const start = +new Date(now.getFullYear(), now.getMonth(), now.getDate() + s.slept, 22, 52);
  let lastMeal = null;
  if (s.meal) {
    const [h, m] = s.meal.split(':').map(Number), d = new Date(start);
    lastMeal = d.setHours(h, m, 0, 0);
    if (lastMeal > start) lastMeal -= 24 * HOUR;
  }
  const rng = makeRng((Math.random() * 2 ** 32) >>> 0);
  const n = sleep({ start, hours: 7.6 + rng() * 0.8, tags: Object.keys(TAGS).filter(t => s.tags.has(t)), lastMeal, change: -5 + rng() * 9, pressure: 1002 + rng() * 22, rng, yours: true, off: [...s.off] });
  s.live = { n, began: null, last: null, passed: 0, heard: 0, counts: {} };
  s.playing = null;
  setPhase('night');
  const body = n.kinds.filter(k => KINDS[k].group === 'body');
  $('app').className = 'app rec';
  $('app').innerHTML = `<div class="rec-time"><b id="r-time"></b><span id="r-for"></span></div><div class="meter"><i id="r-level"></i></div>
    <div class="counts">${body.map(k => `<div><span>${KINDS[k].emoji}</span><b data-count="${k}">0${k === 'snoring' ? 'm' : ''}</b><small>${KINDS[k].title}</small></div>`).join('')}</div>
    <p id="r-last">&nbsp;</p><p class="lock">You can lock your phone. Night Noises keeps listening.</p><button type="button" data-act="skip">I’m awake — show my report</button>`;
  $('caught').textContent = 'Lights out.';
  $('puffs').innerHTML = '';
  shownScreen = null;
  if (innerWidth < 900) document.querySelector('.phone').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
  else if (document.activeElement === document.body) document.querySelector('[data-do=skip]').focus({ preventScroll: true });
  requestAnimationFrame(tick);
}

function tick(at) {
  const L = s.live;
  if (!L) return;
  // Count only time on screen, so a hidden tab doesn't sleep through the night.
  if (L.last !== null) L.passed += Math.min(at - L.last, 100);
  L.last = at;
  const f = Math.min(1, L.passed / 1000 / NIGHT_SECONDS), now = L.n.start + f * (L.n.end - L.n.start);
  document.body.style.setProperty('--t', f.toFixed(4));
  $('clock').textContent = $('r-time').textContent = time(now);
  $('phone-time').textContent = time(now).slice(0, -3);
  const mins = Math.floor((now - L.n.start) / 60e3);
  $('r-for').textContent = `Listening for ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
  let level = 18 + 5 * Math.sin(at / 160) + 3 * Math.sin(at / 47);
  while (L.heard < L.n.events.length && L.n.events[L.heard].start <= now) { heard(L.n.events[L.heard++], at); }
  if (L.bump) level += L.bump.size * Math.exp(-(at - L.bump.at) / 260);
  $('r-level').style.width = `${Math.min(100, level)}%`;
  if (f >= 1) wakeUp(); else requestAnimationFrame(tick);
}

function heard(e, at) {
  const L = s.live, k = KINDS[e.kind];
  L.counts[e.kind] = (L.counts[e.kind] || 0) + (e.kind === 'snoring' ? e.duration / 60 : 1);
  const box = document.querySelector(`[data-count="${e.kind}"]`);
  if (box) box.textContent = Math.round(L.counts[e.kind]) + (e.kind === 'snoring' ? 'm' : '');
  $('r-last').textContent = `Last heard: ${k.emoji} ${k.one} at ${time(e.start)}`;
  $('caught').innerHTML = e.quote ? `“${e.quote}.”` : `${e.rating ? `<b>${e.rating}.</b> ` : ''}${REMARK[e.rating || e.kind] || cap(k.one) + '.'}`;
  L.bump = { at, size: 25 + (e.peakDB + 55) * 1.6 };
  if (e.kind === 'fart') puff(e);
  if (s.sound && canPlay(e)) play(e, { max: e.kind === 'snoring' ? 1.6 : 1.8, volume: e.kind === 'snoring' ? 0.5 : 1 });
}

function puff(e) {
  const p = document.createElement('i');
  p.style.cssText = `--size:${Math.round(46 + (e.peakDB + 52) * 3.2)}px;--x:${Math.round(Math.random() * 90 - 45)}px`;
  p.innerHTML = '<svg viewBox="0 0 120 90"><path d="M30 82C8 84 0 60 16 50 6 32 24 16 40 24 46 2 80 2 86 22 106 16 120 38 106 52 118 68 102 86 84 80 72 92 44 92 30 82z"/></svg>';
  $('puffs').append(p);
  setTimeout(() => p.remove(), 2600);
}

function wakeUp(early) {
  const L = s.live;
  if (!L) return;
  const n = L.n;
  s.live = null;
  stop();
  if (early === 'phone') { // Same as the app: getting up ends the night there.
    const now = n.start + Math.max(0.13, L.passed / 1000 / NIGHT_SECONDS) * (n.end - n.start);
    n.end = Math.min(n.end, now);
    n.events = n.events.filter(e => e.start + e.duration * 1000 <= n.end);
    n.loudness = n.loudness.filter(p => p[0] <= n.end);
  }
  s.nights = [n, ...s.nights];
  cache = new Map();
  s.slept++;
  s.open = 0; s.tab = 'tonight'; s.filter = null;
  document.body.style.setProperty('--t', 1);
  $('phone-time').textContent = time(n.end).slice(0, -3);
  setPhase('morning');
  const farts = value(n, 'fart'), quote = n.events.find(e => e.quote);
  $('verdict').textContent = n.kinds.includes('fart') ? farts ? `You farted ${farts === 1 ? 'once' : farts === 2 ? 'twice' : `${farts} times`}.` : 'Not one fart.' : 'Good morning.';
  const loud = n.events.filter(e => e.rating).sort((a, b) => b.peakDB - a.peakDB)[0];
  $('verdict-more').textContent = [loud && `The loudest was a ${loud.rating} at ${time(loud.start)}.`, quote && `You also said “${quote.quote}.”`,
    'The full report is on the phone. Do your gut check, then ask why.'].filter(Boolean).join(' ');
  draw();
  drawProof();
  $('verdict').focus({ preventScroll: true });
}

// ---- Taps

const acts = {
  tab(v) { s.tab = v; s.open = null; },
  open(v) { s.open = +v; s.filter = null; },
  close() { s.open = null; },
  tag(v) { s.tags.has(v) ? s.tags.delete(v) : s.tags.add(v); },
  meal() { s.meal = '20:20'; },
  metric(v) { s.metric = v; },
  filter(v) { s.filter = v || null; },
  method() { s.method = !s.method; },
  kind(v) { s.off.has(v) ? s.off.delete(v) : s.off.add(v); },
  gut(v) {
    const [key, i] = v.split('.'), n = s.nights[s.open];
    n.gut = { ...n.gut, [key]: n.gut?.[key] === +i ? undefined : +i };
    cache = new Map();
  },
  play(v) {
    if (s.playing === v) return stop();
    const [n, id] = v.split('.').map(Number);
    play(s.nights[n].events.find(e => e.id === id), { done() { if (s.playing === v) { s.playing = null; draw(); } } });
    s.playing = v;
  },
};
$('app').addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]');
  if (!b) return;
  if (b.dataset.act === 'start') return startNight();
  if (b.dataset.act === 'skip') return wakeUp('phone');
  if (['tab', 'open', 'close'].includes(b.dataset.act)) stop();
  acts[b.dataset.act](b.dataset.val);
  draw();
});
$('app').addEventListener('change', ev => { if (ev.target.id === 'meal') s.meal = ev.target.value || null; });

const goTop = () => scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
function evening() {
  stop();
  s.open = null; s.tab = 'tonight';
  document.body.style.setProperty('--t', 0);
  $('phone-time').textContent = '9:41';
  setPhase('evening');
  draw();
}
document.addEventListener('click', ev => {
  const what = ev.target.closest('[data-do]')?.dataset.do;
  if (what === 'start') startNight();
  if (what === 'skip') wakeUp();
  if (what === 'again') evening();
  if (what === 'top') { if (s.phase !== 'night') evening(); goTop(); }
  if (what === 'why') {
    stop();
    s.open = null; s.tab = 'why'; draw();
    if (innerWidth < 900) document.querySelector('.phone').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
  }
});
const hush = () => {
  $('hush').setAttribute('aria-pressed', s.sound);
  $('hush').querySelector('span').textContent = s.sound ? 'Sound is on. Maybe not in a meeting.' : 'Sound is off';
};
$('hush').addEventListener('click', () => { s.sound = !s.sound; s.sound ? wake() : stop(); hush(); });

// ---- Ratings

const TRACKS = [
  ['Squeaker', 'Shorter than 1.6 seconds', { duration: 0.9, peakDB: -36 }], ['Classic', 'Everything in between', { duration: 2.2, peakDB: -34 }],
  ['Ninja', 'Quieter than −45 decibels', { duration: 2.8, peakDB: -49 }], ['Thunder', 'Louder than −25 decibels', { duration: 3.4, peakDB: -22 }],
  ['Trombone', 'Longer than 4 seconds', { duration: 4.8, peakDB: -30 }],
];
$('tracks').innerHTML = TRACKS.map(([name, rule, e], i) => {
  const data = samples('fart', name, e.duration), N = Math.round(e.duration * 34), size = Math.floor(data.length / N), tall = 12 + (e.peakDB + 52) * 1.25;
  let up = '', down = '';
  for (let j = 0; j < N; j++) {
    let peak = 0;
    for (let k = j * size; k < (j + 1) * size; k++) peak = Math.max(peak, Math.abs(data[k]));
    const h = Math.max(1.5, peak * tall);
    up += `M${j * 5 + 2.5} ${50 - h}V${50 + h}`;
  }
  const wave = `<svg viewBox="0 0 ${N * 5} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${up}${down}"/></svg>`;
  return `<li data-scrub=".92 .38"><button type="button" class="track" data-i="${i}"><span class="name">${name}</span><span class="rule">${rule}</span><span class="wave" style="width:${e.duration / 4.8 * 100}%;--len:${e.duration}s">${wave}<span class="done">${wave}</span></span></button></li>`;
}).join('');
$('tracks').addEventListener('click', ev => {
  const b = ev.target.closest('.track');
  if (!b) return;
  const was = b.classList.contains('playing');
  stop();
  if (was) return;
  const [rating, , e] = TRACKS[b.dataset.i];
  play({ kind: 'fart', rating, ...e }, { done: () => b.classList.remove('playing') });
  void b.offsetWidth;
  b.classList.add('playing');
});

// ---- Proof

const SUSPECTS = ['beans', 'cruciferous', 'dairy', 'spicy', 'fizzy', 'alcohol'];
function drawProof() {
  $('lineup').innerHTML = SUSPECTS.map(t => `<button type="button" aria-pressed="${s.suspect === t}" data-t="${t}">${TAGS[t].title}</button>`).join('');
  const nights = usable(s.nights, 'fart'), top = Math.max(...nights.map(n => metricRate(n, 'fart'))), f = look(s.nights, 'fart').find(x => x.id === 'tag.' + s.suspect);
  const box = $('dots');
  if (box.childElementCount !== nights.length + 5) {
    box.innerHTML = `<b class="row-a"></b><b class="row-b"></b><u class="avg-a"></u><u class="avg-b"></u><span class="axis"><span>0 farts an hour</span><span>${fmt(top)}</span></span>` + nights.map(n => `<i${n.yours ? ' class="yours"' : ''}></i>`).join('');
  }
  const place = {};
  const dots = box.querySelectorAll('i');
  nights.forEach((n, i) => {
    const rate = metricRate(n, 'fart'), row = n.tags.includes(s.suspect) ? 0 : 1, x = rate / top * 100, slot = `${row}.${Math.round(x / 2.6)}`;
    const nth = place[slot] = (place[slot] || 0) + 1; // Nights with the same rate stack up.
    dots[i].style.cssText = `left:${x}%;--row:${row};--up:${nth - 1};--d:${(i * 37 % nights.length) * 28}ms`;
  });
  const [a, b] = [0, 1].map(r => mean(nights.filter(n => n.tags.includes(s.suspect) === !r).map(n => metricRate(n, 'fart'))));
  box.querySelector('.avg-a').style.left = `${a / top * 100}%`;
  box.querySelector('.avg-b').style.left = `${b / top * 100}%`;
  box.querySelector('.row-a').textContent = `With ${TAGS[s.suspect].title.toLowerCase()}`;
  box.querySelector('.row-b').textContent = 'Without';
  box.setAttribute('aria-label', `Farts per hour on each night. Average ${a.toFixed(2)} with ${TAGS[s.suspect].title.toLowerCase()}, ${b.toFixed(2)} without.`);
  $('ruling').innerHTML = `<strong>${EVIDENCE[f.evidence]}</strong><span>${f.effect}. <small>${f.detail}</small></span>`;
  $('yours-note').hidden = !s.slept;
}
$('lineup').addEventListener('click', ev => {
  const t = ev.target.closest('[data-t]')?.dataset.t;
  if (!t) return;
  s.suspect = t;
  drawProof();
  $('lineup').querySelector(`[data-t=${t}]`).focus({ preventScroll: true });
});

hush();
draw();
drawProof();

// ---- Scroll scenes. data-scrub="start length", both in screen heights.

if (!calm.matches) {
  const scenes = [...document.querySelectorAll('[data-scrub]')].map(el => [el, ...el.dataset.scrub.split(' ').map(Number)]);
  let queued = false;
  const paint = () => {
    queued = false;
    // Read every position first, then write, so the browser lays out once. Transforms on children don't move these boxes.
    const at = scenes.map(([el]) => (el.classList.contains('cloud') ? el.parentElement : el).getBoundingClientRect().top / innerHeight);
    // The last scenes can't always reach their finish line before the page ends, so the bottom of the page completes them.
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    scenes.forEach(([el, start, length], i) => {
      const p = end ? 1 : Math.min(1, Math.max(0, (start - at[i]) / length));
      el.style.setProperty('--p', (1 - (1 - p) ** 2).toFixed(3));
      if (el.classList.contains('dawn')) el.parentElement.style.setProperty('--dawn', p.toFixed(3));
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  paint();

  const box = $('dots');
  box.classList.add('wait');
  new IntersectionObserver((seen, watcher) => {
    if (!seen[0].isIntersecting) return;
    watcher.disconnect();
    box.classList.add('fall');
    box.classList.remove('wait');
    setTimeout(() => box.classList.remove('fall'), 2000);
  }, { threshold: 0.45 }).observe(box);
}
