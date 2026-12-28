// Runs the projects' own animations on the home page. Each one is a file beside this one, fetched when it is nearly on screen
// and drawn only while it is. The page holds a .pin (a tall box) with a .stage in it that stays put while you scroll through.
const clamp = x => Math.max(0, Math.min(1, x));

export function start(root) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, stops = [], pins = [];
  let gone = false, ticking = false, last = 0, line = Promise.resolve();
  const keep = scene => { if (gone) scene.stop?.(); else stops.push(() => scene.stop?.()); return scene; };
  /* Calls job once, when el is less than a window or so away. One at a time, so two never load in the same moment */
  const soon = (el, job) => {
    const eye = new IntersectionObserver(seen => { if (!seen.some(e => e.isIntersecting)) return; eye.disconnect(); line = line.then(() => gone || job()).catch(e => { el.classList.add('flat'); console.warn('Showing a still picture:', e); }); }, { rootMargin: '130% 0px' });
    eye.observe(el); stops.push(() => eye.disconnect());
  };

  const world = root.querySelector('.world');
  soon(world, async () => {
    const globe = keep((await import('./morningbird.js')).mount(world)), held = world.parentNode, cover = held.nextElementSibling;
    if (calm || !cover) return;
    /* how much of the hold has been scrolled through: from the globe filling the window to the dashboard reaching it */
    const tell = () => { const top = held.parentNode.getBoundingClientRect().top; globe.tell(clamp(-top / Math.max(1, cover.getBoundingClientRect().top - top - held.offsetHeight))); };
    addEventListener('scroll', tell, { passive: true }); stops.push(() => removeEventListener('scroll', tell)); tell();
  });
  /* Claude's section is fetched at once: it makes the page much taller, which must not happen above someone already further down */
  const claude = root.querySelector('.claude-open');
  import('./claude.js').then(m => keep({ stop: m.mount(claude) })).catch(e => console.warn('Claude section stays plain:', e));
  const dash = root.querySelector('.dash');
  soon(dash, async () => (await import('./dashboard.js')).mount(dash, { home: root.querySelector('#morningbird .go').href }));

  for (const [name, still] of [['pulseclass', 1], ['reelcap', .955], ['nightdesk', .62], ['nightnoises', .33]]) {
    const pin = root.querySelector(`.pin.${name}`), stage = pin.firstElementChild, it = { pin, stage, p: 0, seen: false, dirty: true };
    if (calm) pin.classList.add('still');
    soon(pin, async () => {
      it.scene = keep(await (await import(`./${name}.js`)).mount(stage, { again() { it.dirty = true; wake(); } }));
      stage.classList.add('ready');
      if (calm) { it.p = still; it.scene.draw(still, 0); } else it.p = through(it);
      it.dirty = true; wake();
    });
    const eye = new IntersectionObserver(seen => { it.seen = seen.at(-1).isIntersecting; if (it.seen) wake(); });
    eye.observe(pin); stops.push(() => eye.disconnect()); pins.push(it);
  }

  const through = ({ pin, stage }) => { const r = pin.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - stage.offsetHeight)); };
  function frame(now) {
    ticking = false; if (gone || document.hidden) return;
    const gap = Math.min(64, now - last || 16); let more = false; last = now;
    for (const it of pins) {
      if (!it.scene || !it.seen) continue;
      /* glides to where the page is, so the jumps of a mouse wheel look like one movement */
      const goal = calm ? it.p : through(it), was = it.p, far = goal - was;
      it.p = Math.abs(far) > .35 || Math.abs(far) < .0002 ? goal : was + far * (1 - Math.exp(-gap / 95));
      if (it.p !== was || it.dirty || it.scene.alive && !calm) { it.dirty = false; it.scene.draw(it.p, now); }
      if (it.p !== goal || it.scene.alive && !calm) more = true;
    }
    if (more) wake();
  }
  const wake = () => { if (!ticking && !gone) { ticking = true; requestAnimationFrame(frame); } };
  for (const e of ['scroll', 'resize']) { addEventListener(e, wake, { passive: true }); stops.push(() => removeEventListener(e, wake)); }
  document.addEventListener('visibilitychange', wake); stops.push(() => document.removeEventListener('visibilitychange', wake));
  return () => { gone = true; stops.forEach(stop => stop()); };
}
