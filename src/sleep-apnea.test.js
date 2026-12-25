import NoSAS from '../public/sleep-apnea/score';

const base = { age: 40, sex: 'female', bmi: 22, neckCm: 34, snores: false };
const total = over => NoSAS.score({ ...base, ...over }).low;

test('NoSAS points match the published score', () => {
  expect(total({})).toBe(0);
  expect(total({ neckCm: 40 })).toBe(0);
  expect(total({ neckCm: 40.1 })).toBe(4);
  expect(total({ bmi: 24.99 })).toBe(0);
  expect(total({ bmi: 25 })).toBe(3);
  expect(total({ bmi: 29.99 })).toBe(3);
  expect(total({ bmi: 30 })).toBe(5);
  expect(total({ snores: true })).toBe(2);
  expect(total({ age: 55 })).toBe(0);
  expect(total({ age: 56 })).toBe(4);
  expect(total({ sex: 'male' })).toBe(2);
  expect(total({ age: 60, sex: 'male', bmi: 33, neckCm: 44, snores: true })).toBe(NoSAS.MAX);
});

test('8 is the cut-off, and unknown answers give a range', () => {
  const band = over => NoSAS.score({ ...base, ...over }).band;
  expect(band({ bmi: 31, snores: true })).toBe('below'); // 7
  expect(band({ bmi: 26, snores: true, sex: 'male' })).toBe('below'); // 7
  expect(band({ age: 56, neckCm: 41 })).toBe('above'); // 8
  expect(NoSAS.score({ ...base, bmi: 31, neckCm: null, snores: null })).toMatchObject({ low: 5, high: 11, band: 'unsure' });
  expect(band({ neckCm: null, snores: null })).toBe('below'); // 6 at most
  expect(band({ age: 60, bmi: 31, neckCm: null })).toBe('above'); // 9 without the neck
});

test('symptoms are never lost behind a low score', () => {
  const s = NoSAS.symptoms;
  expect(NoSAS.result('below', s({ pauses: true }))).toBe('below-symptoms');
  expect(NoSAS.result('below', s({ driving: true }))).toBe('below-symptoms');
  expect(NoSAS.result('below', s({ headache: true, waking: true }))).toBe('below-symptoms');
  expect(NoSAS.result('below', s({ mouth: true }))).toBe('below');
  expect(NoSAS.result('unsure', s({ sleepy: true }))).toBe('unsure-symptoms');
  expect(s({ sleepy: true, loud: true, pressure: true }).guideline).toBe(true);
  expect(s({ sleepy: true, loud: true }).guideline).toBe(false);
  expect(s({ loud: true, pauses: true, pressure: true }).guideline).toBe(false);
});

/* a night written as [seconds, dB] pieces, put through the detector */
const Snore = require('../public/sleep-apnea/snore');
const listen = pieces => {
  const ear = Snore.detector(), sounds = [];
  let t = 0;
  for (const [secs, db] of pieces) for (let i = 0; i < Math.round(secs * 10); i++) { t += .1; const s = ear.push(t, db); if (s) sounds.push(s); }
  return sounds;
};
const QUIET = -60, breaths = n => Array.from({ length: n }, () => [[1.2, -35], [2.8, QUIET]]).flat();

test('snores are counted and measured', () => {
  const r = Snore.analyse(listen([[10, QUIET], ...breaths(20), [5, QUIET]]));
  expect(r.snores).toHaveLength(20);
  expect(r.length).toBeGreaterThan(1);
  expect(r.length).toBeLessThan(1.6);
  expect(r.gaps).toHaveLength(0);
});

test('gaps of 10 to 100 seconds between runs of snores are found', () => {
  const r = Snore.analyse(listen([[10, QUIET], ...breaths(6), [22, QUIET], ...breaths(6), [4, QUIET], ...breaths(6), [150, QUIET], ...breaths(6), [5, QUIET]]));
  expect(r.snores).toHaveLength(24);
  expect(r.gaps).toHaveLength(1);
  expect(Math.round(r.gaps[0].long)).toBeGreaterThanOrEqual(24);
  expect(r.gaps[0].long).toBeLessThan(26);
});

test('a slammed door, a cough and a steady fan are not snores', () => {
  const r = Snore.analyse(listen([[10, QUIET], [.6, -25], [30, QUIET], [.5, -30], [.4, QUIET], [.5, -30], [40, QUIET], [120, -40], [20, QUIET]]));
  expect(r.snores).toHaveLength(0);
});

test('time that was not heard is never counted as a gap', () => {
  const sounds = listen([[10, QUIET], ...breaths(6), [22, QUIET], ...breaths(6), [5, QUIET]]);
  expect(Snore.analyse(sounds).gaps).toHaveLength(1);
  expect(Snore.analyse(sounds, [[40, 50]]).gaps).toHaveLength(0);
});
