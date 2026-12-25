/* The overnight recorder and its report. A web page can only listen while it is open on a lit screen, so it asks the phone to
   stay awake, and writes down any time it was cut off. The sound is worked through here and thrown away, except for a few
   short clips. Those and the numbers are kept in this browser (IndexedDB) and are never sent. */
const Night = { summary: () => '', snores: () => null };
{
const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const clock = ms => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const span = s => { const m = Math.round(s / 60); return m < 1 ? 'under 1 min' : m < 60 ? `${m} min` : `${m / 60 | 0} h ${m % 60} min`; };
const RATE = 8000, KEEP = 130, CLIPS = { gap: 8, snore: 4 };

/* ---- What is kept ---- */
let base = null;
const open = () => base ??= new Promise((ok, no) => {
  const ask = indexedDB.open('sleep-apnea', 1);
  ask.onupgradeneeded = () => { ask.result.createObjectStore('nights', { keyPath: 'start' }); ask.result.createObjectStore('clips', { keyPath: 'id' }); };
  ask.onsuccess = () => ok(ask.result); ask.onerror = () => no(ask.error);
});
const store = async (name, mode, work) => { const db = await open(); return new Promise((ok, no) => { const t = db.transaction(name, mode), r = work(t.objectStore(name)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
const save = night => store('nights', 'readwrite', s => s.put({ start: night.start, end: night.end, sounds: night.sounds, breaks: night.breaks })).then(() => true, () => false);

/* ---- Listening ---- */
let on = null;
const say = text => { $('live-note').textContent = text; };

async function awake() {
  try { on.lock = await navigator.wakeLock.request('screen'); } catch { if (on) on.lock = null; }
  if (on) $('live-lock').hidden = Boolean(on.lock);
}
async function hear() {      // open the microphone and wire it up. Also used to pick up again after being cut off
  const me = on;
  const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  if (on !== me) { mic.getTracks().forEach(t => t.stop()); return; }
  const ctx = me.ctx; await ctx.resume();
  me.wires?.forEach(w => w.disconnect()); me.mic?.getTracks().forEach(t => t.stop()); me.mic = mic;
  const pass = (type, hz) => new BiquadFilterNode(ctx, { type, frequency: hz, Q: .707 });
  const src = ctx.createMediaStreamSource(mic), room = pass('lowpass', 3400), hp = pass('highpass', 80), lp = pass('lowpass', 300);
  const ear = new AudioWorkletNode(ctx, 'listen', { numberOfInputs: 2, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit' });
  src.connect(room).connect(ear, 0, 0); src.connect(hp).connect(lp).connect(ear, 0, 1); ear.connect(ctx.destination);
  ear.port.onmessage = e => { if (on === me) tenth(e.data); };
  me.wires = [src, room, hp, lp, ear];
}
function tenth({ secs, db, pcm }) {
  const now = Date.now(), n = on.night;
  if (now - on.wall > 3000) {                            // it was cut off: note the hole and start the room level afresh
    n.breaks.push([(on.wall - n.start) / 1000, (now - n.start) / 1000]); on.detector = Snore.detector(); on.t = (now - n.start) / 1000; on.pcm = []; say('Listening again after a break.');
  }
  on.wall = now; on.t += secs; n.end = now;
  on.pcm.push([on.t, pcm]); if (on.pcm.length > KEEP * 10) on.pcm.shift();
  const sound = on.detector.push(on.t, db);
  if (sound) { n.sounds.push(sound); keepClips(); }
  if (now - on.saved > 60000) { on.saved = now; save(n); }
}
function keepClips() {
  const n = on.night, near = n.sounds.filter(s => s.start > on.t - KEEP + 6), found = Snore.analyse(near, n.breaks);
  const add = (kind, key, size, from, to) => {
    if (on.seen.has(kind + key)) return; on.seen.add(kind + key);
    const mine = on.clips.filter(c => c.kind === kind), least = mine.sort((a, b) => a.size - b.size)[0];
    if (mine.length >= CLIPS[kind]) { if (least.size >= size) return; on.clips.splice(on.clips.indexOf(least), 1); store('clips', 'readwrite', s => s.delete(least.id)).catch(() => {}); }
    const parts = on.pcm.filter(([t]) => t >= from && t <= to).map(p => p[1]); if (!parts.length) return;
    const clip = { id: `${n.start}-${kind}-${key}`, night: n.start, kind, size, at: n.start + key * 1000, wav: wav(parts) };
    on.clips.push(clip); store('clips', 'readwrite', s => s.put(clip)).catch(() => {});
  };
  for (const g of found.gaps) if (on.t > g.to + 5) add('gap', g.from, g.long, g.from - 4, g.to + 5);
  for (const s of found.snores) if (on.t > s.end + 3) add('snore', s.start, s.loud, s.start - 1, s.end + 3);
  on.heard = Snore.analyse(n.sounds, n.breaks).snores.length;
}
function wav(parts) {        // 16-bit WAV, turned up so a quiet room can be heard
  const n = parts.reduce((s, p) => s + p.length, 0), view = new DataView(new ArrayBuffer(44 + n * 2)); let top = 1, at = 44;
  for (const p of parts) for (const x of p) top = Math.max(top, Math.abs(x));
  const gain = Math.min(20, 26000 / top), word = (o, s) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  word(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); word(8, 'WAVEfmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true); view.setUint32(28, RATE * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); word(36, 'data'); view.setUint32(40, n * 2, true);
  for (const p of parts) for (const x of p) { view.setInt16(at, x * gain, true); at += 2; }
  return view.buffer;
}

$('start').onclick = async () => {
  $('rec-err').textContent = '';
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) { $('rec-err').textContent = 'This browser can’t listen. Open this page in Safari on iPhone or Chrome on Android.'; return; }
  $('start').disabled = true;
  const start = Date.now();
  on = { night: { start, end: start, sounds: [], breaks: [] }, ctx: new AudioContext(), detector: Snore.detector(), t: 0, wall: start, saved: start, pcm: [], clips: [], seen: new Set(), heard: 0, lock: null };
  try {
    on.ctx.resume(); await on.ctx.audioWorklet.addModule('listen-worklet.js'); await hear(); on.wall = Date.now(); on.t = (on.wall - start) / 1000;
  } catch (e) {
    on.ctx.close(); on = null; $('start').disabled = false;
    $('rec-err').textContent = e.name === 'NotAllowedError' ? 'The microphone is blocked. Allow it for this site in your browser’s settings, then try again.' : e.name === 'NotFoundError' ? 'No microphone was found on this device.' : 'The microphone didn’t start. Close other apps that use it and try again.';
    return;
  }
  await awake(); say(''); $('live').showModal(); $('stop').textContent = 'Stop and see the report'; on.tick = setInterval(tick, 1000); tick();
};
let armed = 0;
function tick() {
  const n = on.night, now = Date.now(), quiet = now - on.wall;
  $('live-time').textContent = clock(now); $('live-count').textContent = `Listening since ${clock(n.start)}. ${on.heard} ${on.heard === 1 ? 'snore' : 'snores'} so far.`;
  $('live-level').style.width = Math.min(100, on.detector.level * 2.5) + '%';
  $('live-in').style.transform = `translateY(${Math.sin(now / 240000) * 24}px)`;      // so nothing sits on one spot of the screen all night
  if (armed && now > armed) { armed = 0; $('stop').textContent = 'Stop and see the report'; }
  if (quiet > 4000 && !document.hidden && !on.mending) { on.mending = true; say('The microphone was cut off. Trying again.'); hear().catch(() => say('The microphone is off. Tap stop, then start again.')).finally(() => { if (on) setTimeout(() => { if (on) on.mending = false; }, 5000); }); }
}
document.addEventListener('visibilitychange', () => { if (on && !document.hidden) { awake(); on.ctx.resume(); } else if (on) save(on.night); });
$('live').addEventListener('cancel', e => e.preventDefault());
$('live').addEventListener('close', () => { if (on) $('live').showModal(); });
$('stop').onclick = async () => {
  if (!armed) { armed = Date.now() + 4000; $('stop').textContent = 'Tap again to stop'; return; }
  armed = 0; const { night, clips } = on; clearInterval(on.tick); on.mic?.getTracks().forEach(t => t.stop()); on.ctx.close(); on.lock?.release(); on = null;
  $('live').close(); $('start').disabled = false;
  const kept = await save(night); await list(night.start);
  if (!kept) { report(night, clips); $('rec-err').textContent = 'This browser won’t save the night, so the report goes when you close the page.'; }
  $('report').scrollIntoView();
};

/* ---- The report ---- */
let urls = [];
async function list(pick) {
  let nights = []; try { nights = await store('nights', 'readonly', s => s.getAll()); } catch {}
  nights.reverse(); $('nights').hidden = nights.length < 2;
  const night = nights.find(n => n.start === pick) ?? nights[0];
  $('nights').replaceChildren(...nights.slice(0, 14).map(n => { const b = el('button', '', new Date(n.start).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + clock(n.start)); b.type = 'button'; b.setAttribute('aria-pressed', n === night); b.onclick = () => list(n.start); return b; }));
  if (!night) { $('report').replaceChildren(); $('report').hidden = true; Night.summary = () => ''; Night.snores = () => null; return; }
  let clips = []; try { clips = (await store('clips', 'readonly', s => s.getAll())).filter(c => c.night === night.start); } catch {}
  report(night, clips);
}
function report(night, clips, sample = false) {
  const r = Snore.analyse(night.sounds, night.breaks), lost = night.breaks.reduce((s, [a, b]) => s + b - a, 0), heard = Math.max(0, (night.end - night.start) / 1000 - lost), hours = heard / 3600;
  const rate = n => hours >= .5 ? (n / hours).toFixed(n / hours < 10 ? 1 : 0) : null, perHour = rate(r.snores.length), gapRate = rate(r.gaps.length), loud = r.gaps.filter(g => g.loudEnd).length;
  urls.forEach(URL.revokeObjectURL); urls = [];
  const date = new Date(night.start).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const title = r.gaps.length ? `${r.gaps.length} quiet ${r.gaps.length === 1 ? 'gap' : 'gaps'} between snores` : r.snores.length ? `${r.snores.length} snores, and no long gaps` : 'No snoring heard';
  const fact = (n, label) => el('div', '', el('dt', '', label), el('dd', '', n));
  const out = [el('div', '', el('p', 'fine', sample ? 'Sample night, with made-up sound' : `${date}, ${clock(night.start)} to ${clock(night.end)}`), el('h3', 'say-h', title),
    el('p', '', r.gaps.length ? `In a gap, the snoring stopped for 10 seconds or longer and then came back. The longest was ${Math.round(r.longestGap)} seconds. That can be a pause in breathing. It can also be quiet breathing or turning over, and sound alone can’t tell which.`
      : r.snores.length ? 'Snoring without gaps doesn’t rule out sleep apnea. Shallow breathing can’t be heard, and some people with sleep apnea hardly snore.'
      : 'That doesn’t rule out sleep apnea. The phone may have been too far away, and some people with sleep apnea hardly snore.'))];
  if (hours < 4 && !sample) out.push(el('p', 'warn', el('b', '', `Only ${span(heard)} was recorded.`), 'A full night tells you more, because breathing changes as sleep gets deeper.'));
  if (lost > 30) out.push(el('p', 'warn', el('b', '', `Listening was cut off for ${span(lost)}.`), 'The screen locked, or another app took over. Nothing from that time is counted.'));

  const total = (night.end - night.start) / 1000, bins = 48, wide = total / bins, bars = Array.from({ length: bins }, () => [0, 0]);
  const bin = t => bars[Math.min(bins - 1, t / wide | 0)]; r.snores.forEach(s => bin(s.start)[0]++); r.gaps.forEach(g => bin(g.from)[1]++);
  const most = Math.max(1, ...bars.map(b => b[0]));
  const chart = el('div', 'chart', ...bars.map(([s, g]) => { const c = el('span', '', el('i')); c.firstChild.style.height = s / most * 100 + '%'; if (g) c.append(el('b')); return c; }));
  chart.setAttribute('role', 'img'); chart.setAttribute('aria-label', `Snoring through the night: ${r.snores.length} snores and ${r.gaps.length} quiet gaps.`);
  if (r.snores.length) out.push(el('figure', '', chart, el('div', 'hours', el('span', '', clock(night.start)), el('span', '', clock((night.start + night.end) / 2)), el('span', '', clock(night.end))), el('figcaption', 'fine', 'Bars are snores. ', el('em', '', 'Orange dots'), ' mark quiet gaps.')));
  out.push(el('dl', 'facts', ...[
    [perHour ?? r.snores.length, perHour ? 'snores an hour' : 'snores'], [r.length.toFixed(1) + ' s', 'usual snore length'], [r.longest.toFixed(1) + ' s', 'longest snore'],
    [span(r.snoring), `spent snoring, ${Math.round(r.snoring / Math.max(1, heard) * 100)}% of the recording`], [gapRate ?? r.gaps.length, gapRate ? 'quiet gaps an hour' : r.gaps.length === 1 ? 'quiet gap' : 'quiet gaps'], [loud, 'gaps that ended in an extra-loud snore'],
  ].filter(() => r.snores.length).map(([n, l]) => fact(String(n), l))));
  if (gapRate && r.gaps.length) out.push(el('p', 'fine', 'Gaps an hour comes from sound alone. It isn’t the AHI that a sleep test gives, so the mild, moderate and severe ranges don’t apply to it.'));

  if (clips.length) {
    const row = c => { const a = el('audio'); a.controls = true; a.preload = 'none'; const u = URL.createObjectURL(new Blob([c.wav], { type: 'audio/wav' })); urls.push(u); a.src = u; return el('li', '', el('span', '', el('b', '', clock(c.at)), c.kind === 'gap' ? ` ${Math.round(c.size)} seconds of quiet` : ' One of your loudest snores'), a); };
    const of = kind => clips.filter(c => c.kind === kind).sort((a, b) => a.at - b.at).map(row);
    out.push(el('div', '', el('h3', '', 'Listen back'), el('p', '', 'Play the gaps to the end. If you hear a gasp, choke or snort as the sound returns, tell your doctor.'), el('ul', 'clips', ...of('gap'), ...of('snore'))));
  }
  const go = el('a', 'btn', sample ? 'Take the check' : 'Add it to your check'); go.href = '#check';
  if (sample) out.push(el('div', 'acts', go));
  else {
    const bin = el('button', 'btn line', 'Delete this night'); bin.type = 'button'; let sure = false;
    bin.onclick = async () => { if (!sure) { sure = true; bin.textContent = 'Tap again to delete'; setTimeout(() => { sure = false; bin.textContent = 'Delete this night'; }, 4000); return; }
      try { await store('nights', 'readwrite', s => s.delete(night.start)); await store('clips', 'readwrite', s => { const q = s.openCursor(); q.onsuccess = () => { const c = q.result; if (c) { if (c.value.night === night.start) c.delete(); c.continue(); } }; }); } catch {} list(); };
    out.push(el('div', 'acts', go, bin));
  }
  $('report').replaceChildren(...out); $('report').hidden = false;
  Night.snores = () => sample ? null : r.snores.length;
  Night.summary = () => sample ? '' : `

Phone sound recording, ${date} (${span(heard)} recorded)
Snores: ${r.snores.length}${perHour ? `, ${perHour} an hour` : ''}
Usual snore length: ${r.length.toFixed(1)} s, longest ${r.longest.toFixed(1)} s
Time spent snoring: ${span(r.snoring)}
Quiet gaps of 10 to 100 s between snores: ${r.gaps.length}${gapRate ? `, ${gapRate} an hour` : ''}${r.gaps.length ? `, longest ${Math.round(r.longestGap)} s` : ''}
Sound only. Not an AHI: airflow and oxygen were not measured.`;
}

/* A made-up night of levels, put through the same detector */
$('sample').onclick = () => {
  let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const ear = Snore.detector(), sounds = [], end = 7.2 * 3600; let t = 0;
  const level = (secs, db) => { for (let i = 0; i < secs * 10; i++) { const s = ear.push(t += .1, db + rnd() * 3); if (s) sounds.push(s); } };
  while (t < end) {
    const deep = Math.sin(t / 5400 * 6.28 - 1.2) > .1 && t > 1500;
    if (!deep) { level(20, -62); continue; }
    const loud = 18 + rnd() * 10, n = 6 + rnd() * 30 | 0;
    for (let i = 0; i < n; i++) { level(.7 + rnd() * .9, -62 + loud + (i ? 0 : 7)); level(2.4 + rnd() * .8, -62); }
    if (rnd() < .4) level(10 + rnd() * 24, -62);
  }
  const start = new Date(); start.setHours(23, 10, 0, 0); report({ start: +start, end: +start + end * 1000, sounds, breaks: [] }, [], true); $('report').scrollIntoView();
};
list();
}
