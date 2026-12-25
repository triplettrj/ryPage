// Scroll scenes. Nothing here takes over the scroll: sections are sticky, and what they show follows the page's own position.
import { accuse } from './app.js';

const $ = (q, from = document) => from.querySelector(q), $$ = (q, from = document) => [...from.querySelectorAll(q)];
const clamp = x => Math.max(0, Math.min(1, x)), span = (p, a, b) => clamp((p - a) / (b - a)), ease = x => x * x * (3 - 2 * x);
const film = $('#film');

if (matchMedia('(prefers-reduced-motion: reduce)').matches) stillFilm();
else start();

function stillFilm() {
  film.classList.add('still');
  $('.stand-in', film).hidden = false;
}

function start() {
  /** How far a tall section has been scrolled through, 0 to 1. */
  const through = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  // ---- Film
  const shots = $$('.shot', film).map(el => [el, ...el.dataset.shot.split(' ').map(Number)]);
  let set, loading = false, dead = false, p = through(film), last = 0;
  const load = async () => {
    if (loading) return;
    loading = true;
    try {
      const { film: build } = await import('./film.js');
      set = await build(film, $('#set'));
      wake();
    } catch (e) { dead = true; stillFilm(); console.warn('Showing the film as a picture:', e); }
  };
  new IntersectionObserver((seen, w) => { if (seen[0].isIntersecting) { w.disconnect(); load(); } }, { rootMargin: '150% 0px' }).observe(film);

  function playFilm(time) {
    const goal = through(film), gap = Math.min(100, time - last);
    // Glide towards where the page is, so a mouse wheel's jumps look like one movement.
    p = Math.abs(goal - p) > 0.35 ? goal : p + (goal - p) * (1 - Math.exp(-gap / 110));
    if (Math.abs(goal - p) < 0.00005) p = goal;
    for (const [el, a, b] of shots) {
      const inn = a < 0 ? 1 : span(p, a, a + 0.022), out = span(p, b - 0.018, b), o = ease(inn) * (1 - ease(out));
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      if (o > 0) { el.style.setProperty('--o', o.toFixed(3)); el.style.setProperty('--y', `${((1 - ease(inn)) * 46 - ease(out) * 46).toFixed(1)}px`); }
    }
    film.style.setProperty('--dusk', (1 - span(p, 0.068, 0.076)).toFixed(3));
    film.style.setProperty('--morn', ease(span(p, 0.79, 0.87)).toFixed(3));
    film.style.setProperty('--g', (span(p, 0.93, 0.995) ** 1.5).toFixed(4));
    set?.draw(p, time);
  }

  // ---- Held sections: only when the whole thing fits the window
  const held = $$('[data-hold]').map(el => ({ el, wrap: $('.wrap', el), hold: +el.dataset.hold, p: 1 }));
  let wide = 0, tall = 0;
  function measure() {
    // Phone toolbars come and go while scrolling. Only a real change of size counts.
    if (innerWidth === wide && Math.abs(innerHeight - tall) < 140) return;
    wide = innerWidth; tall = innerHeight;
    // The room left when a phone's toolbars are showing.
    const room = film.firstElementChild.offsetHeight;
    for (const h of held) {
      h.el.style.setProperty('--hold', h.hold);
      h.el.classList.add('held');
      if (h.el.matches('.ratings')) act.ratings(0.5); // Measured with a row open, its tallest
      h.p = -1;
      if (h.wrap.offsetHeight > room + 1) { h.el.classList.remove('held'); h.p = 1; reset(h.el); }
    }
  }
  function reset(el) { el.style.removeProperty('--p'); $$('[style*="--a"],[style*="--w"],[style*="--l"]', el).forEach(x => { for (const v of ['--a', '--w', '--l']) x.style.removeProperty(v); }); }

  const rows = $$('.track'), waves = rows.map(r => $('.wave', r));
  const words = $$('.glow').flatMap(par => {
    par.innerHTML = par.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
    return $$('span', par);
  });
  const CASES = ['beans', 'dairy', 'fizzy', 'spicy'];
  let turn = 0;
  const act = {
    ratings(q) {
      const at = q * (rows.length - 0.02);
      rows.forEach((r, i) => {
        const open = ease(clamp(1.15 - Math.abs(at - i - 0.5) * 1.15 + (i === 0 && at < 0.5 ? 1 : 0) + (i === rows.length - 1 && at > i + 0.5 ? 1 : 0)));
        r.style.setProperty('--a', open.toFixed(3));
        waves[i].style.setProperty('--w', ease(span(at, i - 0.05, i + 0.6)).toFixed(3));
      });
    },
    proof(q) {
      const now = Math.min(CASES.length - 1, Math.floor(q * CASES.length));
      if (now !== turn) { turn = now; accuse(CASES[now]); }
    },
    secret(q, el) {
      el.style.setProperty('--p', ease(span(q, 0, 0.75)).toFixed(3));
      words.forEach((w, i) => w.style.setProperty('--l', (0.28 + 0.72 * span(q * 1.15 * words.length, i, i + 5)).toFixed(2)));
    },
  };

  const dawn = $('.dawn');
  function sections() {
    for (const h of held) if (h.el.classList.contains('held')) {
      const q = through(h.el);
      if (q !== h.p) { h.p = q; act[h.el.classList[0]](q, h.el); }
    }
    const top = dawn.getBoundingClientRect().top / innerHeight, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const q = end ? 1 : clamp((0.95 - top) / 0.8);
    dawn.style.setProperty('--p', (1 - (1 - q) ** 2).toFixed(3));
    dawn.parentElement.style.setProperty('--dawn', q.toFixed(3));
  }

  // ---- One loop. It sleeps when the film is off screen.
  let running = false, near = false;
  function frame(time) {
    if (!near || document.hidden) { running = false; return; }
    if (!dead) playFilm(time);
    last = time;
    requestAnimationFrame(frame);
  }
  function wake() { if (!running && near && !dead) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  new IntersectionObserver(seen => { near = seen.at(-1).isIntersecting; wake(); }).observe(film);
  document.addEventListener('visibilitychange', wake);

  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; sections(); }); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { measure(); queue(); });
  document.fonts.ready.then(() => { wide = 0; measure(); queue(); });
  measure();
  queue();

  // The nights drop into place the first time the chart is seen.
  const box = $('#dots');
  box.classList.add('wait');
  new IntersectionObserver((seen, watcher) => {
    if (!seen[0].isIntersecting) return;
    watcher.disconnect();
    box.classList.add('fall');
    box.classList.remove('wait');
    setTimeout(() => box.classList.remove('fall'), 2000);
  }, { threshold: 0.45 }).observe(box);
}
