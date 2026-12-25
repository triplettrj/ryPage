/* The questions and the result. Answers live only in this page's fields: nothing is stored or sent. A recorded night, if there is one, joins the summary. */
{
const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const SIGNS = [
  ['pauses', 'Someone has seen me stop breathing, choke or gasp in my sleep'],
  ['sleepy', 'I’m often sleepy or worn out during the day'],
  ['driving', 'I’ve dozed off, or nearly, while driving'],
  ['pressure', 'I have high blood pressure, or take medicine for it'],
  ['headache', 'I wake up with headaches'],
  ['waking', 'I have trouble staying asleep'],
  ['urinate', 'I get up to pee more than once a night'],
  ['mouth', 'I wake up with a dry mouth'],
];
const PAST = [
  ['heart', 'Serious heart or lung disease'],
  ['stroke', 'A stroke'],
  ['nerve', 'A nerve or muscle disease that weakens breathing'],
  ['opioid', 'I take opioid medicine regularly'],
  ['insomnia', 'Severe insomnia'],
];
for (const [box, list] of [['signs', SIGNS], ['past', PAST]]) {
  $(box).append(...list.map(([id, text]) => { const i = el('input'); i.type = 'checkbox'; i.id = id; return el('label', '', i, el('span', '', text)); }));
}

let metric = false, step = 0;
const steps = [...document.querySelectorAll('.step')];
const num = id => { const v = $(id).value.trim().replace(',', '.'); return /^\d+(\.\d+)?$/.test(v) ? +v : NaN; };
const inside = (x, low, high) => x >= low && x <= high;
const picked = name => document.querySelector(`input[name=${name}]:checked`)?.value;
const cm = () => metric ? num('cm') : num('ft') * 30.48 + ($('inch').value.trim() ? num('inch') : 0) * 2.54;
const kg = () => metric ? num('kg') : num('lb') * .45359237;
const neck = () => $('neck-no').checked ? null : metric ? num('neck-cm') : num('neck-us') * 2.54;

for (const b of document.querySelectorAll('[data-units] button')) b.onclick = () => {
  metric = b.dataset.u === 'metric';
  for (const o of b.parentNode.children) o.setAttribute('aria-pressed', o === b);
  for (const e of document.querySelectorAll('[data-for]')) e.hidden = (e.dataset.for === 'metric') !== metric;
};
$('neck-no').onchange = () => { for (const id of ['neck-us', 'neck-cm']) $(id).disabled = $('neck-no').checked; };

/* What is wrong with each answer, or nothing */
const faults = [
  () => !inside(num('age'), 1, 120) ? 'Enter your age in years.' : num('age') < 18 ? 'This check is only for adults. Children’s sleep apnea looks different, so please ask a pediatrician about snoring or pauses in breathing.' : '',
  () => picked('sex') ? '' : 'Pick one to go on.',
  () => (!metric && $('inch').value.trim() && !(num('inch') < 12)) ? 'Inches should be between 0 and 11.' : !inside(cm(), 120, 230) ? 'Check your height.' : !inside(kg(), 30, 350) ? 'Check your weight.' : '',
  () => neck() === null || inside(neck(), 25, 70) ? '' : metric ? 'Enter a size between 25 and 70 cm, or tick the box.' : 'Enter a size between 10 and 27 inches, or tick the box.',
  () => picked('snore') ? '' : 'Pick one to go on.',
  () => '', () => '',
];
const show = (n, focus = true) => {
  step = n; $('err').textContent = '';
  steps.forEach((s, i) => s.classList.toggle('on', i === n));
  $('bar').style.width = (n + 1) / steps.length * 100 + '%'; $('count').textContent = `Question ${n + 1} of ${steps.length}`;
  $('back').hidden = !n; $('next').textContent = n === steps.length - 1 ? 'See my result' : 'Next';
  const heard = Night.snores(); $('heard').hidden = !heard; $('heard').textContent = `Your recording picked up ${heard} snores.`;
  if (focus) { steps[n].querySelector('legend').focus({ preventScroll: true }); if ($('form').getBoundingClientRect().top < 64) scrollTo({ top: scrollY + $('form').getBoundingClientRect().top - 84 }); }
};
$('back').onclick = () => show(step - 1);
$('form').onsubmit = e => {
  e.preventDefault();
  const fault = faults[step](); if (fault) { $('err').textContent = fault; steps[step].querySelector('input:not([type=radio]):not([hidden])')?.focus({ preventScroll: true }); return; }
  if (step < steps.length - 1) show(step + 1); else finish();
};
show(0, false);

function finish() {
  const has = Object.fromEntries([...SIGNS, ...PAST].map(([id]) => [id, $(id).checked])), snore = picked('snore'); has.loud = snore === 'loud';
  const bmi = NoSAS.bmi(kg(), cm()), age = num('age'), sex = picked('sex'), neckCm = neck();
  const s = NoSAS.score({ age, sex, bmi, neckCm, snores: snore === 'unknown' ? null : snore !== 'no' });
  const signs = NoSAS.symptoms(has), kind = NoSAS.result(s.band, signs), range = s.low === s.high ? `${s.low}` : `${s.low} to ${s.high}`;
  const missing = [neckCm === null && 'your neck size', snore === 'unknown' && 'whether you snore'].filter(Boolean).join(' and ');
  const lab = PAST.some(([id]) => has[id]);
  const [head, lede] = {
    above: ['Ask a doctor about a sleep test.', `You scored ${range} out of 17. At 8 or more, the chance of sleep apnea is higher. It doesn’t mean you have it. A sleep test will tell you.`],
    unsure: ['Your score needs one more answer.', `It lands between ${s.low} and ${s.high}, and the cut-off is 8. It depends on ${missing}. Find that out and take the check again, or ask your doctor.`],
    'unsure-symptoms': ['Your symptoms are worth a doctor’s visit.', `Your score is somewhere between ${s.low} and ${s.high}, depending on ${missing}. What you told us about your sleep is reason enough to ask, whatever the final number.`],
    'below-symptoms': ['Your score is low, but your symptoms still count.', `You scored ${range} out of 17, under the cut-off of 8. The score doesn’t include most of the symptoms you ticked, and it misses some people who have sleep apnea. Tell a doctor about them.`],
    below: ['Your score is under the cut-off.', `You scored ${range} out of 17, and 8 is the cut-off. That makes sleep apnea less likely, but it isn’t an all-clear. If you start to snore loudly, gasp at night or feel sleepy by day, see a doctor.`],
  }[kind];
  const title = el('h2', '', head); title.tabIndex = -1;
  const out = [el('div', '', title, el('p', 'lede', lede))];
  if (has.driving) out.push(el('p', 'warn', el('b', '', 'Don’t drive when you feel sleepy.'), 'Dozing at the wheel can kill you or someone else. Call your doctor soon, and tell them this first.'));
  if (signs.guideline) out.push(el('p', 'lede', 'Your answers also match what US sleep doctors call a raised risk of moderate to severe sleep apnea: daytime sleepiness along with at least two of loud snoring, pauses in breathing and high blood pressure.'));

  const mark = el('i'), label = el('b', '', range.replace(' to ', '–')), track = el('div', 'track', mark, label), pc = x => x / NoSAS.MAX * 100;
  mark.style.left = pc(s.low) + '%'; mark.style.width = `calc(${pc(s.high - s.low)}% + 10px)`; label.style.left = `clamp(30px, ${pc((s.low + s.high) / 2)}%, calc(100% - 30px))`;
  const scale = el('div', 'scale', track, el('div', 'ends', el('span', '', '0'), el('span', '', '8, cut-off'), el('span', '', '17')));
  scale.setAttribute('role', 'img'); scale.setAttribute('aria-label', `Score ${range} on a scale from 0 to 17. The cut-off is 8.`); out.push(scale);

  const todo = kind === 'below'
    ? ['Keep this page in mind if your sleep changes.', 'Ask someone who shares your room if you ever snore or stop breathing.']
    : ['Book a visit with your doctor. Many can order a sleep test, or send you to a sleep clinic.', 'Bring the summary below.',
      lab ? 'Ask about a night in a sleep lab. With the conditions you ticked, guidelines recommend that over a home test.' : 'Ask if a home sleep test is right for you.',
      'If a home test finds nothing but you still have signs, ask about a lab test.'];
  out.push(el('div', 'two',
    el('div', '', el('h3', '', 'What to do next'), el('ol', 'todo', ...todo.map(t => el('li', '', t)))),
    el('div', '', el('h3', '', 'How your score adds up'), el('ul', 'parts', ...s.parts.map(p => el('li', '', el('span', '', p.name), el('span', '', p.points === null ? `not known, up to ${p.max}` : `${p.points} of ${p.max}`)))))));

  const day = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const ticked = list => list.filter(([id]) => has[id]).map(([, t]) => `- ${t}`).join('\n') || '- None reported';
  const size = metric ? `${num('cm')} cm, ${num('kg')} kg` : `${num('ft')} ft ${num('inch') || 0} in, ${num('lb')} lb`;
  const text = `ApneaCheck sleep apnea screening, ${day}
NoSAS score: ${range} of 17 (cut-off 8)
Age ${age}, ${sex} at birth
${size}, BMI ${bmi.toFixed(1)}
Neck: ${neckCm === null ? 'not measured' : metric ? `${num('neck-cm')} cm` : `${num('neck-us')} in (${neckCm.toFixed(1)} cm)`}
Snoring: ${{ no: 'no', yes: 'yes', loud: 'loud, most nights', unknown: 'not known' }[snore]}

Symptoms:
${ticked(SIGNS)}

Medical history:
${ticked(PAST)}${Night.summary()}

Self-reported screening, not a diagnosis.`;
  const copy = el('button', 'btn', 'Copy summary'), print = el('button', 'btn line', 'Print'), again = el('button', 'btn line', 'Change my answers'), said = el('p', 'fine');
  for (const b of [copy, print, again]) b.type = 'button'; said.setAttribute('role', 'status');
  const pre = el('pre', '', text);
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(text); said.textContent = 'Copied. Paste it into a message or a note.'; }
    catch { getSelection().selectAllChildren(pre); said.textContent = 'Your browser blocked copying. The text is selected, so you can copy it yourself.'; }
  };
  print.onclick = () => window.print();
  again.onclick = () => { $('result').hidden = true; $('form').hidden = false; document.querySelector('.intro').hidden = false; show(0); $('check').scrollIntoView(); };
  out.push(el('div', 'note', el('h3', '', 'For your doctor'), pre, el('div', 'acts', copy, print, again), said));

  $('result').replaceChildren(...out); $('result').hidden = false; $('form').hidden = true; document.querySelector('.intro').hidden = true;
  $('check').scrollIntoView(); title.focus({ preventScroll: true });
}
}
