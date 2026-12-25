/* The two scroll stories. The first is one drawing on a canvas: someone asleep on their back, cut away so the airway shows.
   How far the section is scrolled sets how closed the throat is and where the camera looks. The breathing itself runs on the
   clock. As on MorningBird, the picture glides after the scroll and never moves the scroll. */
{
const $ = id => document.getElementById(id), root = document.documentElement;
const clamp = x => Math.max(0, Math.min(1, x)), mix = (a, b, k) => a + (b - a) * k;
const ease = (x, from = 0, to = 1) => (x = clamp((x - from) / (to - from))) * x * (3 - 2 * x);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
root.classList.toggle('calm', calm);
const story = $('story'), hour = $('hour'), canvas = $('throat'), pen = canvas.getContext('2d');
const says = [...document.querySelectorAll('.say')].map(e => ({ e, from: +e.dataset.in, to: +e.dataset.out }));
const through = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

/* The head is drawn upright, facing left, in a space about 560 wide and 800 tall, then turned to lie on its back. */
const HEAD = new Path2D('M265 800C262 740 264 692 240 655C215 638 165 642 135 624C103 610 98 576 111 552C118 538 104 531 98 518C94 505 107 498 115 494C99 488 87 478 97 461C104 450 100 444 90 440C68 438 47 428 52 407C62 380 92 330 100 290C104 270 92 255 94 225C100 110 190 30 320 30C460 30 560 130 560 270C560 370 522 430 502 490C490 560 505 700 560 800C600 900 610 1200 610 2600L215 2600L215 1600C190 1350 200 1200 215 1040C225 940 265 890 265 800Z');
const BRAIN = new Path2D('M165 235C150 130 235 75 325 78C440 80 515 160 512 262C510 330 455 352 410 335C385 372 345 350 330 318C270 330 180 310 165 235Z');
const FOLDS = new Path2D('M205 225C235 190 260 215 285 185M250 130C280 150 320 120 345 145M330 235C370 205 395 240 430 210M385 135C410 160 440 145 465 180M400 290C430 270 455 295 480 265');
const EYE = new Path2D('M112 296C124 306 142 306 154 296M118 302L113 312M131 304L130 315M146 302L151 311');
/* Front and back walls of the airway, from outside the nostril down to the windpipe, and how far the front wall can fall back */
const FRONT = [[-30, 520], [10, 490], [50, 458], [92, 432], [150, 418], [230, 415], [285, 420], [312, 445], [318, 500], [316, 560], [314, 620], [310, 690], [306, 800], [306, 1500]];
const BACK = [[-10, 440], [30, 425], [70, 415], [106, 408], [150, 352], [230, 335], [315, 350], [362, 400], [374, 470], [374, 540], [368, 610], [358, 690], [352, 800], [352, 1500]];
const SAG = [0, 0, 0, 0, 0, 0, .05, .5, .98, 1, .72, .1, 0, 0];
const STEPS = 6, INSIDE = 3;
const curve = pts => {      // a smooth line through the points
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < STEPS; k++) { const t = k / STEPS, q = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([q(0), q(1)]); }
  }
  out.push(pts.at(-1)); return out;
};
const back = curve(BACK);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const air = Array.from({ length: 300 }, () => ({ s: rnd(), l: .1 + .8 * rnd(), r: rnd() }));

let W = 0, H = 0, at = calm ? .6 : through(story), last = 0, running = false;
const fit = () => {
  const dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr; pen.setTransform(dpr, 0, 0, dpr, 0, 0);
};

