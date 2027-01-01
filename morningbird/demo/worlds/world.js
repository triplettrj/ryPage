// The themed demos: three made-up businesses, each with a dashboard of its own and an opening of its own.
// A business lives in its own file and adds itself to WORLDS. It is drawn inside a shadow root, so the styles
// of the demo and of the businesses never touch. This file opens and closes them, and runs the openings.
//   WORLDS.key = { title, door, bg, fonts, imgs, css, html, start(root), burst(c, env) }
//   start: fills the page in and returns a function that stops everything it started.
//   film: { tall, wide, bg }, instead of burst: an opening that is a video in worlds/film/, one for a phone held upright
//          and one for a wide screen. It opens out of the button, and its last picture must fill the screen.
//   burst: returns { cover, end, draw(t) }. At `cover` seconds the drawing must hide the whole screen,
//          because that is when the page behind it changes. It then uncovers the new page by `end`.
const WORLDS = {};
const Worlds = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), base = document.title;
  const theme = document.querySelector('meta[name=theme-color]'), main = document.querySelector('main');
  const pics = {}, ready = {};
  let open = '', stop, host, playing, from = null, back = { hash: '', y: 0 };

  const pic = f => pics[f] ??= Object.assign(new Image, { src: 'worlds/img/' + f });
  // Fetch what an opening needs before it is pressed.
  const prepare = k => ready[k] ??= (() => {
    const w = WORLDS[k];
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: w.fonts }));
    if (w.film && !calm.matches) reel(w);
    return Promise.all((w.imgs || []).map(f => pic(f).decode().catch(() => {})));
  })();

  // Fetch the whole film first, so that it never stops halfway. A page opened as a file can't fetch, and streams it instead.
  const reels = {}, reel = w => { const u = 'worlds/film/' + (innerHeight > innerWidth ? w.film.tall : w.film.wide); return reels[u] ??= fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(URL.createObjectURL).catch(() => u) };

  function show(k) {
    stop?.(); host?.remove(); stop = host = null; open = k;
    const w = WORLDS[k];
    main.hidden = !!k; main.style.display = k ? 'none' : '';
    document.title = k ? w.title + ', a MorningBird demo' : base;
    document.documentElement.style.background = document.body.style.background = k ? w.bg : '';
    theme.content = k ? w.bar || w.bg : '#000000';
    if (!k) { scrollTo(0, back.y); return }
    host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>:host{all:initial;display:block}*{box-sizing:border-box;min-width:0}h1,h2,h3,p,ul,ol,dl,dd,figure{margin:0;padding:0}ul,ol{list-style:none}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit}img,svg,canvas{display:block}[hidden]{display:none!important}a{color:inherit}${w.css}
      @media(prefers-reduced-motion:reduce){*,::before,::after{animation:none!important;transition:none!important}}</style>${w.html()}`;
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-world],[data-back]'); if (!b) return;
      e.preventDefault(); b.dataset.world ? go(b.dataset.world, b) : leave();
    });
    document.body.append(host); scrollTo(0, 0);
    stop = w.start(root);
    const h = root.querySelector('h1'); h.tabIndex = -1; h.style.outline = 0; h.focus({ preventScroll: true });
  }

  async function play(k) {
    playing?.(); // a second press ends the one that is running
    if (calm.matches) { prepare(k); return show(k) }
    const r = from?.getBoundingClientRect(); from = null;
    if (WORLDS[k].film) return film(k, r);
    let over = false; playing = () => { over = true };
    await Promise.race([prepare(k), new Promise(f => setTimeout(f, 2500))]);
    if (over) return;
    const cv = Object.assign(document.createElement('canvas'), { className: 'burst' }), c = cv.getContext('2d');
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * d; cv.height = h * d; document.body.append(cv);
    const env = { w, h, pic, ox: r ? r.left + r.width / 2 : w / 2, oy: r ? Math.max(0, Math.min(h, r.top + r.height / 2)) : h / 2, root: () => host.shadowRoot };
    const b = WORLDS[k].burst(c, env);
    let t = 0, was = performance.now(), swapped = false;
    const end = () => { cv.remove(); if (!swapped) show(k); if (playing === quit) playing = null };
    const quit = playing = () => { if (!over) { over = true; cv.remove(); if (!swapped) { swapped = true } } };
    cv.onclick = () => { if (!over) { over = true; end() } };
    requestAnimationFrame(function tick(now) {
      if (over) return;
      t += Math.min(.05, (now - was) / 1000); was = now; // a slow phone plays it slower, and never skips the cover
      if (!swapped && t >= b.cover) { swapped = true; show(k); was = performance.now() }
      if (t >= b.end) { over = true; return end() }
      c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); b.draw(t);
      requestAnimationFrame(tick);
    });
  }

  async function film(k, r) {
    const w = innerWidth, h = innerHeight, f = WORLDS[k].film, far = Math.hypot(w, h);
    const x = r ? r.left + r.width / 2 : w / 2, y = r ? r.top + r.height / 2 : h / 2;
    const box = Object.assign(document.createElement('div'), { className: 'burst' }), v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); box.style.background = f.bg; box.append(v); document.body.append(box);
    box.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)' });
    let over = false, opened = false;
    const quit = playing = () => { over = true; v.pause(); box.remove(); if (playing === quit) playing = null };
    const swap = () => { opened = true; show(k) };
    box.onclick = () => { quit(); if (!opened) swap() };
    prepare(k);
    const plays = await Promise.race([reel(WORLDS[k]).then(u => { v.src = u; return new Promise((ok, no) => { v.onplaying = ok; v.onerror = no; v.play().catch(no) }) }).then(() => true, () => false), new Promise(ok => setTimeout(ok, 4000, false))]);
    if (over) return;
    // The page is built behind the film while the film still covers it, so nothing has to wait at the end.
    if (plays) {
      const until = s => new Promise(ok => { const t0 = performance.now(); (function look() { over || v.ended || v.currentTime >= s || performance.now() - t0 > 6000 ? ok() : requestAnimationFrame(look) })() });
      await until(.7); if (over) return;
      swap(); playing = quit;
      await until(v.duration - .32); if (over) return;
    } else { swap(); playing = quit }
    // It opens from the middle, with the edge of a cupcake paper, before the zoom has ended and faster and faster like the zoom.
    // The picture keeps growing too, so the film's last moment never stands still.
    const t0 = performance.now();
    requestAnimationFrame(function tick(now) {
      if (over) return;
      const q = Math.max(0, (now - t0) / 450); if (q >= 1) return quit();
      const rad = (Math.exp(4 * q) - 1) / (Math.exp(4) - 1) * far * .6; let d = '';
      for (let i = 0; i < 180; i++) { const a = i / 180 * 6.2832, p = rad * (1 + .05 * Math.abs(Math.sin(a * 15))); d += `${i ? 'L' : 'M'}${(w / 2 + Math.cos(a) * p).toFixed(1)} ${(h / 2 + Math.sin(a) * p).toFixed(1)}` }
      box.style.clipPath = `path(evenodd,"M0 0H${w}V${h}H0Z${d}Z")`;
      v.style.transform = `scale(${1 + Math.max(0, q - .55) ** 2 * 5})`;
      requestAnimationFrame(tick);
    });
  }

  function go(k, el) { from = el; if (!open) back = { hash: location.hash, y: scrollY }; if (location.hash === '#' + k) play(k); else location.hash = k }
  function leave() { location.hash = back.hash || '#gyms-dashboard' }
  function route() {
    const k = location.hash.slice(1);
    if (WORLDS[k]) { if (open !== k) play(k) } else if (open || playing) { playing?.(); playing = null; if (open) show('') }
  }
  return {
    has: () => !!WORLDS[location.hash.slice(1)],
    begin() {
      document.querySelectorAll('[data-world]').forEach(b => {
        b.onclick = () => go(b.dataset.world, b);
        for (const e of ['pointerenter', 'focus', 'touchstart']) b.addEventListener(e, () => prepare(b.dataset.world), { passive: true });
      });
      addEventListener('hashchange', route); route();
      (window.requestIdleCallback || (f => setTimeout(f, 1200)))(() => Object.keys(WORLDS).forEach(prepare));
    }
  };
})();

// Small tools the businesses share.
const W$ = {
  esc: s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`),
  clamp: (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  ease: x => 1 - (1 - Math.max(0, Math.min(1, x))) ** 3,
  seeded: s => () => (s = s * 16807 % 2147483647) / 2147483647,
  // The way out, the other two businesses, and the note that it is made up. Each business styles it itself.
  ways: k => `<nav class="ways" aria-label="Demos"><button type="button" data-back>All demos</button>${Object.entries(WORLDS).filter(([n]) => n !== k).map(([n, w]) => `<button type="button" data-world="${n}">${w.door}</button>`).join('')}</nav>`,
  foot: () => `<p>A MorningBird demo. The business, people and numbers are made up, and nothing is connected to a real account.</p><a href="../#start">Get one for your business</a>`,
  // Timers that all stop together when the page closes.
  clock() {
    const ids = [], offs = []; let on = true;
    return {
      every: (ms, f) => ids.push(setInterval(f, ms)),
      later: (ms, f) => ids.push(setTimeout(f, ms)),
      frame: f => { const go = t => { if (!on) return; f(t); requestAnimationFrame(go) }; requestAnimationFrame(go) },
      on: (el, e, f, o) => { el.addEventListener(e, f, o); offs.push(() => el.removeEventListener(e, f, o)) },
      size: (el, f) => { const r = new ResizeObserver(() => f()); r.observe(el); offs.push(() => r.disconnect()) },
      stop() { on = false; ids.forEach(i => { clearInterval(i); clearTimeout(i) }); offs.forEach(f => f()) }
    };
  }
};
