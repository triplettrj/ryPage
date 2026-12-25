/* The NoSAS score (Marti-Soler et al., Lancet Respiratory Medicine 2016): neck, obesity, snoring, age, sex. 0 to 17 points,
   and 8 or more means a higher chance of sleep apnea. Nothing here touches the page, so src/sleep-apnea.test.js can check it.
   A neck size or snoring answer the person doesn't know is null. The score is then a range, never a guess. */
const NoSAS = {
  CUTOFF: 8,
  MAX: 17,
  bmi: (kg, cm) => kg / (cm / 100) ** 2,

  score({ age, sex, bmi, neckCm, snores }) {
    const parts = [
      { name: 'Neck over 40 cm (15¾ in)', max: 4, points: neckCm == null ? null : neckCm > 40 ? 4 : 0 },
      { name: 'Body mass index', max: 5, points: bmi >= 30 ? 5 : bmi >= 25 ? 3 : 0 },
      { name: 'Snoring', max: 2, points: snores == null ? null : snores ? 2 : 0 },
      { name: 'Age over 55', max: 4, points: age > 55 ? 4 : 0 },
      { name: 'Male sex', max: 2, points: sex === 'male' ? 2 : 0 },
    ];
    const low = parts.reduce((sum, p) => sum + (p.points ?? 0), 0);
    const high = parts.reduce((sum, p) => sum + (p.points ?? p.max), 0);
    return { parts, low, high, band: low >= 8 ? 'above' : high >= 8 ? 'unsure' : 'below' };
  },

  /* Symptoms sit beside the score and are never added to it. `guideline` is the American Academy of Sleep Medicine's 2017
     wording for a raised risk of moderate to severe sleep apnea: daytime sleepiness plus two of the other three. */
  symptoms(has) {
    const two = [has.loud, has.pauses, has.pressure].filter(Boolean).length >= 2;
    const minor = ['headache', 'waking', 'urinate', 'mouth'].filter(k => has[k]).length;
    return {
      guideline: Boolean(has.sleepy && two),
      concern: Boolean(has.sleepy || has.pauses || has.loud || has.driving || minor >= 2),
    };
  },

  /* Which of the five results to show */
  result(band, { concern }) {
    if (band === 'above') return 'above';
    if (band === 'unsure') return concern ? 'unsure-symptoms' : 'unsure';
    return concern ? 'below-symptoms' : 'below';
  },
};
if (typeof module !== 'undefined') module.exports = NoSAS;
