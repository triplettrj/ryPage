// Slow Fin Divers, a made-up dive centre on Koh Tao. The page is the sea: scrolling down is going down, from the boats to the reef.
{
const BOATS = [
  { n: 'Chaba', at: '8:00 am', to: 'Sail Rock', seats: 16, on: 14, guides: ['Ploy', 'Marek', 'Dao'], c: '#ff6a4d', st: 'Out now, second dive' },
  { n: 'Mali', at: '12:30 pm', to: 'Chumphon Pinnacle', seats: 14, on: 14, guides: ['Jonas', 'Fern', 'Ploy'], c: '#ffd23f', st: 'Full, loading at 12:00' },
  { n: 'Dok Rak', at: '2:00 pm', to: 'Twins', seats: 12, on: 7, guides: [], c: '#ffffff', st: 'Gear is packed' }
];
const NAMES = ['Aisha K.', 'Ben T.', 'Carla M.', 'Dev P.', 'Elin S.', 'Finn O.', 'Grace L.', 'Hugo R.', 'Iris W.', 'Jun H.', 'Kofi A.', 'Lena B.', 'Mateo G.', 'Noi C.', 'Oskar V.', 'Pim D.'];
const SALES = [['Courses', 52000, 'Open Water 4 people, Advanced 2, Rescue 1', 'Booking'], ['Fun dives', 38400, '24 dives at ฿1,600 each, gear included', 'Booking'], ['Try dives', 17500, '7 people at ฿2,500 each', 'Booking'], ['Gear shop', 9800, 'Masks, fins and 9 dry bags over the counter', 'POS'], ['Shopee and Lazada', 6450, '11 parcels to post by 3 pm', 'Shopee and Lazada'], ['Nitrox', 3200, '16 fills at ฿200 each', 'POS']];
const DIVES = [
  ['Ploy’s group', '#e8b400', [[0, 0], [3, 14], [8, 27], [14, 28.4], [20, 25], [26, 19], [32, 14], [37, 9], [40, 5], [43, 5], [45, 0]], '28.4 m'],
  ['Marek’s group', '#ff6a4d', [[0, 0], [4, 10], [10, 17.6], [18, 16.5], [25, 14], [33, 10], [39, 5], [42, 5], [44, 0]], '17.6 m'],
  ['Dao’s students', '#3fb6e8', [[0, 0], [5, 6], [11, 10], [19, 11.8], [27, 9.5], [33, 5], [36, 5], [38, 0]], '11.8 m']
];
const TANKS = [205, 200, 198, 52, 201, 40, 203, 197, 0, 200, 61, 202, 199, 200];
const STEPS = ['Theory', 'Pool', 'Dives 1 and 2', 'Dives 3 and 4', 'Certified'];
const PUPILS = [['Elin S.', 4, 'Last two dives tomorrow, 8:00 am'], ['Dev P.', 3, 'Dives 1 and 2 this afternoon'], ['Grace L.', 3, 'Dives 1 and 2 this afternoon'], ['Kofi A.', 1, 'Medical form still missing'], ['Noi C.', 5, 'Card sent this morning']];
const WEEK = [84200, 96800, 91300, 102400, 118900, 141600, 127350];
const MONEY = [['Sales today', 127350, 1], ['Guides and crew', -24600], ['Boat fuel', -11800], ['Park fees', -6200], ['Air and nitrox', -2450]];
const baht = n => (n < 0 ? '−' : '') + '฿' + Math.abs(n).toLocaleString('en-US');
const FIN = 'M30 0C22-9 6-11-8-5L-20-10C-17-4-17 4-20 10L-8 5C6 11 22 9 30 0Z';
const coral = (i, hh) => { // a branching coral whose tip is exactly the value
  const r = W$.seeded(i * 97 + 13), arm = (y, d, l, w) => `<path d="M30 ${y}C${30 + d * l * .7} ${y - 2} ${30 + d * l} ${y - 8} ${30 + d * l} ${y - 24}M${30 + d * l * .78} ${y - 7}q${d * 9} -2 ${d * 10} -12" stroke-width="${w}"/>`;
  let s = `<path d="M30 ${hh}V${hh * .55}" stroke-width="15"/><path d="M30 ${hh * .6}V${hh * .3}" stroke-width="11"/><path d="M30 ${hh * .35}V4.5" stroke-width="9"/>`;
  for (let y = hh - 14, k = i; y > 42; y -= 24, k++) s += arm(y, k % 2 ? 1 : -1, 11 + r() * 7, 5 + 4 * y / hh);
  return s;
};

WORLDS.dive = {
  title: 'Slow Fin Divers', door: 'Dive centre', bg: '#04122b', bar: '#9fdff0',
  fonts: 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&family=Hanken+Grotesk:wght@400;600;700&family=Patrick+Hand&display=swap',
  css: `
:host{--sun:#ffd23f;--coral:#ff6a4d;--pale:#cfeef6;color:#fff;font:400 17px/1.45 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip;position:relative}
h1,h2,.big{font-family:"Big Shoulders Display","Arial Narrow",sans-serif;font-weight:900;line-height:.92}
h2{font-size:clamp(44px,7vw,84px);text-wrap:balance}
:focus-visible{outline:3px solid var(--sun);outline-offset:3px}
#life{position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.sky{position:relative;z-index:2;background:linear-gradient(#9fdff0,#dff6f2 75%);color:#073a55;padding:0 20px;min-height:350px;overflow:hidden}
.sky .sun{position:absolute;right:max(7vw,24px);top:96px;width:86px;height:86px;border-radius:50%;background:var(--sun);box-shadow:0 0 0 18px rgb(255 210 63/.25),0 0 0 42px rgb(255 210 63/.14)}
.hill{position:absolute;left:0;right:0;bottom:-2px;width:100%;height:120px}
.w{max-width:1120px;margin:auto;position:relative}
.ways{display:flex;flex-wrap:wrap;gap:4px 24px;padding-top:10px;margin-left:-2px}.ways button{min-height:44px;font-weight:700;color:#073a55;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px;text-decoration-color:#4fb3cc}.ways button:hover{text-decoration-color:#073a55}
h1{font-size:clamp(64px,12.500vw,150px);margin-top:22px;max-width:6ch;line-height:.82;letter-spacing:-.01em}@media(min-width:800px){h1{max-width:none}}
.sky .now{position:relative;margin-top:16px;max-width:34ch;font-weight:600;line-height:1.35;padding-bottom:170px}
.sea{position:relative;z-index:2;margin-top:-152px}
.swell{position:relative;height:196px;margin-top:-34px;pointer-events:none}.swell svg.wv{position:absolute;left:-10%;width:120%;height:130%;top:96px;animation:sway 7s ease-in-out infinite alternate}.swell:nth-child(2) svg.wv{animation-duration:9s;animation-direction:alternate-reverse}.swell:last-child{height:184px}.swell:last-child svg.wv{height:90px}
@keyframes sway{from{transform:translateX(-3%)}to{transform:translateX(3%) translateY(5px)}}
.boat{pointer-events:auto;position:absolute;top:calc(112px - min(430px,86vw)*.375);left:var(--x);width:min(430px,86vw);animation:bob 5s ease-in-out infinite alternate;transform-origin:50% 90%;color:#073a55}.swell:nth-child(2) .boat{animation-duration:6.200s;animation-direction:alternate-reverse}
@keyframes bob{from{transform:rotate(-1.300deg) translateY(3px)}to{transform:rotate(1.300deg) translateY(-4px)}}
.boat svg{width:100%;height:auto;overflow:visible}.boat .hull{transition:transform .2s}.boat:hover svg{transform:translateY(-4px)}
.boat text{fill:#073a55;font:900 23px "Big Shoulders Display","Arial Narrow",sans-serif}.boat .s{font:700 14.500px "Hanken Grotesk",sans-serif}
@media(min-width:701px){.sky .now{padding-bottom:226px}}@media(max-width:700px){.boat{left:6vw}.swell:nth-child(2) .boat{left:3vw}.swell:nth-child(3) .boat{left:9vw}}
.deep{position:relative;background:linear-gradient(#087a92,#07638a 16%,#074a72 36%,#06345c 56%,#052347 76%,#04122b);padding:40px 20px 0;margin-top:-1px}
.deep section{position:relative;z-index:2;padding:0 0 130px 66px;max-width:1120px;margin:auto}
.rope{position:absolute;z-index:2;top:0;bottom:500px;left:max(33px,calc(50% - 535px));width:5px;background:repeating-linear-gradient(160deg,#fff 0 7px,#9fd3e2 7px 12px);border-radius:3px}
.m{position:absolute;white-space:nowrap;left:-7px;top:6px;width:58px;font:900 23px/1 "Big Shoulders Display","Arial Narrow",sans-serif;color:#04263f;background:var(--sun);border-radius:20px;text-align:center;padding:6px 0 7px}
.sub{color:var(--pale);margin:12px 0 24px;max-width:52ch}
.bub{position:relative;height:clamp(390px,52vw,500px)}
.bub button{position:absolute;border-radius:50%;display:grid;place-content:center;text-align:center;background:radial-gradient(circle at 32% 26%,rgb(255 255 255/.75) 0 5%,rgb(255 255 255/.12) 13%,rgb(255 255 255/.05) 52%,rgb(190 245 255/.42) 88%,rgb(255 255 255/.85) 100%);animation:flo 5s ease-in-out infinite alternate;line-height:1.150;padding:4px;transition:scale .25s}.bub button:hover{scale:1.040}.bub [aria-pressed=true]{box-shadow:0 0 0 4px var(--sun)}
@keyframes flo{to{transform:translateY(-10px)}}.bub b{font:900 var(--f)/1 "Big Shoulders Display","Arial Narrow",sans-serif;display:block}.bub span{font-weight:600;font-size:clamp(13px,var(--g),18px)}
.say{min-height:52px;border-left:0;font-weight:600;font-size:18px;margin-top:14px;max-width:46ch}
.prof{position:relative;height:min(440px,100vw);touch-action:pan-y}.prof svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}svg text{font:600 14px "Hanken Grotesk",sans-serif;fill:#fff}
.tanks{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:22px 10px;max-width:820px}.tanks button{text-align:center;font:900 21px/1.1 "Big Shoulders Display","Arial Narrow",sans-serif}.tanks svg{width:100%;max-width:74px;height:auto;margin:0 auto 7px;overflow:visible}.tanks .air{transition:y 1.600s ease-out,height 1.600s ease-out}.tanks small{display:block;font:600 14px/1.2 "Hanken Grotesk",sans-serif;color:var(--pale)}.tanks .low small{color:#ffc3b4}
.btn{min-height:50px;padding:0 22px;border-radius:25px;background:var(--sun);color:#04263f;font-weight:700;margin-top:26px}.btn:hover{background:#ffe07a}.btn:disabled{background:#2c6484;color:#cfeef6;cursor:default}
.pup{padding:16px 0}.pup .n{display:flex;flex-wrap:wrap;gap:0 14px;align-items:baseline;justify-content:space-between}.pup .n b{font:900 30px/1 "Big Shoulders Display","Arial Narrow",sans-serif}.pup .n span{color:var(--pale);font-size:16px}
.line{position:relative;display:grid;grid-template-columns:repeat(5,1fr);margin-top:12px}.line::before{content:"";position:absolute;left:10%;right:10%;top:12px;height:5px;background:repeating-linear-gradient(70deg,#fff 0 7px,#9fd3e2 7px 12px);opacity:.75}
.line i{position:relative;justify-self:center;width:30px;height:30px;border-radius:50%;background:#06345c;border:4px solid #8dbfd2}.line .y{background:var(--coral);border-color:#fff}.line .y.gold{background:var(--sun)}.steps{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;font-size:14px;line-height:1.200;color:var(--pale)}
.reef{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-items:end;gap:4px;margin-left:-44px;position:relative}.reef button{display:flex;flex-direction:column;align-items:center;justify-content:end;font-weight:700;font-size:15px}.reef svg{width:60px;max-width:100%;overflow:visible;fill:none;stroke-linecap:round}.reef .v{font:900 21px/1.3 "Big Shoulders Display","Arial Narrow",sans-serif;white-space:nowrap}
.sand{position:relative;z-index:2;background:#e6cf9c;color:#3b2c12;padding:74px 20px 46px;margin-top:-150px}.sand::before{content:"";position:absolute;left:0;right:0;top:-29px;height:30px;background:radial-gradient(60px 30px at 60px 30px,#e6cf9c 98%,#0000) 0 0/120px 100%}
.days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:1120px;margin:-58px auto 44px;padding-left:22px;text-align:center;font-weight:700;font-size:15px}
.cash{max-width:1120px;margin:auto;display:grid;gap:30px 70px}.cash h2{font-size:clamp(44px,6vw,72px)}@media(min-width:800px){.cash{grid-template-columns:1fr 1.100fr}}.cash li{display:flex;justify-content:space-between;gap:20px;padding:10px 0;border-bottom:2px solid #cdb174;font-weight:600}.cash li span:last-child{font:900 25px/1.1 "Big Shoulders Display","Arial Narrow",sans-serif}.cash li:last-child{border:0;align-items:end;padding-top:16px}.cash li:last-child span:last-child{font-size:54px}.cash p{margin-top:12px;max-width:40ch}
.end{position:relative;z-index:2;background:#e6cf9c;color:#3b2c12;padding:26px 20px 50px;display:flex;flex-wrap:wrap;gap:16px 40px;align-items:center}.end p{max-width:56ch}.end a{background:#073a55;color:#fff;padding:14px 22px;border-radius:25px;text-decoration:none;font-weight:700}
.comp{position:fixed;z-index:4;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));width:88px;height:88px;border-radius:50%;background:#0a0f14;box-shadow:0 0 0 5px #ffd23f,0 0 0 8px #0a0f14,0 10px 24px rgb(0 0 0/.4);text-align:center;color:#fff;pointer-events:none;padding-top:18px;transition:opacity .3s}.comp.off{opacity:0}.comp b{display:block;white-space:nowrap;letter-spacing:-.02em;font:900 29px/1 "Big Shoulders Display","Arial Narrow",sans-serif;font-variant-numeric:tabular-nums}.comp span{font-size:13px;font-weight:600;line-height:1.200;display:block;color:#bfe9ee}
dialog{border:0;padding:0;background:none;width:min(440px,calc(100vw - 28px));max-height:88dvh;margin:auto;color:#1d2b33;overflow:visible}dialog::backdrop{background:rgb(3 25 50/.6)}dialog[open]{animation:up .4s cubic-bezier(.2,1.200,.4,1)}@keyframes up{from{transform:translateY(70vh) rotate(-8deg)}}
.slate{background:#f3f6f4;border-radius:26px;box-shadow:inset 0 0 0 7px #d5dddb,0 20px 50px rgb(0 0 0/.45);padding:26px 28px 24px;font:400 20px/1.35 "Patrick Hand","Comic Sans MS",cursive;transform:rotate(-1deg);max-height:86dvh;overflow:auto}.slate::before{content:"";display:block;width:18px;height:18px;border-radius:50%;background:#0c2c45;margin:-6px auto 6px}
.slate h2{font:400 36px/1 "Patrick Hand",cursive}.slate ul{columns:2;margin:10px 0}.slate li::before{content:"✓ ";color:#2c7a55}.slate .btn{font:700 17px "Hanken Grotesk",sans-serif;margin:14px 8px 0 0}.slate .sh{background:#dfe7e5}.slate .warn{color:#b3321a}
@media(max-width:700px){.deep section{padding-left:52px;padding-bottom:110px}.deep{padding-left:14px;padding-right:14px}.rope{left:26px}.m{left:-9px;width:50px;font-size:20px}.tanks{gap:18px 4px}.reef{margin-left:-46px}.days{padding:0;margin-left:-8px;margin-right:-8px;font-size:14px}.reef .v{font-size:18px}.comp{right:auto;left:3px;width:50px;height:50px;padding-top:16px;box-shadow:0 0 0 3px #ffd23f,0 0 0 5px #0a0f14}.comp b{font-size:18px}.comp span{display:none}.steps{font-size:13px}}`,
  html: () => { const wave = (c, k) => `<svg class="wv" viewBox="0 0 1200 170" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22C60 ${4 + k} 110 ${4 + k} 170 22S290 40 340 22 450 ${4 - k} 510 22 630 40 680 22 790 ${4 + k} 850 22 970 40 1020 22 1140 4 1200 22V170H0z" fill="${c}"/></svg>`;
    return `<canvas id="life" aria-hidden="true"></canvas>
  <header class="sky"><i class="sun"></i><svg class="hill" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M420 120C520 96 560 44 650 40S760 76 820 62 930 18 1010 30 1120 92 1200 96V120z" fill="#8cc9c0"/><path d="M0 120V84C70 62 130 70 190 88S320 108 400 120z" fill="#74b9b0"/></svg>
  <div class="w">${W$.ways('dive')}<h1>Slow Fin Divers</h1><p class="now">Three boats today. 22 m visibility, water at 29°C, small waves. Tap a boat, then scroll down to dive.</p></div></header>
  <div class="sea" id="sea">${BOATS.map((b, i) => `<div class="swell"><button type="button" class="boat" data-b="${i}" style="--x:${[8, 52, 24][i]}%"></button>${wave(['#36b3bd', '#169bab', '#087a92'][i], i * 3)}</div>`).join('')}</div>
  <div class="deep" id="deep"><i class="rope"></i>
    <section><span class="m">5 m</span><h2>฿127,350 taken today</h2><p class="sub">The bigger the bubble, the more it brought in. Tap one.</p><div class="bub" id="bub"></div><p class="say" id="say" role="status"></p></section>
    <section><span class="m">12 m</span><h2>This morning at Sail Rock</h2><p class="sub">How deep each group went, minute by minute, from their dive computers. Slide along to read it.</p><div class="prof" id="prof"></div><p class="say" id="psay" role="status"></p></section>
    <section><span class="m">18 m</span><h2 id="th"></h2><p class="sub">Full is 200 bar. Tanks below 180 stay off the boat.</p><div class="tanks" id="tanks"></div><button type="button" class="btn" id="fill">Send the empty ones to be filled</button></section>
    <section><span class="m">22 m</span><h2>Five students on the line</h2><p class="sub">Each float is one part of the Open Water course, from Booking.</p><div id="pups"></div></section>
    <section style="padding-bottom:150px"><span class="m">30 m</span><h2>Seven days of sales, grown as coral</h2><p class="sub">From POS and Booking. Today is still growing.</p><div class="reef" id="reef"></div></section>
  </div>
  <div class="sand"><div class="days" id="days"></div><div class="cash"><div><h2>What’s left on the sea bed</h2><p>Today’s sales after what today cost, from Payroll and Accounting. Two bills are waiting: compressor service ฿8,900 and pier rent ฿15,000.</p></div><ul id="cash"></ul></div></div>
  <footer class="end">${W$.foot()}</footer>
  <div class="comp" aria-hidden="true"><b id="dep"></b><span id="tmp"></span></div>
  <dialog id="dlg" aria-labelledby="dt"><div class="slate" id="slate"></div></dialog>` },

  start(root) {
    const $ = i => root.getElementById(i), T = W$.clock(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, tanks = [...TANKS], guides = BOATS.map(b => [...b.guides]);
    const boat = (b, i) => { const no = !guides[i].length, seats = [...Array(b.seats)].map((_, k) => { const x = 74 + k * (262 / (b.seats - 1)); return k < b.on ? `<path d="M${x - 8} 74c0-14 16-14 16 0z" fill="#073a55"/><circle cx="${x}" cy="53" r="7.500" fill="${['#e9b48a', '#b97a50', '#f3cba6', '#8a5536'][k * 7 % 4]}"/><rect x="${x - 6}" y="50" width="12" height="5" rx="2.500" fill="#073a55"/>` : `<circle cx="${x}" cy="62" r="6" fill="none" stroke="#073a55" stroke-width="2" stroke-dasharray="3 3"/>` }).join('');
      return `<svg viewBox="0 0 400 150" role="img" aria-label="${b.n}, ${b.at} to ${b.to}, ${b.on} of ${b.seats} seats taken${no ? ', no guide yet' : ''}"><path d="M56 30H346" stroke="#073a55" stroke-width="4"/><path d="M50 30L62 16H342L356 30z" fill="${b.c}" stroke="#073a55" stroke-width="3" stroke-linejoin="round"/><path d="M68 30V76M334 30V76" stroke="#073a55" stroke-width="4"/>${seats}<path d="M8 62C22 74 40 76 60 76H360L390 66C386 104 372 138 352 150H56C34 138 14 104 8 62z" fill="#fff" stroke="#073a55" stroke-width="3" stroke-linejoin="round"/><path d="M12 76C20 84 40 86 60 86H362L387 77" fill="none" stroke="${b.c === '#ffffff' ? '#169bab' : b.c}" stroke-width="7"/><text x="50" y="112">${b.n}, ${b.at}</text><text class="s" x="50" y="133">${b.to}</text><text x="352" y="112" text-anchor="end">${b.on} of ${b.seats}</text>${no ? '<g><rect x="262" y="118" width="96" height="23" rx="11.500" fill="#ff6a4d"/><text class="s" x="310" y="134.500" text-anchor="middle" fill="#04263f">No guide yet</text></g>' : ''}</svg>` };
    const boats = () => root.querySelectorAll('.boat').forEach((e, i) => e.innerHTML = boat(BOATS[i], i));
    function slate(i) {
      const b = BOATS[i], g = guides[i], from = i * 5;
      $('slate').innerHTML = `<h2 id="dt">${b.n}, ${b.at}</h2><p>${b.to}. ${b.on} divers, ${b.seats - b.on ? b.seats - b.on + ' seats free' : 'boat full'}. ${i === 2 && g.length ? 'Crew is ready' : b.st}.</p><p class="${g.length ? '' : 'warn'}">${g.length ? 'Guides: ' + g.join(', ') : 'No guide yet! Leaves at ' + b.at}</p><ul>${[...Array(b.on)].map((_, k) => `<li>${NAMES[(from + k) % 16]}</li>`).join('')}</ul>${g.length ? '' : '<button type="button" class="btn" data-guide="2">Put Nok on this boat</button>'}<button type="button" class="btn sh" data-shut>Close</button>`;
      if (!$('dlg').open) $('dlg').showModal();
    }

    let bubble = 0;
    function bubbles() {
      const e = $('bub'), w = e.clientWidth, h = e.clientHeight; if (!w) return; const tot = SALES.reduce((t, s) => t + s[1], 0); let k = Math.sqrt(w * h * .72 / Math.PI / tot), out;
      for (let go = 0; go < 40; go++, k *= .97) { // pack from the biggest out; if one does not fit, shrink them all
        out = []; for (const s of SALES) { const r = Math.sqrt(s[1]) * k; let ok, best = 1e9; for (let x = r; x <= w - r; x += 6) for (let y = r + 12; y <= h - r; y += 6) { const far = out.length ? Math.hypot((x - w / 2) / w, (y - h / 2) / h) : Math.hypot((x - w * .38) / w, (y - h * .36) / h); if (far < best && out.every(o => Math.hypot(o.x - x, o.y - y) > o.r + r + 4)) { best = far; ok = { x, y, r } } } if (!ok) break; out.push(ok) }
        if (out.length === SALES.length) break;
      }
      e.innerHTML = out.map((o, i) => { const small = o.r < 38; return `<button type="button" data-s="${i}" aria-pressed="${i === bubble}" aria-label="${SALES[i][0]}, ${baht(SALES[i][1])}" style="left:${o.x - o.r}px;top:${o.y - o.r}px;width:${o.r * 2}px;height:${o.r * 2}px;--f:${Math.max(17, o.r * .42)}px;--g:${o.r * .17}px;animation-delay:-${i * 1.3}s"><span>${small ? '' : SALES[i][0].replace('Shopee and Lazada', 'Online shops')}</span><b>${small ? SALES[i][0] === 'Shopee and Lazada' ? 'Online' : SALES[i][0] : baht(SALES[i][1])}</b></button>` }).join('');
      const s = SALES[bubble]; $('say').textContent = `${s[0]}, ${baht(s[1])}. ${s[2]}. From ${s[3]}.`;
    }

    const at = (p, m) => { for (let i = 1; i < p.length; i++) if (m <= p[i][0]) { const [a, b] = [p[i - 1], p[i]], q = (m - a[0]) / (b[0] - a[0]), s = q * q * (3 - 2 * q); return a[1] + (b[1] - a[1]) * s } return 0 }; let min = 14;
    function profile() {
      const e = $('prof'), w = e.clientWidth, h = e.clientHeight; if (!w) return; const X = m => 34 + m / 46 * (w - 44), Y = d => 8 + d / 31 * (h - 40);
      let svg = e.querySelector('svg'); if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.append(svg) } svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      const line = p => { let s = ''; for (let m = 0; m <= p.at(-1)[0]; m += .5) s += (s ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(at(p, m)).toFixed(1); return s };
      svg.innerHTML = [0, 10, 20, 30].map(d => `<path d="M34 ${Y(d)}H${w - 10}" stroke="#fff" stroke-opacity=".2"/><text x="26" y="${Y(d) + 5}" text-anchor="end">${d}</text>`).join('') + [0, 15, 30, 45].map(m => `<text x="${X(m)}" y="${h - 4}" text-anchor="${m > 40 ? 'end' : 'middle'}">${m} min</text>`).join('')
        + `<path d="M${X(0)} ${Y(18)}H${w - 10}" stroke="#cfeef6" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${w - 10}" y="${Y(18) - 7}" text-anchor="end">Student limit, 18 m</text>`
        + DIVES.map(([n, c, p, d]) => { const k = p.reduce((a, b) => b[1] > a[1] ? b : a); return `<path d="${line(p)}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round"/><text x="${X(k[0])}" y="${Y(k[1]) + 21}" text-anchor="middle" style="font-weight:700">${n.split(/[’ ]/)[0]}, ${d}</text>` }).join('')
        + `<path d="M${X(min)} ${Y(0)}V${Y(31)}" stroke="#fff" stroke-width="1.5"/>` + DIVES.map(([, c, p]) => min <= p.at(-1)[0] ? `<circle cx="${X(min)}" cy="${Y(at(p, min))}" r="7" fill="${c}" stroke="#074a72" stroke-width="2.5"/>` : '').join('');
      $('psay').textContent = `Minute ${Math.round(min)}: ` + DIVES.map(d => `${d[0]} ${min > d[2].at(-1)[0] ? 'back on the boat' : at(d[2], min).toFixed(1) + ' m'}`).join(', ') + '.';
    }
    for (const ev of ['pointermove', 'pointerdown']) $('prof').addEventListener(ev, e => { const b = $('prof').getBoundingClientRect(); min = W$.clamp((e.clientX - b.left - 34) / (b.width - 44)) * 46; profile() });

    const tank = (v, i) => `<button type="button" data-t="${i}" class="${v < 180 ? 'low' : ''}" aria-label="Tank ${i + 1}, ${v} bar"><svg viewBox="0 0 60 150" aria-hidden="true"><defs><clipPath id="tk${i}"><path d="M6 46C6 30 18 26 24 24H36C42 26 54 30 54 46V138Q54 146 46 146H14Q6 146 6 138z"/></clipPath></defs><path d="M26 24V12H14M26 12H40V24" fill="none" stroke="#cfd8dc" stroke-width="7"/><circle cx="46" cy="12" r="7" fill="#0a0f14"/><g clip-path="url(#tk${i})"><rect width="60" height="150" fill="#0b2b4a"/><rect class="air" width="60" y="${146 - Math.min(1, v / 200) * 122}" height="${Math.min(1, v / 200) * 122}" fill="#ffd23f"/><rect x="12" y="24" width="7" height="122" fill="#fff" opacity=".3"/></g><path d="M6 46C6 30 18 26 24 24H36C42 26 54 30 54 46V138Q54 146 46 146H14Q6 146 6 138z" fill="none" stroke="#fff" stroke-width="3"/></svg><span>${v}</span><small>${v < 180 ? v ? 'Low' : 'Empty' : 'Ready'}</small></button>`;
    const head = () => { const n = tanks.filter(t => t >= 180).length; $('th').textContent = `${n} of ${tanks.length} tanks are ready`; $('fill').disabled = n === tanks.length; if (n === tanks.length) $('fill').textContent = 'All tanks are full' };
    $('tanks').innerHTML = tanks.map(tank).join(''); head();
    const fill = i => { if (tanks[i] >= 180) return; tanks[i] = 200; const b = root.querySelector(`[data-t="${i}"]`), a = b.querySelector('.air'); a.setAttribute('y', 24); a.setAttribute('height', 122); b.className = ''; b.querySelector('span').textContent = 200; b.querySelector('small').textContent = 'Ready'; b.setAttribute('aria-label', `Tank ${i + 1}, 200 bar`); head() };

    $('pups').innerHTML = PUPILS.map(([n, k, t]) => `<div class="pup"><div class="n"><b>${n}</b><span>${t}</span></div><div class="line" role="img" aria-label="${k} of 5 parts done">${STEPS.map((_, i) => `<i class="${i < k ? 'y' : ''}${i === 4 ? ' gold' : ''}"></i>`).join('')}</div></div>`).join('') + `<div class="steps">${STEPS.map(s => `<span>${s}</span>`).join('')}</div>`;
    const COR = ['#ff8f70', '#ff6a4d', '#f6a04a', '#ff7fa0', '#ff6a4d', '#f6a04a', '#ffd23f'];
    $('reef').innerHTML = WEEK.map((v, i) => { const hh = v / 141600 * 300; return `<div><button type="button" tabindex="-1" style="width:100%"><span class="v">${Math.round(v / 1000)}K</span><svg viewBox="0 0 60 ${hh}" height="${hh}" stroke="${COR[i]}" aria-hidden="true">${coral(i, hh)}</svg></button></div>` }).join('');
    $('days').innerHTML = WEEK.map((_, i) => { const d = new Date; d.setDate(d.getDate() - 6 + i); return `<span>${i === 6 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' })}</span>` }).join('');
    $('cash').innerHTML = [...MONEY, ['Left over', MONEY.reduce((t, m) => t + m[1], 0)]].map(m => `<li><span>${m[0]}</span><span>${baht(m[1])}</span></li>`).join('');

    /* what lives in the water: light, drifting specks, a school that flees from a finger, a turtle and a whale shark that swim with the scroll */
    const cv = $('life'), c = cv.getContext('2d'), sea = $('deep'), fish = new Path2D(FIN), R = W$.seeded(21), school = [...Array(innerWidth < 700 ? 34 : 56)].map(() => ({ x: R() * innerWidth, y: R() * innerHeight, vx: 1, vy: 0, s: .32 + R() * .3, o: [R() * 260 - 130, R() * 150 - 75] })), specks = [...Array(46)].map(() => [R(), R(), .6 + R() * 1.8, R() * 6]); let hand = null, W = 0, H = 0;
    T.on(window, 'pointermove', e => hand = [e.clientX, e.clientY, performance.now()], { passive: true });
    const turtle = (x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); const f = Math.sin(t / 420) * .5; c.fillStyle = '#7fae6b'; for (const d of [1, -1]) { c.save(); c.translate(22, d * 14); c.rotate(d * (.9 + f)); c.beginPath(); c.ellipse(20, 0, 27, 8, 0, 0, 7); c.fill(); c.restore(); c.save(); c.translate(-26, d * 13); c.rotate(d * (2.3 - f * .6)); c.beginPath(); c.ellipse(9, 0, 14, 6, 0, 0, 7); c.fill(); c.restore() } c.beginPath(); c.ellipse(50, 0, 13, 9, 0, 0, 7); c.fill(); c.fillStyle = '#48653a'; c.beginPath(); c.ellipse(0, 0, 40, 27, 0, 0, 7); c.fill(); c.strokeStyle = '#a9c98b'; c.lineWidth = 2; c.beginPath(); for (const a of [-16, 6]) { c.moveTo(a, -24); c.lineTo(a, 24) } c.moveTo(-38, 0); c.lineTo(38, 0); c.stroke(); c.restore() };
    const shark = (x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); const w = Math.sin(t / 900) * 14; c.fillStyle = '#3f7290'; c.beginPath(); c.moveTo(190, -14); c.bezierCurveTo(196, 0, 194, 14, 184, 24); c.bezierCurveTo(90, 52, -40, 40, -190, 4 + w * .6); c.lineTo(-242, 40 + w); c.lineTo(-216, 0 + w); c.lineTo(-250, -62 + w); c.lineTo(-184, -10 + w * .6); c.bezierCurveTo(-60, -46, 90, -52, 190, -14); c.fill(); c.beginPath(); c.moveTo(-30, -38); c.lineTo(-64, -74); c.lineTo(-84, -30); c.fill(); c.beginPath(); c.moveTo(74, 30); c.lineTo(20, 84); c.lineTo(28, 36); c.fill(); c.fillStyle = '#b9dbe6'; c.beginPath(); c.moveTo(184, 24); c.bezierCurveTo(90, 52, -40, 40, -150, 12); c.bezierCurveTo(-40, 26, 90, 34, 192, 8); c.fill(); c.fillStyle = '#d6edf3'; for (let i = 0; i < 46; i++) { const px = -150 + i * 6.6, r = 30 * Math.sin((px + 200) / 390 * 3.14), py = -r + (i * 37 % 40) / 40 * r * 1.15; c.beginPath(); c.arc(px, py, 2.6, 0, 7); c.fill() } c.fillStyle = '#0a1c2b'; c.beginPath(); c.arc(168, -3, 4, 0, 7); c.fill(); c.restore() };
    let depth = 0, last = ''; const marks = [...root.querySelectorAll('.m')], DEEP = [0, 5, 12, 18, 22, 30];
    // The gauge reads what the nearest yellow signs say.
    const gauge = () => { const b = sea.getBoundingClientRect(), H = innerHeight; const mid = H * .5, ys = [b.top, ...marks.map(m => m.getBoundingClientRect().top)], i = ys.findIndex(y => y > mid); depth = i < 0 ? 30 : i ? DEEP[i - 1] + (DEEP[i] - DEEP[i - 1]) * (mid - ys[i - 1]) / (ys[i] - ys[i - 1]) : 0; const t = depth ? depth.toFixed(1) : '0.0'; if (t !== last) { last = t; $('dep').textContent = t + ' m'; $('dep').parentNode.classList.toggle('off', !depth || depth === 30); $('tmp').textContent = (29 - depth * .09).toFixed(0) + '°C' } return b };
    T.frame(t => {
      if (document.hidden) return; const b = gauge(), d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d) }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); if (b.top > H || calm) return;
      c.save(); c.beginPath(); c.rect(0, Math.max(0, b.top), W, H); c.clip();
      const sun = 1 - depth / 15; if (sun > 0) for (let i = 0; i < 6; i++) { const x = W * (.05 + i * .19) + Math.sin(t / 2600 + i * 2) * 30, top = Math.min(0, b.top) - 40; const g = c.createLinearGradient(0, b.top, 0, b.top + H * 1.25); g.addColorStop(0, `rgb(210 250 255/${.17 * sun})`); g.addColorStop(1, 'rgb(210 250 255/0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, top); c.lineTo(x + 46, top); c.lineTo(x - 120, H * 1.3); c.lineTo(x - 260, H * 1.3); c.fill() }
      c.fillStyle = '#d9f6ff'; for (const s of specks) { const y = ((s[1] * H - scrollY * .35 - t * .008 * s[2]) % H + H) % H; c.globalAlpha = .22 + .2 * Math.sin(t / 900 + s[3]); c.beginPath(); c.arc(s[0] * W + Math.sin(t / 2000 + s[3]) * 12, y, s[2], 0, 7); c.fill() } c.globalAlpha = 1;
      const P = (a, z) => (depth - a) / (z - a);
      if (depth > 7 && depth < 14.5) { const q = P(7, 14.5); turtle(-80 + q * (W + 160), H * (.72 - q * .45), Math.min(1.25, W / 620 + .35), t) }
      if (depth > 15 && depth < 25) { const q = P(15, 25); shark(W + 260 - q * (W + 560), H * (.2 + q * .34), -1 * Math.min(1, W / 900 + .25), t) }
      const see = W$.clamp((depth - 1) / 2) * W$.clamp((21 - depth) / 3); if (see > 0) {
        const lx = W * (.5 + .42 * Math.sin(t / 5200)), ly = H * (.5 + .3 * Math.sin(t / 3700 + 1)), scare = hand && t - hand[2] < 1200; c.fillStyle = '#ffd23f'; c.globalAlpha = see * .62;
        for (const f of school) { let ax = (lx + f.o[0] - f.x) * .0009, ay = (ly + f.o[1] - f.y) * .0009; if (scare) { const dx = f.x - hand[0], dy = f.y - hand[1], q = Math.hypot(dx, dy); if (q < 130) { ax += dx / q * .9; ay += dy / q * .9 } } f.vx = (f.vx + ax) * .965; f.vy = (f.vy + ay) * .965; f.x += f.vx; f.y += f.vy; const a = Math.atan2(f.vy, f.vx), k = Math.cos(a) < 0 ? -1 : 1; c.save(); c.translate(f.x, f.y); c.rotate(a); c.scale(f.s, f.s * k * (1 + .12 * Math.sin(t / 90 + f.o[0]))); c.fill(fish); c.restore() } c.globalAlpha = 1;
      }
      c.restore();
    });

    root.addEventListener('click', e => {
      if (e.target === $('dlg')) return $('dlg').close(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.b) slate(+d.b); else if (d.guide) { guides[2] = ['Nok']; boats(); slate(2) } else if ('shut' in d) $('dlg').close();
      else if (d.s) { bubble = +d.s; bubbles(); root.querySelector(`[data-s="${d.s}"]`).focus({ preventScroll: true }) }
      else if (d.t) fill(+d.t); else if (b.id === 'fill') tanks.forEach((v, i) => T.later(i * 90, () => fill(i)));
    });
    boats(); T.size($('bub'), bubbles); T.size($('prof'), profile); gauge();
    return () => T.stop();
  },

  // A wave closes over the screen, bubbles rush by, then you come up through the surface beside the boats.
  burst(c, { w, h }) {
    const R = W$.seeded(77), big = Math.max(w, h), S = Object.assign(document.createElement('canvas'), { width: 160, height: 160 }), s = S.getContext('2d');
    let g = s.createRadialGradient(80, 80, 30, 80, 80, 78); g.addColorStop(0, 'rgb(255 255 255/.04)'); g.addColorStop(.75, 'rgb(190 245 255/.3)'); g.addColorStop(.95, 'rgb(255 255 255/.95)'); g.addColorStop(1, 'rgb(255 255 255/0)'); s.fillStyle = g; s.beginPath(); s.arc(80, 80, 79, 0, 7); s.fill();
    s.fillStyle = 'rgb(255 255 255/.9)'; s.beginPath(); s.ellipse(52, 46, 15, 9, -.7, 0, 7); s.fill(); s.beginPath(); s.arc(112, 116, 5, 0, 7); s.fill();
    const B = [...Array(120)].map((_, i) => ({ x: (R() - .5) * 1.5, y: (R() - .3) * 1.3, b: .3 + i / 120 * 1.6, l: .7 + R() * .5, s: .05 + R() * .15, p: R() * 6 })), drops = [...Array(70)].map(() => ({ x: R() * w, v: 500 + R() * 900, u: (R() - .5) * 320, r: 2 + R() * 7 })), lens = [...Array(26)].map(() => [R() * w, R() * h, 5 + R() * 15, 40 + R() * 260]);
    const water = (y, amp, t, col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, y + Math.sin(x / w * 7 + t * 6 + k) * amp + Math.sin(x / w * 17 - t * 9 + k) * amp * .35); c.lineTo(w, h); c.fill() };
    return { cover: 1.3, end: 3.1, draw(t) {
      const up = h * 1.16 - W$.ease(t / 1.15) ** 1.3 * h * 1.42, q = W$.clamp((t - 1.95) / 1.05), down = -h * .22 + q * q * (3 - 2 * q) * h * 1.5, y = t < 1.95 ? up : down, amp = t < 1.95 ? 34 * (1 - W$.clamp(t - .7)) + 8 : 16 + 30 * (1 - q);
      if (t < 1.95) { water(y - 46, amp * 1.3, t, '#8fe0e4', 1); water(y - 22, amp, t * 1.1, '#36b3bd', 2.5) } else { water(y - 26, amp * 1.2, t, 'rgb(143 224 228/.75)', 1) }
      const d = c.createLinearGradient(0, y, 0, y + h * 1.1); d.addColorStop(0, '#1fa9b8'); d.addColorStop(.5, '#087a92'); d.addColorStop(1, '#06537c'); water(y, amp, t, d, 0);
      c.save(); c.beginPath(); c.rect(0, y + amp * .4, w, h * 3); c.clip();
      for (const b of B) { const k = (t - b.b) / b.l; if (k <= 0 || k >= 1) continue; const z = 1 - k * .9, x = w / 2 + b.x * big * .5 / z + Math.sin(t * 7 + b.p) * 8, yy = h * .55 + (b.y - k * 1.1) * big * .55 / z, r = b.s * big * .42 / z; c.globalAlpha = Math.min(1, k * 5) * Math.min(1, (1 - k) * 5); c.drawImage(S, x - r, yy - r, r * 2, r * 2) }
      c.restore(); c.globalAlpha = 1;
      const spray = t < .9 ? t - .12 : t - 2.1; if (spray > 0) { c.fillStyle = '#e6fbff'; for (const p of drops) { const yy = (t < .9 ? h * .75 : h * .35) - p.v * spray + 1500 * spray * spray; c.globalAlpha = W$.clamp(1.3 - spray * 1.5); c.beginPath(); c.ellipse(p.x + p.u * spray, yy, p.r, p.r * 1.5, 0, 0, 7); c.fill() } }
      if (t > 2.15) for (const l of lens) { const k = t - 2.15, a = W$.clamp((.85 - k) * 2.2); if (l[1] > down) continue; c.globalAlpha = a; c.drawImage(S, l[0] - l[2], l[1] + l[3] * k * k - l[2], l[2] * 2, l[2] * 2.3) }
    } };
  }
};
}
