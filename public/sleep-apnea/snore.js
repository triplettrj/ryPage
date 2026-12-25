/* Finding snores in a night of sound levels. Nothing here touches the page or the microphone, so src/sleep-apnea.test.js can
   check it. Two steps:
   1. Detector takes one level (dB, 80 to 300 Hz) every tenth of a second and gives back sounds that stand out from the room.
   2. analyse() keeps the sounds that repeat at the pace of breathing, and measures the quiet gaps between runs of them.
   The gap measure follows the snore time interval index of Alencar et al. (Physica A 2013): intervals of 10 to 100 seconds,
   per hour. That study had 17 patients, so the page never turns the number into a grade. */
const Snore = {
  ON: 10, OFF: 6,                  // dB over the room's own level that starts and ends a sound
  SHORTEST: .4, LONGEST: 3.5,      // seconds. Snores in the literature run about 0.55 to 3
  GAP: [10, 100],

  detector() {
    const recent = []; let floor = null, n = 0, open = null, under = 0, smooth = null;
    return {
      /* t: seconds. Returns { start, end, loud } when a sound has just ended */
      push(t, db) {
        db = Math.max(-75, db); recent.push(db); if (recent.length > 300) recent.shift();
        if (n++ % 10 === 0 && recent.length >= 30) floor = [...recent].sort((a, b) => a - b)[recent.length * .2 | 0];
        smooth = smooth === null ? db : smooth + (db - smooth) * .6;
        if (floor === null) return null;
        const over = smooth - floor;
        if (!open) { if (over >= Snore.ON) { open = { start: t, end: t, loud: over }; under = 0; } return null; }
        open.loud = Math.max(open.loud, over);
        if (over >= Snore.OFF) { open.end = t + .1; under = 0; return null; }
        if (++under < 3) return null;
        const done = open, long = done.end - done.start; open = null;
        return long >= Snore.SHORTEST && long <= Snore.LONGEST ? done : null;
      },
      get level() { return floor === null ? 0 : Math.max(0, smooth - floor); },
    };
  },

  /* sounds: from the detector, in order. breaks: [from, to] times when nothing was heard */
  analyse(sounds, breaks = []) {
    const cut = (a, b) => breaks.some(([from, to]) => from < b && to > a);
    const middle = list => list.length ? [...list].sort((a, b) => a - b)[list.length >> 1] : 0;
    const runs = []; let run = [];
    const close = () => { if (run.length >= 3 && middle(run.slice(1).map((s, i) => s.start - run[i].start)) >= 2) runs.push(run); run = []; };
    for (const s of sounds) {
      const before = run.at(-1), wait = before && s.start - before.start;
      if (before && wait < 1.5) continue;                                 // the same breath
      if (before && (wait > 10 || cut(before.end, s.start))) close();
      run.push(s);
    }
    close();
    const snores = runs.flat(), usual = middle(snores.map(s => s.loud)), gaps = [];
    runs.forEach((r, i) => {
      if (!i) return;
      const from = runs[i - 1].at(-1).end, to = r[0].start, long = to - from;
      if (long < Snore.GAP[0] || long > Snore.GAP[1] || cut(from, to)) return;
      if (sounds.filter(s => s.start > from && s.end < to).length > 2) return;      // something else was going on
      gaps.push({ from, to, long, loudEnd: r[0].loud >= usual + 6 });
    });
    return {
      snores, gaps,
      snoring: runs.reduce((sum, r) => sum + r.at(-1).end - r[0].start, 0),
      length: middle(snores.map(s => s.end - s.start)),
      longest: snores.reduce((m, s) => Math.max(m, s.end - s.start), 0),
      longestGap: gaps.reduce((m, g) => Math.max(m, g.long), 0),
    };
  },
};
if (typeof module !== 'undefined') module.exports = Snore;