function draw(p, time, dt) {
  const shut = ease(p, .14, .3) * .66 + ease(p, .35, .45) * .34, open = ease(p, .7, .735), gasp = open * (1 - ease(p, .8, .92));
  const rattle = calm ? 0 : Math.sin(time * 42) * .05 * ease(p, .16, .28) * (1 - ease(p, .34, .42)) * Math.max(0, Math.sin(time * 1.5));
  const closed = clamp(shut * (1 - open) + rattle), stuck = ease(closed, .82, .99);
  const breath = Math.sin(time * 1.5), flow = breath * (1 - ease(closed, .55, .97)) * (1 + 2.2 * gasp) + .9 * gasp;
  const front = curve(FRONT.map(([x, y], i) => [mix(x, BACK[i][0], closed * SAG[i]), mix(y, BACK[i][1], closed * SAG[i] * .3)]));

  /* the camera: the whole head, in to the throat, and out again */
  const near = ease(p, .13, .32) * (1 - ease(p, .72, .92)), wide = W > 900;
  const small = calm ? Math.min(W / 900, H / 660) : wide ? Math.min(W / 1250, H / 820) : W / 720, scale = small * (1 + near * (wide ? 1.05 : .75));
  const midX = calm ? .5 : wide ? .66 : .5, midY = calm ? .5 : wide ? .6 : .75;
  pen.fillStyle = '#06171c'; pen.fillRect(0, 0, W, H);
  pen.save();
  pen.translate(W * midX, H * midY); pen.scale(scale, scale);
  pen.translate(mix(330, 520, near), -mix(300, 350, near)); pen.rotate(Math.PI / 2);      // upright (x, y) lands at (-y, x)

  /* bed and pillow */
  pen.fillStyle = '#0c2a32'; pen.fillRect(590, -3000, 2500, 7000);
  pen.fillStyle = '#1b4a56'; pen.beginPath(); pen.moveTo(620, 700); pen.bezierCurveTo(500, 690, 478, 560, 500, 420); pen.bezierCurveTo(520, 260, 470, 60, 540, -60); pen.bezierCurveTo(590, -110, 640, -70, 650, 0); pen.lineTo(650, 640); pen.closePath(); pen.fill();

  /* the person. The chest keeps working even when nothing gets in */
  pen.save(); pen.translate(0, 0);
  const skin = pen.createLinearGradient(60, 0, 560, 0); skin.addColorStop(0, '#2f7382'); skin.addColorStop(.35, '#1d5260'); skin.addColorStop(1, '#123841');
  pen.fillStyle = skin; pen.fill(HEAD);
  pen.fillStyle = '#2f7382'; pen.beginPath(); const heave = 26 * (breath + 1) * (1 + stuck * .5 + gasp * .5);      // chest
  pen.moveTo(300, 800); pen.lineTo(265, 800); pen.bezierCurveTo(265, 880, 190 - heave * .5, 930, 175 - heave, 1040); pen.bezierCurveTo(160 - heave, 1200, 190, 1350, 215, 1600); pen.lineTo(300, 1600); pen.closePath(); pen.fillStyle = skin; pen.fill();
  pen.restore();
  const wake = gasp, lit = .1 + .75 * wake;
  pen.fillStyle = `rgb(196 241 251/${lit * .55})`; pen.fill(BRAIN); pen.lineWidth = 5; pen.lineCap = 'round'; pen.strokeStyle = `rgb(196 241 251/${lit * .8 + .08})`; pen.stroke(FOLDS);
  pen.strokeStyle = '#06171c'; pen.lineWidth = 5; pen.stroke(EYE);

  /* the airway, then the tongue and palate that lean into it */
  const line = (pts, on) => pts.forEach(([x, y], i) => i || on ? pen.lineTo(x, y) : pen.moveTo(x, y));
  const cut = INSIDE * STEPS;
  pen.fillStyle = '#04141a'; pen.beginPath(); line(front.slice(cut)); line(back.slice(cut).reverse(), true); pen.closePath(); pen.fill();
  const f = i => front[i * STEPS], red = pen.createLinearGradient(130, 0, 340, 0); red.addColorStop(0, '#c65f51'); red.addColorStop(1, '#e98573');
  pen.fillStyle = red;
  pen.beginPath(); pen.moveTo(138, 560); pen.bezierCurveTo(118, 500, 170, 462, 235, 464); pen.bezierCurveTo(280, 466, f(8)[0] - 22, 478, f(8)[0] - 5, f(8)[1] + 22);
  front.slice(8 * STEPS + 3, 10 * STEPS + 1).forEach(([x, y]) => pen.lineTo(x - 4, y)); pen.bezierCurveTo(290, 650, 200, 625, 138, 560); pen.fill();
  pen.fillStyle = '#f3a797';                            // hard palate, running into the soft palate, which hangs into the throat
  pen.beginPath(); pen.moveTo(122, 446); pen.bezierCurveTo(150, 428, 220, 424, 280, 428); pen.quadraticCurveTo(f(7)[0] - 4, f(7)[1] - 8, f(8)[0] - 1, f(8)[1] + 8); pen.quadraticCurveTo(f(8)[0] - 14, f(8)[1] + 16, f(8)[0] - 22, f(8)[1] - 6); pen.quadraticCurveTo(290, 452, 235, 448); pen.bezierCurveTo(180, 446, 140, 452, 122, 446); pen.fill();
  if (stuck > .01) {                                    // where it is shut
    const [x, y] = f(9); pen.strokeStyle = `rgb(255 125 102/${stuck})`; pen.lineWidth = 7; pen.beginPath(); pen.ellipse(x - 2, y - 24, 62 + 3 * breath, 104 + 3 * breath, 0, 0, 7); pen.stroke();
  }

  /* the air */
  const n = front.length - 1;
  for (const a of air) {
    a.s += flow * dt * (.16 + .07 * a.r); if (a.s > 1) a.s -= 1; else if (a.s < 0) a.s += 1;
    const i = Math.min(n - 1, a.s * n | 0), k = a.s * n - i, l = clamp(a.l + (calm ? 0 : .06 * Math.sin(time * 2 + a.r * 40)));
    const fx = mix(front[i][0], front[i + 1][0], k), fy = mix(front[i][1], front[i + 1][1], k), bx = mix(back[i][0], back[i + 1][0], k), by = mix(back[i][1], back[i + 1][1], k);
    const room = Math.hypot(bx - fx, by - fy), show = clamp((room - 5) / 14) * clamp(a.s * 9) * clamp((1 - a.s) * 9) * (1 - .45 * stuck);
    if (show < .02) continue;
    pen.fillStyle = `rgb(196 241 251/${show * (.45 + .55 * a.r)})`; pen.beginPath(); pen.arc(mix(fx, bx, l), mix(fy, by, l), 2.4 + 2.6 * a.r, 0, 7); pen.fill();
  }
  pen.restore();
}

