/* Keeping up on a slower computer or phone. The page is always the same story at the same speed; a device that struggles just gets
   fewer points of light. The two things that draw on every frame (world.js and race.js) say when they do: beat(time). If the
   usual gap between frames stays long for a couple of seconds, PACE.keep (the share of the points drawn) glides down and
   PACE.sharp (the most screen dots per point of the page) drops. On a machine that keeps up nothing changes, and the
   check is one subtraction per frame. It never goes back up while the page is open, so it can't flicker between the two. */
const PACE = { level: 0, keep: 1, sharp: 2 };
{
const STEPS = [null, { keep: .55, sharp: 1.25, over: 27 }, { keep: .3, sharp: 1, over: 40 }];      // over: milliseconds between frames that count as struggling. A phone saving its battery runs at a steady 33, so it stops at the first step
let last = 0, gaps = [], slow = 0;
PACE.beat = time => {
  const gap = time - last; last = time; if (gap <= 0) return;                       // both of them in the same frame
  const goal = STEPS[PACE.level]?.keep ?? 1; if (PACE.keep > goal) PACE.keep = Math.max(goal, PACE.keep - Math.min(gap, 100) / 4000);      // thinning out over a second or two, not all at once
  if (PACE.level === STEPS.length - 1 || time < 1500 || gap > 400) return;          // still opening, or it had stopped for a while
  gaps.push(gap); if (gaps.length < 24) return;
  const usual = gaps.sort((a, b) => a - b)[12]; gaps = [];                          // the middle one, so a single hiccup doesn't count
  slow = usual > STEPS[PACE.level + 1].over ? slow + 1 : 0; if (slow < 3) return;
  slow = 0; PACE.level++; PACE.sharp = STEPS[PACE.level].sharp; document.dispatchEvent(new CustomEvent('lighter'));
};
}
