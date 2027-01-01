// Kestrel Assay Lab, a made-up pharmaceutical testing lab. The page is an instrument: everything is a reading.
// The 96 wells, the four curves and the IC50 figures are one set of data, so a well on the plate is a point on a curve.
{
const CPD = [['KA-118', 12.4, 1.05, '#7566ee'], ['KA-204', 48.2, .92, '#25a9d6'], ['KA-377', 212, 1.18, '#b98a10'], ['KA-409', 1150, .98, '#d23f6e']];
const DOSE = [...Array(10)].map((_, i) => 10 ** (4 - i * .5)); // nM, 10 µM down in half-log steps
const LEFT = (x, c) => 100 / (1 + (x / c[1]) ** c[2]);          // % signal left at a dose
const PEAKS = [['Impurity A', 2.31, .060, .12], ['Impurity B', 4.05, .075, .21], ['Active ingredient', 6.42, .110, 99.27], ['Impurity C', 7.58, .090, .31], ['Impurity D', 9.64, .120, .09]];
const BATCH = [
  ['HB-2207', 'Metformin 500 mg', 18, 18, 'Ready to release', 'ok', ['Assay 99.8%', 'Dissolution 94% at 30 min', 'Water 0.31%', 'Total impurities 0.73%']],
  ['HB-2211', 'Amoxicillin 250 mg', 14, 18, 'Testing', '', ['Assay 100.4%', 'Dissolution 91% at 30 min', 'Water, running on KF-02', 'Microbial count, day 3 of 5']],
  ['HB-2212', 'Insulin glargine 3 mL', 9, 22, 'Testing', '', ['Potency 101.2%', 'Purity, running on HPLC-03', 'Sterility, day 6 of 14', 'Endotoxin below 0.5 EU/mL']],
  ['HB-2198', 'Ibuprofen 400 mg', 17, 18, 'Out of limit', 'bad', ['Assay 99.1%', 'Dissolution 78% at 30 min, limit is 80%', 'Retest booked for 2:30 pm', 'Water 0.44%']],
  ['HB-2215', 'Salbutamol inhaler', 3, 16, 'Testing', '', ['Dose uniformity, in queue', 'Leak rate 0.02 g a day', 'Assay, in queue', 'Particle size, in queue']]
];
const RIGS = [['HPLC-01', 'rrrrrriirrrrrrrrrirrrrrr'], ['HPLC-02', 'rrrrrrrrrrrrirrrrrrrrrrr'], ['HPLC-03', 'iirrrrrrrrrrrrrrrriirrrr'], ['LCMS-01', 'rrrrrrrrssssssrrrrrrrrrr'], ['qPCR-01', 'iiiiiiirrrrirrrrirrrrrrr'], ['qPCR-02', 'iiiiiiirrrrrrrrrirrriiii'], ['KF-02', 'iiiiiiiirrirrrrrrrirrrrr'], ['GC-01', 'iiiiiiiissssssssssssssss']];
const COLD = [['Freezer 1', -80, 6, .5], ['Freezer 3', -80, 6, .6, 1], ['Freezer 7', -20, 4, .4], ['Stability room', 25, 2, .18]];
const KPI = [['Samples today', 1284, '', [980, 1010, 1122, 1090, 1180, 1204, 1284]], ['Median turnaround', 26.4, ' h', [33, 31.2, 30.1, 29.4, 28, 27.1, 26.4]], ['Right first time', 98.7, '%', [97.1, 97.4, 97.2, 98, 98.3, 98.5, 98.7]], ['Cost per test', 3.18, '$', [3.6, 3.52, 3.55, 3.4, 3.31, 3.22, 3.18]], ['Invoiced this month', 412600, '$', [310, 322, 345, 361, 380, 399, 412.6]], ['Instruments running', 7, ' of 8', [6, 7, 7, 8, 7, 6, 7]]];
const LOG = [['HPLC-03', 'injection 41 finished', 'Batch HB-2212, test 9 of 22'], ['Booking', 'courier slot taken, 4:10 pm', 'Release of HB-2207'], ['Accounting', 'invoice drafted, $18,400', 'HB-2207, 18 tests'], ['Stock', 'acetonitrile down to 11 L', 'Order of 40 L ready to approve'], ['Payroll and shifts', 'night analyst confirmed', 'Shift 22:00 to 06:00'], ['Maintenance', 'GC-01 detector part shipped', 'Back in service tomorrow'], ['qPCR-01', 'plate 3 read, 96 of 96 wells', 'Curves refitted'], ['KF-02', 'water 0.31%', 'Batch HB-2211, test 15 of 18']];
const PALE = ['#1b1830', '#2b2454', '#3f3480', '#5848b0', '#7564e0', '#9a8cff', '#c3baff', '#efecff'];
const heat = v => { const x = W$.clamp(v / 105) * 7, i = Math.min(6, x | 0), a = PALE[i], b = PALE[i + 1], h = (s, j) => parseInt(s.slice(1 + j * 2, 3 + j * 2), 16); return `rgb(${[0, 1, 2].map(j => Math.round(h(a, j) + (h(b, j) - h(a, j)) * (x - i))).join()})` };
const nM = x => x >= 1000 ? (x / 1000).toPrecision(3) + ' µM' : x.toPrecision(3) + ' nM';
const signal = t => PEAKS.reduce((s, p) => s + p[3] / p[2] * Math.exp(-((t - p[1]) ** 2) / (2 * p[2] ** 2)), 0) + .006 * Math.sin(t * 31) * Math.sin(t * 7.3);

WORLDS.lab = {
  title: 'Kestrel Assay Lab', door: 'Pharma lab', bg: '#0f0e15',
  fonts: 'https://fonts.googleapis.com/css2?family=Saira+Semi+Condensed:wght@400;500;600&family=Sometype+Mono:wght@400;500;600&display=swap',
  css: `
:host{--ink:#eceaf6;--dim:#a29fb8;--line:#2b2839;--uv:#9a8cff;--sf:#0f0e15;--up:#17151f;background:var(--sf);color:var(--ink);color-scheme:dark;font:400 15px/1.35 "Saira Semi Condensed","Arial Narrow",sans-serif}
.m,td,dd,.num{font-family:"Sometype Mono",ui-monospace,monospace;font-variant-numeric:tabular-nums}
:focus-visible{outline:2px solid #fff;outline-offset:1px}
.bar{display:flex;flex-wrap:wrap;gap:0 26px;align-items:center;padding:0 16px;border-bottom:1px solid var(--line)}
h1{font-size:22px;font-weight:600;line-height:1.100;padding:12px 0}.ways{display:flex;margin-left:auto}.ways button{min-height:48px;padding:0 14px;border-left:1px solid var(--line);color:var(--dim);font-weight:500}.ways button:hover{color:#fff;background:var(--up)}
.clock{font-size:15px;color:var(--uv)}
.kpi{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border-bottom:1px solid var(--line)}
.kpi div{padding:12px 16px 10px;border-right:1px solid var(--line)}.kpi div:last-child{border:0}.kpi dt{color:var(--dim);font-size:14px}.kpi dd{font-size:clamp(24px,2.300vw,34px);line-height:1.150;letter-spacing:-.05em;white-space:nowrap}.kpi dd small{font-size:.55em;letter-spacing:0;color:var(--dim)}.kpi svg{width:100%;height:24px;margin-top:5px}
.grid{display:grid;grid-template-columns:repeat(24,minmax(0,1fr))}
.p{padding:14px 16px 16px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column}
.a{grid-column:span 10}.b{grid-column:span 7}.c{grid-column:span 7}.d{grid-column:span 16}.e{grid-column:span 8}.f{grid-column:span 9}.g{grid-column:span 8}.h{grid-column:span 7}
.p header{display:flex;gap:10px;align-items:center;justify-content:space-between;min-height:32px;margin-bottom:10px}h2{font-size:17px;font-weight:600;line-height:1.150}.p header p{color:var(--dim);font-size:14px;text-align:right}
.seg{display:flex;border:1px solid var(--line)}.seg button{min-width:40px;min-height:32px;padding:0 10px;color:var(--dim);font:500 14px "Sometype Mono",monospace;border-right:1px solid var(--line)}.seg button:last-child{border:0}.seg [aria-pressed=true]{background:var(--uv);color:#0f0e15}
.plate{display:grid;grid-template-columns:18px repeat(12,minmax(0,1fr));gap:3px;align-items:center;font:400 12px "Sometype Mono",monospace;color:var(--dim);text-align:center;touch-action:pan-y}
.plate button{aspect-ratio:1;border-radius:50%;width:100%;transition:opacity .2s,background .5s;position:relative}.plate .off{opacity:.22}.plate button[aria-pressed=true]{box-shadow:0 0 0 2px var(--sf),0 0 0 4px #fff}
.plate button.live{animation:read .5s}@keyframes read{30%{background:#fff;transform:scale(1.120)}}
.scale{display:flex;gap:10px;align-items:center;font-size:13px;color:var(--dim);margin:10px 0 0 21px}.scale i{flex:1;height:6px;background:linear-gradient(90deg,${PALE.join()})}
.read{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:auto;padding-top:12px;gap:10px}.read dt{font-size:13px;color:var(--dim)}.read dd{font-size:18px;letter-spacing:-.04em;white-space:nowrap}
.ch{position:relative;flex:1;min-height:236px;touch-action:pan-y}.ch svg,.ch canvas{position:absolute;inset:0;width:100%;height:100%}
svg text{fill:var(--dim);font:400 12px "Sometype Mono",monospace}svg .ink{fill:var(--ink)}
.tip{position:absolute;top:0;left:0;pointer-events:none;background:#242134;color:#fff;padding:6px 9px;font:400 13px/1.45 "Sometype Mono",monospace;white-space:pre;z-index:2}
.keys{width:100%;border-collapse:collapse;margin-top:8px}.keys td{padding:0}.keys button{display:grid;grid-template-columns:14px minmax(0,1fr) auto auto;gap:10px;width:100%;min-height:34px;align-items:center;border-top:1px solid var(--line);font:400 14px "Sometype Mono",monospace}.keys button:hover,.keys [aria-pressed=true]{background:var(--up)}.keys i{width:12px;height:12px;border-radius:50%}.keys span{color:var(--dim)}
.bt{border-top:1px solid var(--line)}.bt>button{display:grid;grid-template-columns:78px minmax(0,1fr) auto;gap:2px 10px;width:100%;padding:9px 0;align-items:baseline}.bt>button:hover{background:var(--up)}.bt .m{font-size:14px}.bt .st{font-size:14px;color:var(--dim)}.bt .ok{color:#7fdcb0}.bt .bad{color:#ffb0a3;font-weight:600}
.tests{grid-column:1/-1;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;height:7px;margin-top:5px}.tests i{background:#2b2839}.tests .y{background:var(--uv)}.tests .x{background:#ff7a66}
.bt ul{padding:0 0 12px 88px;font-size:14px;color:var(--dim)}.bt li{padding:2px 0}
.pk{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid var(--line);margin-top:10px}.pk div{padding:8px 10px 0 0}.pk dt{font-size:13px;color:var(--dim)}.pk dd{font-size:16px;letter-spacing:-.03em}
.log{flex:1;overflow:hidden;min-height:250px;max-height:400px}.log li{border-top:1px solid var(--line);padding:8px 0;display:grid;grid-template-columns:106px minmax(0,1fr);gap:0 10px;font-size:14px}.log li:first-child{animation:in .5s}@keyframes in{from{background:#3f3480}}.log .m{font-size:13px;color:var(--uv)}.log small{grid-column:2;font-size:14px;color:var(--dim)}
.rig{display:grid;grid-template-columns:64px minmax(0,1fr) 40px;gap:10px;align-items:center;min-height:31px;font:400 14px "Sometype Mono",monospace}.rig div{display:grid;grid-template-columns:repeat(24,1fr);height:16px}.rig i{border-right:1px solid var(--sf)}.rig .r{background:#7564e0}.rig .i{background:#2b2839}.rig .s{background:repeating-linear-gradient(135deg,#b98a10 0 3px,#3a2b12 3px 6px)}.rig span:last-child{text-align:right;color:var(--dim)}
.leg{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--dim);margin-top:auto;padding-top:10px}.leg i{display:inline-block;width:12px;height:12px;margin-right:6px;vertical-align:-1px}
.cold{border-top:1px solid var(--line);padding:9px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;align-items:baseline}.cold:first-of-type{border:0}.cold .m{font-size:20px;letter-spacing:-.04em}.cold svg{grid-column:1/-1;width:100%;height:38px}.cold small{grid-column:1/-1;font-size:14px;color:#ffb0a3}
.end{padding:22px 16px 40px;display:flex;flex-wrap:wrap;gap:14px 30px;justify-content:space-between;align-items:center;color:var(--dim)}.end p{max-width:70ch}.end a{color:#0f0e15;background:var(--uv);padding:13px 18px;text-decoration:none;font-weight:600}
@media(max-width:1100px){.a,.b,.c,.d,.e,.f,.g,.h{grid-column:span 12}.a,.d,.c{grid-column:1/-1}}
@media(max-width:760px){.grid{display:block}.p{border-right:0;padding-bottom:22px}.bar{padding:0 14px}.clock{margin-left:auto}.ways{order:-1;width:calc(100% + 28px);margin:0 -14px;border-bottom:1px solid var(--line)}.ways button{flex:1;text-align:center;padding:0 6px}.ways button:first-child{border:0}
  .kpi{grid-template-columns:repeat(3,minmax(0,1fr))}.kpi div{padding:10px 8px 8px 14px}.kpi div:nth-child(3n){border-right:0}.kpi div:nth-child(-n+3){border-bottom:1px solid var(--line)}.kpi dt{font-size:13px;line-height:1.150;min-height:30px;display:flex;align-items:end}.kpi dd{font-size:21px}.kpi svg{height:18px}
  .ch{min-height:250px;flex:none}.pk{grid-template-columns:repeat(3,minmax(0,1fr))}.seg button{min-height:40px}.log{max-height:330px}.keys button{min-height:44px}}`,
  html: () => `<div class="bar"><h1>Kestrel Assay Lab</h1><p class="clock m" id="clock"></p>${W$.ways('lab')}</div>
  <dl class="kpi" id="kpi"></dl>
  <div class="grid">
    <section class="p a"><header><h2>Plate reader, 96 wells</h2><div class="seg" id="plates" role="group" aria-label="Plate">${[1, 2, 3, 4].map(n => `<button type="button" data-p="${n}" aria-pressed="${n === 3}" aria-label="Plate ${n}">P${n}</button>`).join('')}</div></header><div class="plate" id="plate"></div><div class="scale"><span>0%</span><i></i><span>100% signal</span></div><dl class="read" id="read"></dl></section>
    <section class="p b"><header><h2>Dose response</h2><p>Signal left, %</p></header><div class="ch" id="dose"></div><div class="keys" id="keys"></div></section>
    <section class="p c"><header><h2>Batches in testing</h2><p>Tests done</p></header><div id="batch"></div></section>
    <section class="p d"><header><h2>HPLC-03 live, <span id="inj"></span></h2><div class="seg" role="group" aria-label="Zoom"><button type="button" data-z="1" aria-pressed="false">×1</button><button type="button" data-z="40" aria-pressed="true">×40</button><button type="button" data-z="200" aria-pressed="false">×200</button></div></header><div class="ch" id="chro"><canvas></canvas></div><dl class="pk" id="pk"></dl></section>
    <section class="p e"><header><h2>Records as they land</h2><p class="m" id="rate"></p></header><ol class="log" id="log"></ol></section>
    <section class="p f"><header><h2>Control sample, last 30 runs</h2><p>% of target</p></header><div class="ch" id="ctl"></div></section>
    <section class="p g"><header><h2>Instruments, last 24 hours</h2><p>In use</p></header><div id="rigs"></div><p class="leg"><span><i style="background:#7564e0"></i>Running</span><span><i style="background:#2b2839"></i>Idle</span><span><i style="background:repeating-linear-gradient(135deg,#b98a10 0 3px,#3a2b12 3px 6px)"></i>Being serviced</span></p></section>
    <section class="p h"><header><h2>Cold storage, 24 hours</h2><p>°C</p></header><div id="cold"></div></section>
  </div><footer class="end">${W$.foot()}</footer>`,

  start(root) {
    const $ = i => root.getElementById(i), T = W$.clock(), two = n => String(n).padStart(2, '0');
    let plate = 3, well = 'C5', only = -1, zoom = 40, wells = {};
    const stamp = d => `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
    T.every(97, () => { const d = new Date; $('clock').textContent = stamp(d) + '.' + String(d.getMilliseconds()).padStart(3, '0') });

    $('kpi').innerHTML = KPI.map(([n, v, u, s]) => { const lo = Math.min(...s), hi = Math.max(...s), y = x => 21 - (x - lo) / (hi - lo) * 18, t = v.toLocaleString('en-US'); return `<div><dt>${n}</dt><dd>${u === '$' ? `<small>$</small>${v < 10 ? v.toFixed(2) : t}` : t + (u ? `<small>${u}</small>` : '')}</dd><svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M${s.map((x, i) => `${i * 16.6} ${y(x).toFixed(1)}`).join('L')}" fill="none" stroke="#9a8cff" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg></div>` }).join('');

    /* plate and curves: one set of numbers */
    function measure() {
      const r = W$.seeded(plate * 911 + 7), C = CPD.map(c => [c[0], c[1] * (.8 + plate * .067), c[2], c[3]]); wells = {};
      for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) {
        const c = C[y >> 1], n = (r() + r() - 1) * 6, v = x < 10 ? LEFT(DOSE[x], c) + n : x === 10 ? 100 + n * .6 : 1.5 + Math.abs(n) * .3;
        wells['ABCDEFGH'[y] + (x + 1)] = { c: x < 10 ? y >> 1 : -1, x, v: Math.max(.2, v), d: DOSE[x] };
      }
      return C;
    }
    let fits = measure();
    $('plate').innerHTML = '<span></span>' + [...Array(12)].map((_, i) => `<span>${i + 1}</span>`).join('') + [...'ABCDEFGH'].map(r => `<span>${r}</span>` + [...Array(12)].map((_, i) => `<button type="button" data-w="${r}${i + 1}"></button>`).join('')).join('');
    const dots = [...root.querySelectorAll('[data-w]')];
    function paint(live) {
      dots.forEach((b, i) => { const w = wells[b.dataset.w]; b.style.background = heat(w.v); b.className = only >= 0 && w.c !== only ? 'off' : ''; b.setAttribute('aria-pressed', b.dataset.w === well); b.setAttribute('aria-label', `Well ${b.dataset.w}, ${w.v.toFixed(1)}%`); if (live) { b.style.animationDelay = (i % 12) * 30 + 'ms'; b.classList.add('live') } });
      const w = wells[well]; $('read').innerHTML = [['Well', well], ['Sample', w.c >= 0 ? CPD[w.c][0] : w.x === 10 ? 'Full signal' : 'Blank'], ['Dose', w.c >= 0 ? nM(w.d) : 'None'], ['Signal', w.v.toFixed(1) + '%']].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
      dose();
      $('keys').innerHTML = CPD.map((c, i) => `<button type="button" data-k="${i}" aria-pressed="${i === only}"><i style="background:${c[3]}"></i>${c[0]}<span>IC50</span>${nM(fits[i][1])}</button>`).join('');
    }
    // A chart in SVG, drawn at its real size. f(w, h) gives the markup.
    const chart = (id, f) => { const e = $(id); let s = e.querySelector('svg'); if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.prepend(s) } const w = e.clientWidth, h = e.clientHeight; if (w) { s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = f(w, h) } };
    const tip = (id, x, y, t) => { const e = $(id); let p = e.querySelector('.tip'); if (!p) { p = document.createElement('div'); p.className = 'tip'; e.append(p) } p.hidden = !t; if (!t) return; p.textContent = t; p.style.transform = `translate(${W$.clamp(x + 12, 0, e.clientWidth - p.offsetWidth)}px,${W$.clamp(y - p.offsetHeight - 10, 0, e.clientHeight)}px)` };
    const D = { l: 34, b: 24, t: 8, r: 10 }, dx = (v, w) => D.l + (Math.log10(v) + .6) / 4.7 * (w - D.l - D.r), dy = (v, h) => D.t + (1 - v / 110) * (h - D.t - D.b);
    function dose() {
      chart('dose', (w, h) => {
        let s = [0, 50, 100].map(v => `<path d="M${D.l} ${dy(v, h)}H${w - D.r}" stroke="#2b2839"/><text x="${D.l - 6}" y="${dy(v, h) + 4}" text-anchor="end">${v}</text>`).join('') + [[1, '1 nM'], [10, '10'], [100, '100'], [1000, '1 µM'], [10000, '10 µM']].map(([v, t]) => `<text x="${dx(v, w)}" y="${h - 5}" text-anchor="${v === 10000 ? 'end' : 'middle'}">${t}</text>`).join('');
        fits.forEach((c, i) => {
          const o = only < 0 || only === i ? 1 : .15; let p = ''; for (let q = -.6; q <= 4.1; q += .05) p += (p ? 'L' : 'M') + dx(10 ** q, w).toFixed(1) + ' ' + dy(LEFT(10 ** q, c), h).toFixed(1);
          s += `<g opacity="${o}"><path d="${p}" fill="none" stroke="${c[3]}" stroke-width="2"/>${Object.entries(wells).filter(([, v]) => v.c === i).map(([n, v]) => `<circle cx="${dx(v.d, w)}" cy="${dy(v.v, h)}" r="${n === well ? 6 : 3.5}" fill="${n === well ? '#fff' : c[3]}" stroke="#0f0e15" stroke-width="${n === well ? 2 : 1}"/>`).join('')}</g>`;
        });
        return s;
      });
    }
    const nearest = e => { const b = $('dose').getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best, d = 1e9; for (const [n, v] of Object.entries(wells)) { if (v.c < 0 || only >= 0 && v.c !== only) continue; const q = Math.hypot(dx(v.d, b.width) - x, dy(v.v, b.height) - y); if (q < d) { d = q; best = n } } return best };
    for (const ev of ['pointermove', 'pointerdown']) $('dose').addEventListener(ev, e => { const n = nearest(e), v = wells[n], b = $('dose'); if (n !== well) { well = n; paint() } tip('dose', dx(v.d, b.clientWidth), dy(v.v, b.clientHeight), `${CPD[v.c][0]}, well ${n}\n${nM(v.d)}  ${v.v.toFixed(1)}%`) });
    $('dose').addEventListener('pointerleave', () => tip('dose'));
    $('plate').addEventListener('pointerover', e => { const b = e.target.closest('[data-w]'); if (b && e.pointerType === 'mouse') { well = b.dataset.w; paint() } });
    T.every(9000, () => { if (!document.hidden) paint(true) }); // the reader passes over the plate again

    /* batches */
    let openB = 3;
    const batch = () => $('batch').innerHTML = BATCH.map((b, i) => `<div class="bt"><button type="button" data-b="${i}" aria-expanded="${i === openB}"><span class="m">${b[0]}</span><span>${b[1]}</span><span class="m">${b[2]}/${b[3]}</span><span class="tests" aria-hidden="true">${[...Array(b[3])].map((_, j) => `<i class="${j < b[2] ? 'y' : b[5] === 'bad' && j === b[2] ? 'x' : ''}"></i>`).join('')}</span><span class="st ${b[5]}" style="grid-column:1/-1">${b[4]}</span></button>${i === openB ? `<ul>${b[6].map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</div>`).join('');

    /* chromatogram: the pen draws twelve minutes in twenty seconds, then the next injection starts */
    const cv = root.querySelector('#chro canvas'), cx = cv.getContext('2d'), area = PEAKS.reduce((t, p) => t + p[3], 0); let inj = 42, began = performance.now() - 11500, look = null, seen = -1;
    function pen(now) {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || document.hidden) return;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d) }
      let at = (now - began) / 20000 * 12; if (at > 15) { began = now; at = 0; inj++ } at = Math.min(12, Math.max(0, at));
      const L = 40, B = 24, X = t => L + t / 12 * (w - L - 10), max = 905 * 1.08 / zoom, Y = v => h - B - 4 - Math.min(1.04, v / max) * (h - B - 22);
      cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h); cx.font = '12px "Sometype Mono",monospace'; cx.lineWidth = 1; cx.strokeStyle = '#2b2839'; cx.fillStyle = '#a29fb8';
      const step = [1, 2, 5, 10, 20, 50, 100, 200, 400].find(s => max / s <= 5); cx.textAlign = 'right'; for (let v = 0; v <= max; v += step) { cx.beginPath(); cx.moveTo(L, Y(v)); cx.lineTo(w - 10, Y(v)); cx.stroke(); cx.fillText(v, L - 6, Y(v) + 4) }
      cx.textAlign = 'center'; for (let t = 0; t <= 12; t += 2) cx.fillText(t + (t === 12 ? ' min' : ''), Math.min(X(t), w - 22), h - 6);
      const path = new Path2D; path.moveTo(X(0), Y(0)); for (let px = 0; X(0) + px <= X(at); px += .75) { const t = px / (w - L - 10) * 12; path.lineTo(X(t), Y(Math.max(0, signal(t)))) }
      const fill = new Path2D(path); fill.lineTo(X(at), Y(0)); fill.closePath(); cx.fillStyle = 'rgb(154 140 255/.13)'; cx.fill(fill); cx.strokeStyle = '#9a8cff'; cx.lineWidth = 2; cx.lineJoin = 'round'; cx.stroke(path);
      cx.textAlign = 'center'; PEAKS.forEach(p => { if (at < p[1] + .25) return; const top = Y(p[3] / p[2]); if (h - B - 4 - top < 5) return; cx.fillStyle = '#eceaf6'; cx.fillText(p[1].toFixed(2), X(p[1]) + (top < 20 ? .36 / 12 * (w - L - 10) + 20 : 0), Math.max(14, top - 7)) });
      if (at < 12) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X(at), Y(Math.max(0, signal(at))), 4, 0, 7); cx.fill() }
      if (look !== null) { const t = W$.clamp((look - L) / (w - L - 10)) * 12; cx.strokeStyle = '#a29fb8'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(X(t), 0); cx.lineTo(X(t), h - B); cx.stroke(); tip('chro', X(t), 40, t <= at ? `${t.toFixed(2)} min\n${Math.max(0, signal(t)).toFixed(2)} mAU` : `${t.toFixed(2)} min\nnot read yet`) }
      const n = PEAKS.filter(p => at > p[1] + .25).length; if (n !== seen) { seen = n; $('inj').textContent = `injection ${inj}`; $('pk').innerHTML = PEAKS.map((p, i) => `<div><dt>${p[0]}</dt><dd>${i < n ? (p[3] / area * 100).toFixed(2) + '%' : '--'}</dd></div>`).join('') }
    }
    T.frame(pen);
    $('chro').addEventListener('pointermove', e => look = e.clientX - $('chro').getBoundingClientRect().left); $('chro').addEventListener('pointerleave', () => { look = null; tip('chro') });

    /* control chart */
    const r = W$.seeded(5), runs = [...Array(30)].map((_, i) => i === 22 ? 103.6 : 100 + (r() + r() + r() - 1.5) * 2.5);
    const cy = (v, h) => 10 + (105.5 - v) / 11 * (h - 36), cX = (i, w) => 36 + i / 29 * (w - 84);
    const control = () => chart('ctl', (w, h) => `<rect x="36" y="${cy(103, h)}" width="${w - 84}" height="${cy(97, h) - cy(103, h)}" fill="#17151f"/>` + [[104.5, '+3 SD'], [103, '+2 SD'], [100, 'Target'], [97, '−2 SD'], [95.5, '−3 SD']].map(([v, t]) => `<path d="M36 ${cy(v, h)}H${w - 48}" stroke="${v === 100 ? '#2b2839' : '#6d6985'}" ${v === 100 ? '' : 'stroke-dasharray="6 4"'}/><text x="30" y="${cy(v, h) + 4}" text-anchor="end">${Math.round(v) === v ? v : ''}</text><text x="${w - 42}" y="${cy(v, h) + 4}">${t}</text>`).join('') + `<path d="M${runs.map((v, i) => `${cX(i, w)} ${cy(v, h)}`).join('L')}" fill="none" stroke="#9a8cff" stroke-width="2"/>` + runs.map((v, i) => `<circle cx="${cX(i, w)}" cy="${cy(v, h)}" r="4" fill="${i === 22 ? '#ffcf6b' : '#9a8cff'}" stroke="#0f0e15" stroke-width="2"/>`).join('') + `<text class="ink" x="${cX(22, w)}" y="${cy(104.5, h) - 6}" text-anchor="middle">Run 23, repeated</text><text x="36" y="${h - 4}">Run 1</text><text x="${w - 48}" y="${h - 4}" text-anchor="end">Run 30</text>`);
    $('ctl').addEventListener('pointermove', e => { const b = $('ctl').getBoundingClientRect(), i = Math.round(W$.clamp((e.clientX - b.left - 36) / (b.width - 84)) * 29); tip('ctl', cX(i, b.width), cy(runs[i], b.height), `Run ${i + 1}\n${runs[i].toFixed(2)}%`) }); $('ctl').addEventListener('pointerleave', () => tip('ctl'));

    $('rigs').innerHTML = RIGS.map(([n, s]) => `<div class="rig"><span>${n}</span><div aria-hidden="true">${[...s].map(c => `<i class="${c}"></i>`).join('')}</div><span>${Math.round(s.split('r').length / 24 * 100 - 100 / 24)}%</span></div>`).join('');

    /* cold storage */
    const q = W$.seeded(31), lines = COLD.map(([, t, , j, bad]) => [...Array(96)].map((_, i) => t + (q() - .5) * j * 2 + (bad && i > 12 && i < 21 ? [3, 11, 19, 16, 11, 7, 4, 2][i - 13] : 0)));
    const cold = () => $('cold').innerHTML = COLD.map(([n, t, lim, j, bad], i) => { const l = lines[i], lo = t - lim, hi = bad ? t + 20 : t + lim, y = v => 36 - (v - lo) / (hi - lo) * 34; return `<div class="cold"><span>${n}</span><span class="m" data-c="${i}">${l[95].toFixed(1)}</span><svg viewBox="0 0 95 38" preserveAspectRatio="none" role="img" aria-label="${n}, last 24 hours"><path d="M0 ${y(t + lim)}H95" stroke="#6d6985" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/><path d="M${l.map((v, k) => `${k} ${y(v).toFixed(2)}`).join('L')}" fill="none" stroke="${bad ? '#ff8f7d' : '#9a8cff'}" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>${bad ? '<small>Door open at 3:12 am, rose to −61. Samples checked.</small>' : ''}</div>` }).join('');
    T.every(1400, () => COLD.forEach((c, i) => { const e = root.querySelector(`[data-c="${i}"]`); if (e) e.textContent = (c[1] + (Math.random() - .5) * c[3] * 2).toFixed(1) }));

    let li = 0; const land = (ms = 0) => { const [a, b, c] = LOG[li++ % LOG.length], d = new Date(Date.now() - ms), e = document.createElement('li'); e.innerHTML = `<span class="m">${stamp(d)}.${String(d.getMilliseconds()).padStart(3, '0')}</span><span>${a}, ${b}</span><small>${c}</small>`; $('log').prepend(e); while ($('log').children.length > 8) $('log').lastChild.remove(); $('rate').textContent = `${1276 + li} today` };
    for (let i = 7; i; i--) land(i * 41370 + i * i * 977); T.every(4300, () => document.hidden || land());

    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset, press = s => b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      if (d.w) { well = d.w; paint() }
      else if (d.p) { plate = +d.p; press(); fits = measure(); paint(true) }
      else if (d.k) { only = only === +d.k ? -1 : +d.k; paint(); root.querySelector(`[data-k="${d.k}"]`).focus({ preventScroll: true }) }
      else if (d.z) { zoom = +d.z; press() }
      else if (d.b) { openB = openB === +d.b ? -1 : +d.b; batch(); root.querySelector(`[data-b="${d.b}"]`).focus({ preventScroll: true }) }
    });
    paint(); batch(); cold(); T.size($('dose'), dose); T.size($('ctl'), control);
    return () => T.stop();
  },

  // Down the microscope: sheets of a hexagonal crystal rush past, then its atoms settle into the 96 wells.
  burst(c, { w, h, ox, oy, root }) {
    const big = Math.max(w, h), E = [], V = [], N = 5, r3 = Math.sqrt(3), R = W$.seeded(9);
    for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) { const x = r3 * (a + b / 2), y = 1.5 * b; if (Math.hypot(x, y) > 8) continue; const p = k => [x + Math.sin(k * 1.0472), y + Math.cos(k * 1.0472)]; for (let k = 0; k < 3; k++) { E.push([...p(k), ...p(k + 1)]); if (k < 2) V.push(p(k)) } }
    const stars = [...Array(96)].map(() => [R() * 6.283, .2 + R() * .5]); let to;
    return { cover: 1.9, end: 3.05, draw(t) {
      const m = W$.ease(t / .8), cx = ox + (w / 2 - ox) * m, cy = oy + (h / 2 - oy) * m, gone = W$.clamp((t - 2.45) / .5);
      c.globalAlpha = (t < 1.9 ? W$.clamp(t * 3.5) : 1) * (1 - gone); c.fillStyle = '#0f0e15'; c.fillRect(0, 0, w, h);
      const z0 = 1.5 * t + 3.6 * t ** 2.3, fade = 1 - W$.clamp((t - 1.65) / .45);
      if (fade > 0) for (let i = 26; i >= 0; i--) { // far sheets first
        const z = i * 1.25 + 1 - z0 + 5; if (z < .09 || z > 13) continue;
        const s = big * .3 / z, a = W$.clamp((13 - z) / 6) * W$.clamp(z * 2.2) * fade, tw = i * .32 + t * .35, co = Math.cos(tw) * s, si = Math.sin(tw) * s, near = z < 3;
        c.beginPath(); for (const e of E) { const x = cx + e[0] * co - e[1] * si, y = cy + e[0] * si + e[1] * co, X = cx + e[2] * co - e[3] * si, Y = cy + e[2] * si + e[3] * co; if (Math.max(x, X) < 0 || Math.min(x, X) > w || Math.max(y, Y) < 0 || Math.min(y, Y) > h) continue; c.moveTo(x, y); c.lineTo(X, Y) }
        const col = ['#9a8cff', '#25a9d6', '#9a8cff', '#d23f6e'][i % 4];
        if (near) { c.globalAlpha = a * .22; c.strokeStyle = col; c.lineWidth = 12 / z; c.stroke() } c.globalAlpha = a; c.strokeStyle = near ? '#dcd6ff' : col; c.lineWidth = near ? 2 : 1.2; c.stroke();
        if (z < 6) { c.fillStyle = '#fff'; const q = Math.min(26, 5 / z + 1); c.beginPath(); for (const v of V) { const x = cx + v[0] * co - v[1] * si, y = cy + v[0] * si + v[1] * co; if (x < -q || x > w + q || y < -q || y > h + q) continue; c.moveTo(x + q, y); c.arc(x, y, q, 0, 6.283) } c.globalAlpha = a * .9; c.fillStyle = near ? '#efecff' : col; c.fill() }
      }
      if (t < 2.1) { c.globalAlpha = W$.clamp(t * 4) * W$.clamp((2.1 - t) * 5); const mag = Math.round(10 ** (1 + t * 2.45)), txt = '×' + mag.toLocaleString('en-US'), px = Math.min(84, w / 6.5); c.font = `500 ${px}px "Sometype Mono",monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#0f0e15'; c.lineJoin = 'round'; c.strokeText(txt, w / 2, h / 2); c.fillStyle = '#fff'; c.fillText(txt, w / 2, h / 2) }
      if (t > 1.9) { // the atoms find their wells
        to ??= [...root().querySelectorAll('[data-w]')].map(b => { const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width / 2, b.style.background] });
        to.forEach(([x, y, r, col], i) => { const q = W$.clamp((t - 1.9 - (i % 12) * .012) / .55), e = q * q * (3 - 2 * q), [a, d] = stars[i], X = w / 2 + Math.cos(a + e) * d * big * (1 - e * .4), Y = h / 2 + Math.sin(a + e) * d * big * (1 - e * .4); c.globalAlpha = W$.clamp((t - 1.9) * 9) * (1 - W$.clamp((t - 2.8) / .25)); c.fillStyle = e > .8 ? col : '#efecff'; c.beginPath(); c.arc(X + (x - X) * e, Y + (y - Y) * e, 3 + (r - 3) * e, 0, 6.283); c.fill() });
      }
    } };
  }
};
}
