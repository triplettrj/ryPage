// Buttercup Row, a made-up cupcake shop. Every picture is a 3D scene modelled and rendered in Blender (scenes/ has the source).
// The stage shows one flavour you can turn with a finger; the case under it holds one cupcake for each one left.
{
const FL = [
  { k: 'raspberry', n: 'Raspberry ripple', p: 4.5, left: 9, sold: 27, c: '#f8a9c0', d: '#a80d33', out: '1:40 pm' },
  { k: 'vanilla', n: 'Vanilla confetti', p: 4, left: 11, sold: 25, c: '#ffd37a', d: '#8f3d00', out: '3:20 pm' },
  { k: 'chocolate', n: 'Cookie midnight', p: 4.75, left: 4, sold: 32, c: '#e9b48c', d: '#4f1f0c', out: '11:50 am' },
  { k: 'pistachio', n: 'Pistachio dream', p: 5, left: 12, sold: 12, c: '#9ed7cb', d: '#0c5547', out: '' },
  { k: 'blueberry', n: 'Blueberry cloud', p: 4.5, left: 7, sold: 17, c: '#f5b8d8', d: '#56278a', out: '2:30 pm' }
];
const WEEK = { raspberry: [31, 34, 40, 38, 52, 61], vanilla: [28, 30, 29, 36, 44, 58], chocolate: [35, 37, 41, 44, 55, 63], pistachio: [18, 15, 20, 19, 24, 31], blueberry: [22, 25, 21, 28, 33, 40] };
const HOURS = [['7', 62], ['8', 141], ['9', 118], ['10', 87], ['11', 74], ['12', 0], ['1', 0], ['2', 0], ['3', 0], ['4', 0]];
const USUAL = [55, 120, 104, 92, 101, 138, 112, 96, 124, 80];
const BOXES = [
  { k: 'nadia', who: 'Nadia, birthday', at: '11:30 am', sum: 52, paid: true, what: '4 raspberry, 4 vanilla, 4 blueberry' },
  { k: 'oak', who: 'Oakline Studio', at: '12:15 pm', sum: 52.5, paid: false, what: '6 chocolate, 6 vanilla' },
  { k: 'theo', who: 'Theo and Sam', at: '2:00 pm', sum: 28, paid: true, what: '2 pistachio, 2 raspberry, 2 blueberry' },
  { k: 'ines', who: 'Ines, baby shower', at: '4:30 pm', sum: 51, paid: true, what: '6 blueberry, 6 vanilla' }
];
const JARS = [['butter', 'Butter', 'Half a day left', 1], ['flour', 'Flour', '6 days left'], ['sugar', 'Sugar', '4 days left'], ['cocoa', 'Cocoa', '3 days left'], ['raspberries', 'Raspberries', 'Gone by 2 pm', 1], ['sprinkles', 'Sprinkles', '3 weeks left']];
// Where one $4.50 raspberry ripple goes. x and y are the spot on the picture that the line points to.
const PARTS = [
  ['You keep', 1.35, '#c4123f', 'r', .60, .12, 'What stays with the shop after everything else is paid. From Accounting.'],
  ['Staff pay', 1.26, '#f27a9d', 'l', .30, .36, 'Baking, piping and the counter, at today’s hours. From Payroll.'],
  ['Rent, power', .59, '#7d0f2b', 'r', .58, .69, 'The shop, and two ovens that run from five in the morning. From Accounting.'],
  ['Ingredients', 1.08, '#e9bf70', 'l', .24, .86, 'Butter is the biggest part of it, then raspberries. From Stock.'],
  ['Packaging', .22, '#fff4f6', 'r', .90, .95, 'The paper case, a share of the box, and the ribbon. From Stock.']
];
const $$ = n => '$' + n.toFixed(2).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ','), I = 'worlds/img/';