/* the words, and the count of seconds */
const speak = p => {
  for (const s of says) {
    const k = clamp((p - s.from) / .035) * (1 - clamp((p - s.to) / .035));
    s.e.style.opacity = k.toFixed(3); s.e.style.transform = `translateY(${((p < s.from + .035 ? 1 : -1) * (1 - k) * 28).toFixed(1)}px)`; s.e.style.visibility = k ? 'visible' : 'hidden';
  }
  const secs = Math.round(24 * clamp((p - .5) / .18));
  if ($('secs').textContent !== String(secs)) $('secs').textContent = secs;
  $('ten').classList.toggle('on', secs >= 10); $('hint').style.opacity = p > .03 ? 0 : 1;
};

/* the hour: sixty minutes, thirty of them stopped, in a fixed scattered order */
const order = Array.from({ length: 60 }, (_, i) => i).sort((a, b) => a * 37 % 61 - b * 37 % 61).slice(0, 30);
$('night').append(...Array.from({ length: 60 }, () => document.createElement('i')));
const grades = [...$('grades').children]; let shown = -1;
const tally = n => {
  if (n === shown) return; shown = n; $('times').textContent = n;
  order.forEach((m, i) => $('night').children[m].classList.toggle('stop', i < n));
  for (const g of grades) g.classList.toggle('on', n >= g.dataset.from);
};

const frame = now => {
  const time = now / 1000, dt = Math.min(.05, last ? time - last : .016), goal = through(story); last = time;
  at = Math.abs(goal - at) < .0004 ? goal : mix(at, goal, 1 - Math.exp(-9 * dt));
  draw(at, time, dt); speak(at);
  if (running) requestAnimationFrame(frame);
};
const day = () => { const r = $('record').getBoundingClientRect(); root.classList.toggle('day', $('check').getBoundingClientRect().top < 64 && !(r.top < 40 && r.bottom > 40)); };
const scroll = () => { day(); if (!calm) tally(Math.round(30 * clamp((through(hour) - .06) / .72))); };
fit(); scroll(); addEventListener('scroll', scroll, { passive: true });
if (calm) {                                            // one still picture of the blocked throat, and the finished hour
  $('secs').textContent = 10; tally(30); draw(.6, 1, 0);
  addEventListener('resize', () => { fit(); draw(.6, 1, 0); });
} else {
  addEventListener('resize', () => { fit(); scroll(); });
  new IntersectionObserver(es => { const was = running; running = es.at(-1).isIntersecting; if (running && !was) { last = 0; at = through(story); requestAnimationFrame(frame); } }).observe(story);
}
}
