/* "Click me" ("Tap me" on a touch screen): a small bubble on a button, which glows under it. In a group of buttons it moves on
   from one to the next, so it is clear that every one of them can be clicked. It is gone as soon as one of the group has been.
   The groups are set up at the end of this file. The names round the globe don't get it: they stay see-through until their own light goes. */
const cue = () => {
  const bubble = document.createElement('span'); bubble.className = 'cue'; bubble.setAttribute('aria-hidden', 'true');
  bubble.textContent = matchMedia('(hover:none)').matches ? 'Tap me' : 'Click me';
  let at = null;
  return {
    get at() { return at; },
    on(button) { if (button === at) return; at?.classList.remove('cued'); at = button; at.classList.add('cued'); at.append(bubble); },
    off() { at?.classList.remove('cued'); at = null; bubble.remove(); },
  };
};
/* box: the group. free: which of its buttons are worth pointing at */
const cueRound = (box, free = () => true) => {
  const hint = cue(), STAY = 2600; let seen = false, timer = 0, moving = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const next = () => {
    const all = [...box.querySelectorAll('button')].filter(free); if (!all.length) return;
    if (!hint.at?.isConnected || !box.matches(':hover')) hint.on(all[(all.indexOf(hint.at) + 1) % all.length]);      // it holds still while a mouse is over the group
  };
  const run = () => { clearInterval(timer); timer = 0; if (!seen || document.hidden) return; if (!hint.at) next(); if (moving) timer = setInterval(next, STAY); };
  const watch = new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; run(); }, { threshold: .6 });
  const motion = e => { moving = e.detail; run(); };
  watch.observe(box); document.addEventListener('motion', motion); document.addEventListener('visibilitychange', run);
  box.addEventListener('click', e => { if (!e.target.closest('button')) return; watch.disconnect(); document.removeEventListener('motion', motion); document.removeEventListener('visibilitychange', run); clearInterval(timer); hint.off(); }, { capture: true });
};
document.addEventListener('DOMContentLoaded', () => {
  cueRound(document.getElementById('events'), b => b.getAttribute('aria-pressed') !== 'true');
  cueRound(document.getElementById('systems'));
});