WORLDS.cupcakes = {
  title: 'Buttercup Row', door: 'Cupcake shop', bg: '#fff6f1', bar: FL[0].c,
  fonts: 'https://fonts.googleapis.com/css2?family=Caprasimo&family=Figtree:wght@500;600;700&display=swap',
  imgs: FL.map(f => f.k + '.webp'), film: { tall: 'cupcakes-tall.mp4', wide: 'cupcakes-wide.mp4', bg: '#f3c3ce' },
  css: `
:host{--ink:#3d0f1d;--red:#c4123f;background:#fff6f1;color:var(--ink);font:500 16px/1.45 Figtree,"Helvetica Neue",sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}
h1,h2,.fat{font-family:Caprasimo,"Cooper Black",Georgia,serif;font-weight:400;line-height:1.02;letter-spacing:-.015em}
h2{font-size:clamp(34px,4.600vw,58px)}:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.in{max-width:1240px;margin:auto;padding:0 clamp(18px,4vw,44px)}
.from{font-weight:600;font-size:15px}
.btn{min-height:46px;padding:0 20px;border-radius:23px;background:var(--ink);color:#fff;font-weight:700;text-align:center;transition:transform .12s}.btn:active{transform:scale(.96)}

.stage{position:relative;background:var(--c);transition:background .6s;overflow:hidden;display:flex;flex-direction:column;min-height:min(100svh,940px)}
/* the counter starts behind the foot of the cupcake, so its edge never runs through the numbers */
.show>*{position:relative;z-index:1}.show::before{content:"";grid-area:c;align-self:end;height:calc(var(--lip) + 100vh);margin:0 -100vw -100vh;background:linear-gradient(rgb(255 255 255/.5),rgb(255 255 255/.22) 280px);--lip:44px}
.stage>*{position:relative;z-index:1}
.ways{display:flex;flex-wrap:wrap;gap:6px 20px;padding-top:12px}.ways button{min-height:44px;font-weight:600;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}
.top{display:flex;justify-content:space-between;align-items:start;gap:16px;padding-top:10px}
h1{font-size:clamp(25px,2.800vw,36px)}.till{text-align:right;line-height:1.15}.till b{display:block;font:400 clamp(25px,2.800vw,36px)/1.02 Caprasimo,serif;font-variant-numeric:tabular-nums}.till span{font-weight:600;font-size:15px}
.up{animation:up .5s}@keyframes up{35%{transform:translateY(-5px)}}
.show{flex:1;display:grid;grid-template:"n" auto "c" minmax(300px,1fr) "f" auto/minmax(0,1fr);width:100%}
.name{grid-area:n;font:400 clamp(54px,17.400vw,104px)/.86 Caprasimo,serif;letter-spacing:-.03em;text-align:center;padding-top:22px;color:var(--d);transition:color .6s}.name span{display:block}
.big{grid-area:c;position:relative;margin-top:-34px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;min-height:300px}.big:active{cursor:grabbing}
.big i{position:absolute;left:50%;bottom:0;height:100%;aspect-ratio:500/620;max-height:620px;transform:translateX(-50%)}
.big i::before{content:"";position:absolute;left:12%;right:2%;bottom:3.500%;height:11%;border-radius:50%;background:radial-gradient(closest-side,rgb(61 15 29/.55),rgb(61 15 29/.16) 62%,#0000);transform:translateX(-5%)}
.big u{position:absolute;inset:0;background:center/100% 100% no-repeat}.big u.spin{background-size:600% 600%}
.facts{grid-area:f;display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:4px 14px;padding:12px 0 6px}.facts dt{font-weight:600;font-size:15px;line-height:1.200}.facts dd{font:400 clamp(30px,8vw,46px)/1.05 Caprasimo,serif;font-variant-numeric:tabular-nums}
.facts p{grid-column:1/-1;font-weight:600;min-height:46px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.week{display:none}
.pick{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;padding-bottom:18px}.pick button{height:82px;border-radius:14px;display:flex;justify-content:center;align-items:end;padding-bottom:6px;transition:background .2s}.pick img{height:66px;width:auto;transition:transform .25s}.pick button:hover img{transform:translateY(-4px)}.pick button[aria-pressed=true]{background:#fff}
@media(min-width:900px){
 .show::before{--lip:76px}.show{grid-template:"n c w" 1fr "f c w" auto/minmax(0,1fr) minmax(340px,42%) minmax(0,.8fr);gap:0 20px;align-items:end;min-height:540px}.name{text-align:left;font-size:clamp(64px,7.700vw,112px);align-self:center;padding:0;margin-right:-120px}
 .big{align-self:stretch;margin:0;z-index:2}.facts{justify-content:start;column-gap:34px;padding-bottom:30px}.facts p{justify-content:start;gap:20px}
 .week{display:block;grid-area:w;padding-bottom:30px;justify-self:end;width:min(100%,290px)}.wk{display:grid;grid-template-columns:repeat(7,1fr);gap:7px;height:170px;align-items:end;text-align:center;font-weight:600;font-size:14px;margin-top:10px}.wk div{display:flex;flex-direction:column;justify-content:end;height:100%}.wk i{background:#fff;border-radius:6px 6px 0 0;margin:3px 0}.wk div:last-child i{background:var(--ink)}
 .pick{width:min(100%,620px);margin:auto}.pick button{height:104px}.pick img{height:86px}}

.sec{padding:clamp(64px,8vw,112px) 0}.head{display:flex;flex-wrap:wrap;gap:8px 30px;justify-content:space-between;align-items:end;margin-bottom:clamp(24px,3vw,40px)}
.case{border-radius:18px;padding:10px 12px 0;background:linear-gradient(#fffdf8,#ffeede);box-shadow:0 0 0 1px #f0d6c8,0 40px 60px -34px rgb(90 30 20/.45);position:relative}
.case::before{content:"";display:block;height:5px;border-radius:3px;background:#fff;box-shadow:0 0 22px 7px #fff0cf,0 12px 60px 20px rgb(255 222 160/.55);margin:0 6%}
.shelf{display:block;width:100%;position:relative;--w:calc(100%/6.5)}
.cakes{display:block;position:relative;z-index:0;height:clamp(104px,29vw,190px)}
.cakes i{position:absolute;width:20.500%;bottom:-3px;left:calc(var(--x)*1%);transform-origin:50% 100%}.cakes i img{width:100%;height:auto;transition:transform .25s}
.cakes i.b{z-index:-1;bottom:15%;filter:brightness(.94);scale:.88}
.cakes i::before{content:"";position:absolute;left:12%;right:12%;bottom:2%;height:9%;border-radius:50%;background:radial-gradient(closest-side,rgb(90 30 20/.5),#0000)}
.shelf:hover img{transform:translateY(-4px)}
.cakes .new{animation:drop .5s cubic-bezier(.3,1.500,.5,1) both;animation-delay:calc(var(--i)*60ms)}@keyframes drop{from{transform:translateY(-70px);opacity:0}}.cakes .go{animation:go .7s forwards}@keyframes go{to{transform:translateY(-60px);opacity:0}}
.edge{display:flex;justify-content:space-between;gap:12px;align-items:center;position:relative;margin:0 -12px;padding:9px 16px;min-height:44px;background:linear-gradient(#fff,#f9e7df);box-shadow:0 10px 16px -8px rgb(90 30 20/.35);font-weight:700}.edge span{font-weight:600;font-size:15px;text-align:right;line-height:1.200}.edge .low{background:var(--red);color:#fff;border-radius:14px;padding:4px 11px}
.shelf:last-child .edge{border-radius:0 0 18px 18px}
@media(min-width:900px){.case{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0 24px;padding:14px 24px 0}.case::before{grid-column:1/-1}.shelf{grid-column:span 2}.shelf:nth-child(n+4){grid-column:span 3}.cakes{height:clamp(130px,11.500vw,150px);margin-top:16px}.shelf:nth-child(n+4) .cakes{height:clamp(170px,16.500vw,208px)}.edge{margin:0 -12px}.shelf:nth-child(n+4) .edge{margin-bottom:0}}

.oven{background:#160a05;color:#ffe9cf;padding:clamp(56px,7vw,96px) 0 0;position:relative}
.oven .pic{width:100%;height:clamp(330px,52vw,700px);object-fit:cover;object-position:50% 62%;margin-top:-50px;-webkit-mask:linear-gradient(#0000,#000 30%);mask:linear-gradient(#0000,#000 30%)}
.trays{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px clamp(14px,4vw,60px);position:relative;z-index:1}
.trays b{display:block;font-weight:600;line-height:1.250;min-height:2.500em;display:flex;align-items:end;margin-bottom:6px}.trays .t{font:400 clamp(34px,10vw,92px)/1 Caprasimo,serif;color:#ffb04d;text-shadow:0 0 34px rgb(255 130 20/.6);font-variant-numeric:tabular-nums;display:block;min-height:46px}.trays .t.ok{color:#ffe9cf;text-shadow:none}.oven .btn{background:#ffb04d;color:#2b0f02;padding:0 14px;width:100%;max-width:190px}

.sales{background:#ffd37a}.say{font:400 clamp(21px,2.400vw,30px)/1.2 Caprasimo,serif;max-width:25ch;min-height:2.4em}
.bars{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:clamp(3px,1.400vw,20px);height:clamp(300px,34vw,430px);align-items:end}
.bars button{display:flex;flex-direction:column;justify-content:end;align-items:center;height:100%;font-weight:700;font-size:15px}.bars .v{font-size:15px;line-height:1.1;margin-bottom:2px}
.cup{width:100%;max-width:86px;display:flex;flex-direction:column;filter:drop-shadow(0 8px 7px rgb(110 50 0/.22));transition:transform .2s}.bars button:hover .cup{transform:scale(1.05)}.cup img{width:112%;max-width:none;height:auto;flex:none;margin:0 -6% -24%}
.cup u{flex:1;min-height:12%;position:relative;z-index:1;margin:0 9%;background:center/100% 100% no-repeat;border-radius:50% 50% 8px 8px/5px 5px 4px 4px}.x{padding-top:8px}

.boxes{background:#f9b9ca}.boxes ul{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 calc(clamp(18px,4vw,44px)*-1);padding:4px clamp(18px,4vw,44px) 10px;scrollbar-width:none}.boxes li{display:flex;flex-direction:column;flex:0 0 min(78%,330px);scroll-snap-align:center}
.ph{position:relative;border-radius:10px;overflow:hidden;aspect-ratio:640/660;background:#f6cfcf;margin-bottom:14px;box-shadow:0 26px 34px -24px rgb(110 10 50/.6)}.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ph .lid{opacity:0;transform:scale(1.06);transition:opacity .35s,transform .45s}.done .lid{opacity:1;transform:none}
.boxes h3{font:400 24px/1.1 Caprasimo,serif}.row{display:flex;justify-content:space-between;gap:12px;align-items:baseline}.row span{font-weight:700;white-space:nowrap}.boxes p{font-weight:500;min-height:3em;margin:4px 0 12px}.boxes .btn{width:100%;margin-top:auto}
@media(min-width:1000px){.boxes ul{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;overflow:visible}}

.pantry{background:#f3dfe5;padding-bottom:clamp(50px,6vw,80px)}.jars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 0;max-width:1240px;margin:auto}@media(min-width:760px){.jars{grid-template-columns:repeat(6,minmax(0,1fr))}}
.jar{text-align:center;display:block}.jar .p{display:block;position:relative;aspect-ratio:360/470;-webkit-mask:linear-gradient(#0000,#000 9% 88%,#0000);mask:linear-gradient(#0000,#000 9% 88%,#0000)}.jar img{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:multiply}.jar .full{opacity:0;transition:opacity .6s;mix-blend-mode:normal}.jar.on .full{opacity:1}
.jar b{display:block;font:400 clamp(19px,1.800vw,23px)/1.1 Caprasimo,serif}.jar span.d{font-weight:600;font-size:15px}.jar.low .d{color:#fff;background:var(--red);border-radius:12px;padding:3px 9px;display:inline-block;margin-top:3px;line-height:1.2}

.cost{background:#9ed7cb;padding-bottom:clamp(50px,6vw,90px)}.cost .head{justify-content:start}
.cut{position:relative;max-width:900px;margin:auto}.cut>img{width:46%;height:auto;margin:auto;filter:drop-shadow(0 22px 18px rgb(10 60 50/.3))}.cut svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.cut button{position:absolute;width:25%;transform:translateY(-50%);font-weight:600;line-height:1.15;min-height:48px;font-size:clamp(15px,1.500vw,18px)}.cut button b{display:block;font:400 clamp(25px,4vw,46px)/1 Caprasimo,serif}.cut .l{left:0;text-align:right}.cut .r{right:0}.cut button[aria-pressed=true]{color:#8b0a2b}
.share{display:flex;height:clamp(54px,6vw,78px);border-radius:12px;overflow:hidden;gap:2px;margin-top:38px}.share i{flex:var(--v);min-width:32px;background:var(--k);display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;color:var(--t);transition:flex .3s}.share .on{box-shadow:inset 0 -9px 0 var(--ink)}
.why{font:400 clamp(21px,2.400vw,30px)/1.25 Caprasimo,serif;margin-top:20px;max-width:38ch;min-height:3.7em}

.end{background:#a80d33;color:#fff;padding:clamp(54px,7vw,90px) 18px;text-align:center}.end p{max-width:54ch;margin:0 auto 20px;font-weight:600}.end a{display:inline-flex;align-items:center;text-decoration:none;background:#fff;color:var(--ink)}`,
  html: () => `<div class="stage" id="stage"><div class="in" style="width:100%">${W$.ways('cupcakes')}<header class="top"><h1>Buttercup Row</h1><p class="till"><b id="sales"></b><span id="count"></span></p></header></div>
   <div class="in show"><p class="name" id="name" role="status"></p><div class="big" id="big"><i><u id="cake"></u></i></div><div class="facts" id="facts"></div><div class="week" id="week"></div></div><div class="in" style="width:100%"><div class="pick" id="pick"></div></div></div>
  <section class="sec"><div class="in"><div class="head"><h2>What’s left in the case</h2><p class="from">From POS. One cupcake is one you can sell.</p></div><div class="case" id="case"></div></div></section>
  <section class="oven"><div class="in"><div class="head"><h2>In the oven</h2><p class="from">From Kitchen timers</p></div><div class="trays" id="oven"></div></div><img class="pic" src="${I}oven.webp" alt="Cupcakes baking on a tray in a warm, dark oven" width="1400" height="900" loading="lazy"></section>
  <section class="sec sales"><div class="in"><div class="head"><div><h2>Sales by the hour</h2><p class="from" style="margin-top:8px">From POS. White cupcakes are still to come.</p></div><p class="say" id="say" role="status"></p></div><div class="bars" id="bars"></div></div></section>
  <section class="sec boxes"><div class="in"><div class="head"><h2>Boxes to hand over</h2><p class="from">From Online orders</p></div><ul id="boxes"></ul></div></section>
  <section class="sec pantry"><div class="in"><div class="head"><h2>The pantry</h2><p class="from">From Stock. Tap a jar to order more.</p></div></div><div class="jars" id="jars"></div></section>
  <section class="sec cost"><div class="in"><div class="head"><h2>Where $4.50 goes</h2><p class="from">One raspberry ripple, cut in half. Tap a part.</p></div><div class="cut" id="cut"></div><div class="share" id="share"></div><p class="why" id="why" role="status"></p></div></section>
  <footer class="end">${W$.foot().replace('<a ', '<a class="btn" ')}</footer>`,

  start(root) {
    const $ = i => root.getElementById(i), T = W$.clock(), img = (k, a = '') => `<img src="${I}${k}.webp" alt="" ${a}>`, cakeImg = k => img(k, 'width="500" height="620"');
    const S = FL.map(f => ({ ...f })), oven = [{ k: 'chocolate', s: 24 }, { k: 'raspberry', s: 412 }, { k: 'blueberry', s: 866 }];
    const done = new Set, ordered = new Set, sheets = {}; let pick = S[0], chosen = -1, part = 0, turn = 0;
    const sold = () => S.reduce((t, f) => t + f.sold, 0), sum = () => S.reduce((t, f) => t + f.sold * f.p, 0);
    const put = (e, v) => { if (e.textContent === v) return; const first = !e.textContent; e.textContent = v; if (!first) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up') } };
    const till = () => { put($('sales'), $$(Math.round(sum()))); $('count').textContent = `${sold()} sold today` };

    // the cupcake on the stage: a still, and a full turn in 36 pictures once those have arrived
    const face = () => { const u = $('cake'), s = sheets[pick.k]; f = ((Math.round(turn) % 36) + 36) % 36, on = s?.ok && f; u.className = on ? 'spin' : ''; if (on) { u.style.backgroundImage = `url(${s.src})`; u.style.backgroundPosition = `${f % 6 * 20}% ${(f / 6 | 0) * 20}%` } else { u.style.backgroundPosition = ''; u.style.backgroundImage = `url(${I}${pick.k}.webp)` } };
    const load = k => { if (sheets[k]) return; const s = sheets[k] = new Image; s.src = `${I}spin_${k}.webp`; s.decode().then(() => { s.ok = true; if (pick.k === k) face() }).catch(() => {}) };
    let roll = 0;
    const glide = (from, ms) => { const id = ++roll, t0 = performance.now(); const step = now => { if (id !== roll || !root.host.isConnected) return; const q = Math.min(1, (now - t0) / ms); turn = from * (1 - q) ** 3; face(); if (q < 1) requestAnimationFrame(step) }; requestAnimationFrame(step) };
    function facts() {
      const f = pick;
      $('facts').innerHTML = `<div><dt>Left</dt><dd>${f.left}</dd></div><div><dt>Sold</dt><dd>${f.sold}</dd></div><div><dt>Taken</dt><dd>${$$(f.sold * f.p)}</dd></div><p><span>${f.left ? f.out ? `Sells out around ${f.out}` : 'Enough for today' : 'Sold out'}</span>${f.left < 12 ? '<button type="button" class="btn" data-bake>Fill the shelf</button>' : ''}</p>`;
      const wk = [...WEEK[f.k], f.sold], top = Math.max(...wk), d = new Date;
      $('week').innerHTML = `<p class="from">Sold each day this week</p><div class="wk">${wk.map((n, i) => { const x = new Date(d); x.setDate(d.getDate() - 6 + i); return `<div>${n}<i style="height:${n / top * 110}px"></i>${i === 6 ? 'Now' : x.toLocaleDateString('en-US', { weekday: 'short' })}</div>` }).join('')}</div>`;
    }
    function choose(f, way = 1) {
      pick = f; $('stage').style.setProperty('--c', f.c); $('stage').style.setProperty('--d', f.d); document.querySelector('meta[name=theme-color]').content = f.c;
      $('name').innerHTML = f.n.split(' ').map(w => `<span>${w}</span>`).join(''); facts(); load(f.k);
      $('pick').innerHTML = S.map((x, i) => `<button type="button" data-c="${i}" aria-pressed="${x === f}" aria-label="${x.n}">${cakeImg(x.k)}</button>`).join('');
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) { turn = 0; return face() }
      $('big').animate([{ transform: `translateX(${way * 60}%) rotate(${way * 9}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.9,.3,1)' }); glide(way * 22, 1300);
    }
    let grab = null; const big = $('big');
    big.addEventListener('pointerdown', e => { roll++; grab = { x: e.clientX, t: turn }; try { big.setPointerCapture(e.pointerId) } catch {} });
    big.addEventListener('pointermove', e => { if (grab) { turn = grab.t + (e.clientX - grab.x) / 9; face() } });
    for (const e of ['pointerup', 'pointercancel']) big.addEventListener(e, () => { grab = null });

    // the case: six in front and six behind them, and the ones behind go first
    const note = f => f.left <= 4 ? `<span class="low">${f.left ? `Only ${f.left} left` : 'Sold out'}</span>` : `<span>${f.left} left</span>`;
    const cells = (f, fresh = 99) => [...Array(f.left)].map((_, i) => `<i class="${i < 6 ? '' : 'b'}${i >= fresh ? ' new' : ''}" style="--x:${(i % 6) * 15.4 + (i < 6 ? -.8 : 4.400)};--i:${i - fresh}">${cakeImg(f.k)}</i>`).join('');
    const edge = f => `<span class="edge">${f.n}${note(f)}</span>`;
    $('case').innerHTML = S.map((f, i) => `<button type="button" class="shelf" data-f="${i}"><span class="cakes">${cells(f)}</span>${edge(f)}</button>`).join('');
    const shelf = f => root.querySelectorAll('.shelf')[S.indexOf(f)];
    const redraw = (f, fresh) => { const s = shelf(f); s.firstChild.innerHTML = cells(f, fresh); s.lastChild.outerHTML = edge(f) };
    const fillUp = f => { const was = f.left; f.left = 12; f.out = ''; redraw(f, was); if (f === pick) facts() };

    // The till rings now and then: one cupcake leaves its shelf and every number follows.
    T.every(5200, () => {
      const open = S.filter(f => f.left > 1); if (!open.length || document.hidden) return;
      const f = open[Math.random() * open.length | 0], cell = shelf(f).firstChild.children[f.left - 1];
      cell.classList.add('go'); f.left--; f.sold++;
      T.later(700, () => { redraw(f); till(); bars(); if (f === pick) facts() });
    });

    const mmss = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
    const racks = () => $('oven').innerHTML = oven.map((o, i) => `<div><b>${S.find(f => f.k === o.k).n}</b>${o.out ? '<span class="t ok">Out</span>' : o.s ? `<span class="t" data-o="${i}">${mmss(o.s)}</span>` : `<button type="button" class="btn" data-out="${i}">Take out</button>`}</div>`).join('');
    T.every(1000, () => oven.forEach((o, i) => { if (!o.s) return; o.s--; if (!o.s) racks(); else { const e = root.querySelector(`[data-o="${i}"]`); if (e) e.textContent = mmss(o.s) } }));

    const base = HOURS.slice(0, 4).reduce((t, h) => t + h[1], 0), now = () => Math.max(0, Math.round(sum() - base));
    function bars() {
      const v = HOURS.map((h, i) => i < 4 ? h[1] : i === 4 ? now() : USUAL[i]), top = Math.max(...v);
      $('bars').innerHTML = v.map((n, i) => { const w = i > 4 ? 'soon' : 'now'; return `<button type="button" data-h="${i}" aria-label="${HOURS[i][0]} o’clock, ${i < 5 ? 'sold' : 'usually'} $${n}"><span class="v">${i === 1 || i === 4 || i === chosen ? '$' + n : ''}</span><span class="cup" style="height:${n / top * 82}%">${img('bar_top_' + w, 'width="200" height="168"')}<u style="background-image:url(${I}bar_paper_${w}.webp)"></u></span><span class="x">${HOURS[i][0]}</span></button>` }).join('');
      const i = chosen < 0 ? 4 : chosen, d = v[i] - USUAL[i];
      $('say').textContent = i > 4 ? `${HOURS[i][0]} o’clock usually sells $${USUAL[i]}.` : `${i === 4 ? 'This hour so far' : HOURS[i][0] + ' o’clock'}: $${v[i]}, ${d >= 0 ? `$${d} more` : `$${-d} less`} than usual.`;
    }
    $('boxes').innerHTML = BOXES.map((b, i) => `<li data-l="${i}"><div class="ph">${img('box_' + b.k, 'loading="lazy"')}${img('box_shut', 'class="lid" loading="lazy"')}</div><div class="row"><h3>${b.who}</h3><span>${b.at}</span></div><p>${b.what}. ${$$(b.sum)}, ${b.paid ? 'paid' : 'pays on pickup'}.</p><button type="button" class="btn" data-b="${i}">${b.paid ? 'Hand it over' : 'Take payment'}</button></li>`).join('');
    $('jars').innerHTML = JARS.map(([k, n, d, low], i) => `<button type="button" class="jar${low ? ' low' : ''}" data-j="${i}"><span class="p">${img(`jar_${k}_now`, 'loading="lazy"')}${img(`jar_${k}_full`, 'class="full" loading="lazy"')}</span><b>${n}</b><span class="d">${d}</span></button>`).join('');
    const W = .46, X = x => 50 + (x - .5) * W * 100;
    function cost() {
      $('cut').innerHTML = img('cut', 'width="495" height="644"') + `<svg aria-hidden="true">${PARTS.map(([, , , s, x, y], i) => `<line x1="${s === 'l' ? 26 : 74}%" x2="${X(x)}%" y1="${y * 100}%" y2="${y * 100}%" stroke="${i === part ? '#8b0a2b' : '#3d0f1d'}" stroke-width="${i === part ? 3 : 1.5}"/><circle cx="${X(x)}%" cy="${y * 100}%" r="5" fill="${i === part ? '#8b0a2b' : '#3d0f1d'}" stroke="#fff" stroke-width="2"/>`).join('')}</svg>` + PARTS.map(([n, v, , s, , y], i) => `<button type="button" class="${s}" style="top:${y * 100}%" data-p="${i}" aria-pressed="${i === part}"><b>$${v.toFixed(2)}</b>${n}</button>`).join('');
      $('share').innerHTML = PARTS.map(([n, v, c], i) => `<i class="${i === part ? 'on' : ''}" title="${n}" style="--v:${v};--k:${c};--t:${i === 0 || i === 2 ? '#fff' : '#3d0f1d'}">${Math.round(v / 4.5 * 100)}%</i>`).join('');
      $('why').textContent = `${PARTS[part][0]}: $${PARTS[part][1].toFixed(2)}. ${PARTS[part][6]}`;
    }
    const again = s => root.querySelector(s).focus({ preventScroll: true });
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.f) { choose(S[d.f]); $('stage').scrollIntoView({ behavior: 'smooth' }) }
      else if (d.c) { const i = +d.c; choose(S[i], i < S.indexOf(pick) ? -1 : 1); again(`[data-c="${i}"]`) }
      else if ('bake' in d) fillUp(pick);
      else if (d.out) { const o = oven[d.out]; o.out = true; racks(); const f = S.find(f => f.k === o.k); fillUp(f); shelf(f).scrollIntoView({ block: 'center', behavior: 'smooth' }) }
      else if (d.h) { chosen = +d.h; bars(); again(`[data-h="${d.h}"]`) }
      else if (d.b) { const i = +d.b, on = !done.has(i); on ? done.add(i) : done.delete(i); b.closest('li').classList.toggle('done', on); b.textContent = on ? 'Undo' : BOXES[i].paid ? 'Hand it over' : 'Take payment' }
      else if (d.j) { const i = +d.j, on = !ordered.has(i); on ? ordered.add(i) : ordered.delete(i); b.classList.toggle('on', on); b.classList.toggle('low', !on && !!JARS[i][3]); b.lastChild.textContent = on ? 'Coming tomorrow' : JARS[i][2] }
      else if (d.p) { part = +d.p; cost(); again(`[data-p="${part}"]`) }
    });
    till(); choose(pick); racks(); bars(); cost();
    return () => T.stop();
  }
};
}
