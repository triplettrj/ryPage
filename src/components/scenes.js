import { NIGHT, dotAt } from './night';

const clamp = n => Math.max(0, Math.min(1, n));

/** Everything that moves as you scroll. Returns a function that undoes it. */
export function startScenes(root) {
  const $ = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const calm = window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const sections = all('section'), lines = all('#mon li'), dots = all('.night button');
  const inbox = $('#claude picture'), tv = $('.board'), night = $('.night'), curve = $('.night svg');
  let queued = 0;

  const draw = () => {
    queued = 0;
    const v = window.innerHeight, box = e => e.getBoundingClientRect();

    // The page takes the color of the project you are looking at.
    let ground = 'black';
    for (const s of sections) if (box(s).top < v * 0.42) ground = s.dataset.g;
    document.body.className = ground;
    if (calm) { lines.forEach(l => { l.className = 'now'; }); return; }

    // Claude: the line that matches the part of the inbox on screen.
    const read = (v * 0.5 - box(inbox).top) / box(inbox).height;
    const now = lines.reduce((k, l, i) => (+l.dataset.at <= read ? i : k), 0);
    lines.forEach((l, i) => { l.className = i === now ? 'now' : ''; });

    // PulseClass: the TV shrinks from the full width of the window.
    const p = clamp((v * 0.8 - box(tv.parentElement).top) / (v * 0.8)), full = window.innerWidth / tv.offsetWidth;
    tv.style.setProperty('--grow', full + (1 - full) * p);

    // Night Noises: the night draws itself, and each noise appears on its hour.
    const drawn = clamp((v * 0.9 - box(night).top) / (v * 0.7));
    curve.style.clipPath = `inset(-9px ${(1 - drawn) * 100}% -9px 0)`;
    dots.forEach((d, i) => { d.style.visibility = dotAt(NIGHT[i]) <= drawn ? 'visible' : 'hidden'; });
  };
  const ask = () => { queued ||= requestAnimationFrame(draw); };

  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  draw();

  // The projects' own animations are plain files in public/home/, loaded as the page is read rather than built into it.
  let gone = false, stop;
  const url = new URL('home/scenes.js', document.baseURI).href;
  import(/* webpackIgnore: true */ url).then(m => { if (!gone) stop = m.start(root); }).catch(e => console.warn('No animations:', e));

  return () => {
    window.removeEventListener('scroll', ask);
    window.removeEventListener('resize', ask);
    window.removeEventListener('load', ask);
    cancelAnimationFrame(queued);
    gone = true;
    stop?.();
  };
}
