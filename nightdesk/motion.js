/* Scroll scenes for the home page (styles in motion.css).
   Scrolling sets where each scene should be, and the scene glides there, so a mouse wheel looks as smooth as a finger.
   One loop drives everything. It runs only while something is still gliding, and skips scenes that are off screen. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('mo') && !window.ndMotion) return;
  var $ = function (s, e) { return (e || document).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var out = function (t) { return 1 - Math.pow(1 - t, 3); };
  var s = function (p, a, b) { return ease(seg(p, a, b)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var put = function (e, x, y, k, o) { e.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + k.toFixed(4) + ')'; e.style.opacity = o.toFixed(3); };
  /* Shows an element between a and b, rising in and out */
  var show = function (e, p, a, b, c, d, shift, y0) {
    var i = s(p, a, b), o = c == null ? 0 : s(p, c, d);
    put(e, 0, (y0 || 0) + (1 - i) * shift - o * shift, 1, i * (1 - o));
  };
  var scenes = [], W = 0, H = 0;

  /* 1 · Everyone writes at once → four lanes → one inbox */
  (function () {
    var el = $('.rush'); if (!el) return;
    var night = $('.rush-night', el), say = $$('.rush-say>div', el), heads = $$('.lane-h', el), win = $('.rush-win', el), chat = $('.win-chat', el), all = $$('.msg', el);
    // Where each message hangs while they pile in, as a share of half the window. They ring the headline.
    var FAR = [[-.66, -.72], [.6, -.8], [-.74, .3], [.7, .62], [-.1, -.86], [.76, -.36], [-.42, .8], [.18, .72], [-.78, -.3], [.36, -.56], [-.2, .56], [.78, .14], [-.38, -.52], [.5, .88], [-.72, .66], [.12, -.68]];
    var NEAR = [[-.42, -.78], [.4, -.66], [-.36, -.5], [.42, -.36], [-.4, .42], [.38, .54], [-.34, .68], [.4, .84]];
    var list = [], k = 1, mw = 240, small = false, wide = 0, tall = 0, shiftY = 0, mh = 58;
    scenes.push({ el: el, size: function (h) {
      small = W <= 860; mw = small ? Math.min(320, W - 56) : 248;
      el.style.setProperty('--mw', mw + 'px');
      list = all.filter(function (m) { return !small || m.hasAttribute('data-sm'); });
      all.forEach(function (m) { m.style.display = small && !m.hasAttribute('data-sm') ? 'none' : ''; });
      mh = small ? 46 : 58; el.style.setProperty('--mh', mh + 'px');
      var top = small ? 116 : 140;                                     // room for the words above
      shiftY = top / 2 - (small ? 4 : 10);
      k = Math.min(small ? 1 : 1.25, (h - top - 20) / (small ? 500 : 546), small ? 1 : (W - 48) / 1064);
      wide = small ? mw + 16 : 900; tall = small ? 52 + list.length * 50 + 12 : 52 + 8 * 60 + 14;
      win.style.width = wide + 'px'; win.style.height = tall + 'px';
      chat.style.display = small ? 'none' : ''; chat.style.width = wide - mw - 24 + 'px';
      var n = [0, 0, 0, 0], row = 0;
      list.forEach(function (m, i) {
        var lane = +m.dataset.lane, at = n[lane]++, far = (small ? NEAR : FAR)[i];
        m.sx = far[0] * W / 2; m.sy = far[1] * h / 2; m.deep = .8 + (i * 7 % 10) / 24;
        if (small) { m.sx = far[0] * (W / 2); m.lx = 0; m.ly = (-246 + lane * 126 + 24 + at * 49 + 23) * k + shiftY; }
        else { m.lx = (lane - 1.5) * 268 * k; m.ly = (-119 + at * 70 + 29) * k + shiftY; }
        m.row = m.hasAttribute('data-row') ? row++ : -1;
      });
      list.filter(function (m) { return m.row >= 0; }).sort(function (a, b) { return a.dataset.row - b.dataset.row; }).forEach(function (m, i) {
        m.rx = small ? 0 : (-wide / 2 + 12 + mw / 2) * k; m.ry = (-tall / 2 + 52 + 8 + i * (small ? 50 : 60) + mh / 2) * k + shiftY;
      });
      heads.forEach(function (e, i) { e.hx = small ? 0 : (i - 1.5) * 268 * k; e.hy = (small ? (-246 + i * 126 + 10) : -148) * k + shiftY; });
    }, draw: function (p) {
      // The night opens out from a card to the whole window
      var o = s(p, 0, .09), side = mix(small ? 14 : 40, 0, o), top = mix(small ? 60 : 90, 0, o);
      night.style.clipPath = o === 1 ? 'none' : 'inset(' + top + 'px ' + side + 'px ' + top * .4 + 'px round ' + mix(36, 0, o) + 'px)';
      var g = 1 - s(p, .37, .41); put(say[0], 0, -say[0].offsetHeight / 2 - (1 - g) * 40, mix(.92, 1.06, seg(p, 0, .4)), g);
      show(say[1], p, .45, .485, .68, .71, 26);
      show(say[2], p, .705, .75, null, null, 26);
      var open = s(p, .7, .8);
      put(win, -wide / 2, -tall / 2 + shiftY, k * mix(.9, 1, open), s(p, .715, .77));
      chat.style.opacity = s(p, .84, .9);
      heads.forEach(function (e, i) {
        var a = s(p, .4 + i * .015, .5 + i * .015);
        put(e, e.hx - mw / 2, e.hy - 10 + (1 - a) * 20, k, a * (1 - s(p, .69, .74)));
      });
      var n = list.length;
      list.forEach(function (m, i) {
        var f = i / n, a = i < 4 ? 1 : out(seg(p, .01 + f * .22, .09 + f * .22)), l = s(p, .36 + f * .1, .47 + f * .1), r = s(p, .7 + f * .05, .79 + f * .05);
        var near = small ? .66 : .86, drift = 1 + (p - .2) * (small ? .12 : .35) * m.deep;
        var x = mix(m.sx * drift, m.lx, l), y = mix(m.sy * drift, m.ly, l), sc = mix(near * m.deep, k, l), op = a;
        var hug = mix(small ? .92 : .8, 1, o); x *= mix(hug, 1, l); y *= mix(hug, 1, l);     // inside the card until it opens
        x *= mix(1.7, 1, a); y *= mix(1.5, 1, a); sc *= mix(1.9, 1, a);                   // they arrive from behind you
        if (m.row >= 0) { x = mix(x, m.rx, r); y = mix(y, m.ry, r); } else { op *= 1 - s(p, .69, .75); sc *= mix(1, .9, r); }
        m.style.setProperty('--done', s(p, .56 + f * .07, .6 + f * .07).toFixed(3));
        m.classList.toggle('set', r > .98);
        put(m, x - mw / 2, y - mh / 2, sc, op);
      });
    } });
  })();

  /* 2 · Teaching Juno: it isn't sure, you correct it, it becomes a rule, it tries again */
  (function () {
    var el = $('.teach'); if (!el) return;
    var beats = $$('.beat', el), layers = $$('.tr-layer', el), box = $('.tr-layers', el), typed = $('.typed', el), one = $$('.mv', layers[0]), saved = $('.tr-saved', el), three = $$('.mv', layers[2]), over = [0, 0, 0], lead = [0, 0, 0], mid = true, first = 0;
    scenes.push({ el: el, size: function () {
      mid = W > 860;
      layers.forEach(function (l, i) { var spare = box.offsetHeight - l.offsetHeight; over[i] = Math.max(0, -spare); lead[i] = mid ? Math.max(0, spare / 2 - 12) : 0; });
      first = mid ? Math.max(lead[0], (box.offsetHeight - layers[0].firstElementChild.offsetHeight) / 2 - 30) : 0;
    }, draw: function (p) {
      var AT = [[-1, 0, .195, .22], [.215, .24, .485, .51], [.505, .53, .735, .76], [.755, .78]];
      beats.forEach(function (b, i) { var t = AT[i]; show(b, p, t[0], t[1], t[2], t[3], 36, mid ? -b.offsetHeight / 2 : 0); });
      var rise = function (e, a, b, d) { var i = s(p, a, b); put(e, 0, (1 - i) * (d || 24), 1, i); };
      // The chat, then your correction, typed as you scroll
      put(layers[0], 0, mix(first, lead[0], s(p, .21, .3)) - over[0] * s(p, .22, .3) - 40 * s(p, .485, .51), 1, 1 - s(p, .485, .51));
      rise(one[0], -.1, -.02); rise(one[1], .04, .11); rise(one[2], .23, .3, 60);
      typed.style.setProperty('--t', seg(p, .29, .42).toFixed(4)); rise(saved, .42, .46, 8);
      // The rules grow branch by branch
      put(layers[1], 0, lead[1] + (1 - s(p, .505, .53)) * 40 - over[1] * s(p, .66, .72) - 40 * s(p, .735, .76), 1, s(p, .505, .53) * (1 - s(p, .735, .76)));
      $$('#trTree li', el).forEach(function (li, i) { rise(li, .515 + i * .035, .55 + i * .035, -14); });
      // Another customer, and the rule at work
      put(layers[2], 0, lead[2] + (1 - s(p, .755, .78)) * 40 - over[2] * s(p, .88, .95), 1, s(p, .755, .78));
      layers[2].style.pointerEvents = 'none';
      three.forEach(function (e, i) { rise(e, .76 + i * .045, .8 + i * .045); });
    } });
  })();

  /* 3 · The night runs through to morning */
  (function () {
    var el = $('.night'); if (!el) return;
    var clock = $('.clock', el), dawn = $('.night-dawn', el), sky = $('.night-sky', el), sun = $('.sun', el), log = $$('.night-log li', el), stats = $('.stats', el), last = '';
    var START = 22 * 60 + 41, LONG = 8 * 60 + 49;
    log.forEach(function (li) { var t = li.dataset.at.split(':'), m = t[0] * 60 + +t[1]; li.at = ((m < START ? m + 1440 : m) - START) / LONG; });
    scenes.push({ el: el, size: function () {}, draw: function (p) {
      var q = seg(p, .06, .84), m = Math.round(START + LONG * q) % 1440, t = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
      if (t !== last) { last = t; $$('i', clock).forEach(function (d, i) { if (d.textContent !== t[i]) d.textContent = t[i]; }); }
      dawn.style.opacity = s(q, .58, 1).toFixed(3); sky.style.opacity = (1 - s(q, .55, .9)).toFixed(3);
      var up = out(seg(q, .66, 1)); sun.style.opacity = seg(q, .64, .7); sun.style.transform = 'translate3d(0,' + ((1 - up) * (W > 860 ? 85 : 6)).toFixed(2) + 'vh,0)';
      log.forEach(function (li, i) {
        var next = i + 1 < log.length ? log[i + 1].at : 1;   // the last one is gone before the numbers arrive
        show(li, q, li.at - .014, li.at, next - .028, next - .014, 22);
      });
      show(stats, p, .84, .93, null, null, 26);
    } });
  })();

  /* Hero */
  (function () {
    var turn = $('.hero-turn'); if (!turn) return;
    scenes.push({ el: turn.closest('header'), free: true, size: function () {}, draw: function (p) {
      var t = out(clamp(p * 1.5));
      turn.style.transform = 'translate3d(0,' + (-30 * t).toFixed(1) + 'px,0) rotateY(' + mix(-17, 0, t).toFixed(2) + 'deg) rotateX(' + mix(7, 0, t).toFixed(2) + 'deg) scale(' + mix(.96, 1.06, t).toFixed(4) + ')';
    } });
  })();

  /* Headings light up between the bottom and the middle of the window */
  $$('.lit').forEach(function (h) {
    var first = document.createElement('span'); first.style.color = h.style.color;
    while (h.firstChild && h.firstChild.nodeType === 3) first.appendChild(h.firstChild);
    h.insertBefore(first, h.firstChild);
    var parts = $$('span', h), dark = h.hasAttribute('data-dark');
    parts.forEach(function (e, i) { e.style.setProperty('--ink', i ? (dark ? '#A9BBD8' : '#5E7090') : (dark ? '#FFFFFF' : '#0B1F3A')); e.style.setProperty('--dim', dark ? '#4A5F8C' : '#A9B8CF'); });
    scenes.push({ el: h, word: true, size: function () {}, draw: function (p) { parts.forEach(function (e, i) { e.style.setProperty('--t', seg(p, i * .45, i * .45 + .55).toFixed(4)); }); } });
  });

  /* The light on the rail */
  var LANE = ['#1E6BFF', '#00A3C4', '#6A5CFF', '#12B886'];
  $$('.rails').forEach(function (w, i) {
    var r = document.createElement('div'), b = document.createElement('i'); r.className = 'rail'; r.setAttribute('aria-hidden', 'true'); r.appendChild(b); w.appendChild(r);
    b.style.setProperty('--c', LANE[i % 4]);
    scenes.push({ el: w, rail: true, size: function () {}, draw: function (p, h) { b.style.transform = 'translate3d(0,' + (p * h).toFixed(1) + 'px,0)'; b.style.setProperty('--o', (seg(p, 0, 80 / h) * (1 - seg(p, 1 - 80 / h, 1))).toFixed(3)); } });
  });

  /* Feature cards. A card plays as soon as enough of it is on screen, on its own clock. After that the ones on screen
     replay one at a time, so something is always moving but never everything. */
  (function () {
    var PACE = .6, cards = $$('.play').map(function (el) {
      var parts = $$('[data-at]', el);
      return { el: el, parts: parts, end: Math.max.apply(0, parts.map(function (e) { return +e.dataset.at; })) * PACE + .8, timers: [], busy: false, last: 0, clock: $('[data-timer]', el) };
    });
    if (!cards.length || !('IntersectionObserver' in window)) { $$('.play [data-at]:not(.typing)').forEach(function (e) { e.classList.add('in'); }); return; }
    function later(c, f, secs) { c.timers.push(setTimeout(f, secs * 1000)); }
    function clear(c) {
      c.timers.forEach(clearTimeout); c.timers = [];
      c.parts.forEach(function (e) { e.classList.remove('in'); if (e.dataset.count) e.textContent = '0'; });
      $$('.press', c.el).forEach(function (e) { e.classList.remove('press'); });
    }
    function count(c, e) {
      var to = +e.dataset.count, n = 0, gap = Math.min(.12, .9 / to);
      (function up() { e.textContent = ++n; if (n < to) later(c, up, gap); })();
    }
    function play(c, wait) {
      clear(c); c.busy = true;
      c.parts.forEach(function (e) {
        var at = e.dataset.at * PACE + wait;
        later(c, function () { e.classList.add('in'); if (e.dataset.count) count(c, e); }, at);
        if (e.dataset.out) later(c, function () { e.classList.remove('in'); }, e.dataset.out * PACE + wait);
        if ('press' in e.dataset) { later(c, function () { e.parentNode.classList.add('press'); }, at - .35); later(c, function () { e.parentNode.classList.remove('press'); }, at - .1); }
      });
      if (c.clock) { var s = 0; (function tick() { c.clock.textContent = '0:' + String(s++).padStart(2, '0'); if (s < c.end + 1) later(c, tick, 1); })(); }
      later(c, function () { c.busy = false; c.last = performance.now(); }, c.end + wait);
    }
    cards.forEach(function (c) { if (root.classList.contains('mo')) clear(c); });
    var io = new IntersectionObserver(function (es) {
      if (!root.classList.contains('mo')) return;
      var fresh = 0;
      es.forEach(function (x) {
        var c = cards.filter(function (k) { return k.el.querySelector('.stage') === x.target; })[0];
        // A tall card on a phone may never show a large share of itself, so filling a good part of the window counts too
        var on = x.isIntersecting && (x.intersectionRatio > .25 || x.intersectionRect.height > innerHeight * .25);
        if (on && !c.on) { c.on = true; if (!c.busy && !c.last) play(c, .25 * fresh++); else if (c.last) c.last = performance.now(); }
        else if (!x.isIntersecting) c.on = false;     // it keeps what it showed, so scrolling back up never finds an empty card
      });
    }, { threshold: [0, .1, .2, .26, .4] });
    cards.forEach(function (c) { io.observe(c.el.querySelector('.stage')); });
    setInterval(function () {
      if (document.hidden || !root.classList.contains('mo')) return;
      var on = cards.filter(function (c) { return c.on; }), now = performance.now();
      if (!on.length || on.some(function (c) { return c.busy || now - c.last < 3000; })) return;
      var c = on.sort(function (a, b) { return a.last - b.last; })[0];
      if (now - c.last < 10000) return;                         // time to read it
      if (c.el.matches(':hover')) { c.last = now; return; }     // and never under the pointer
      c.busy = true; c.el.classList.add('again');
      later(c, function () { play(c, .2); c.el.classList.remove('again'); }, .4);
    }, 500);
    if (window.ndMotion) window.ndMotion.addEventListener('change', function () {
      cards.forEach(function (c) { clear(c); c.busy = c.on = false; c.last = 0; c.el.classList.remove('again'); c.parts.forEach(function (e) { if (e.dataset.count) e.textContent = root.classList.contains('mo') ? '0' : e.dataset.count; }); });
      cards.forEach(function (c) { var s = c.el.querySelector('.stage'); io.unobserve(s); io.observe(s); });
    });
  })();

  function measure() {
    W = root.clientWidth; H = innerHeight;
    scenes.forEach(function (c) {
      var pin = !c.free && !c.word && !c.rail && c.el.firstElementChild, r = c.el.getBoundingClientRect();
      c.top = r.top + scrollY; c.h = r.height;
      if (pin) { var ph = pin.offsetHeight; c.from = c.top; c.long = Math.max(1, c.h - ph); c.size(ph); }
      else if (c.free) { c.from = c.top; c.long = c.h; }
      else if (c.word) { 
        c.from = c.top - H * .97; c.long = H * .34 + c.h * .3;
        var last = Math.max(1, root.scrollHeight - H - 24);            // the last heading is full before the page runs out
        if (c.from + c.long > last) c.from = Math.max(0, last - c.long);
      }
      else { c.from = c.top - H * .62; c.long = c.h; }
      c.near0 = c.top - H * 1.2; c.near1 = c.top + c.h + H * .2;
      c.dirty = true;
    });
  }
  var raf = 0, before = 0;
  function frame(now) {
    raf = 0;
    if (!root.classList.contains('mo')) return;
    var dt = Math.min(.05, before ? (now - before) / 1000 : .016), go = false, y = scrollY, k = 1 - Math.exp(-dt * 11);
    before = now;
    scenes.forEach(function (c) {
      var to = clamp((y - c.from) / c.long), seen = y > c.near0 && y < c.near1;
      if (c.p === undefined || !seen) { if (c.p !== to || c.dirty) { c.p = to; c.dirty = false; c.draw(to, c.h); } return; }
      if (c.p === to && !c.dirty) return;
      c.p = Math.abs(to - c.p) * c.long < .4 ? to : mix(c.p, to, k); c.dirty = false;
      c.draw(c.p, c.h); if (c.p !== to) go = true;
    });
    if (go) kick(); else before = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function reset() { if (root.classList.contains('mo')) { measure(); kick(); } }
  addEventListener('scroll', kick, { passive: true });
  /* Heights change when the window, the fonts, the example or an open question does. A phone's address bar doesn't count. */
  if ('ResizeObserver' in window) new ResizeObserver(reset).observe(document.body);
  var w0 = innerWidth, h0 = innerHeight;
  addEventListener('resize', function () { if (innerWidth !== w0 || Math.abs(innerHeight - h0) > 130) { w0 = innerWidth; h0 = innerHeight; reset(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reset);
  addEventListener('load', reset);
  $$('[data-tr]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(reset, 0); }); });
  if (window.ndMotion) window.ndMotion.addEventListener('change', function () {       // motion switched off or on, or the window got too short
    if (root.classList.contains('mo')) reset();
    else scenes.forEach(function (c) { $$('[style]', c.el).forEach(function (e) { e.style.transform = e.style.opacity = e.style.clipPath = ''; if (e.classList.contains('msg')) e.style.display = ''; }); });
  });
  reset();
})();
