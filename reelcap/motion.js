// Scroll-driven motion. Everything follows the scroll position, so scrolling
// back up plays it backwards. Skipped entirely for reduced motion.
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.documentElement.classList.add('motion');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  // How far x has gone from a to b, 0 to 1.
  var part = function (x, a, b) { return clamp((x - a) / (b - a)); };
  var out = function (x) { return 1 - Math.pow(1 - x, 3); };
  function time(m) { m = Math.floor(m) % 1440; var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' AM' : ' PM'); }

  var tracks = all('.track').map(function (t) {
    t.insertAdjacentHTML('beforeend', '<b class="cover"></b><b class="now"></b>');
    return { el: t, cover: $('.cover', t), now: $('.now', t) };
  });
  var hold = $('.hold'), plans = $('#plans'), end = $('#end'), lid = $('.lid'), tri = $('.tri');

  // The privacy line lights up word by word.
  var fill = $('.fill');
  fill.innerHTML = fill.textContent.split(' ').map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
  var spans = all('.fill span');

  var vh, wide, box = {}, long = 0;
  function top(el) { return el.getBoundingClientRect().top + scrollY; }
  function measure() {
    vh = innerHeight; wide = innerWidth > 900;
    // On a wide window that fits them, the plans hold still while a day runs through all four.
    var room = vh - hold.offsetHeight, was = long;
    long = wide && room > 40 ? Math.round(vh * 1.1) : 0;
    hold.classList.toggle('on', long > 0);
    hold.style.top = long ? Math.round(room / 2 + 20) + 'px' : '';
    if (was !== long) plans.style.setProperty('--long', long + 'px');
    box.hold = top(plans) + parseFloat(getComputedStyle(plans).paddingTop) - room / 2 - 20;
    box.fill = top(fill); box.fillH = fill.offsetHeight; box.end = top(end); box.endH = end.offsetHeight;
    tracks.forEach(function (t) { t.top = top(t.el); t.w = t.el.offsetWidth; });
  }

  var at = scrollY;
  function draw() {
    // A day passes along each plan.
    tracks.forEach(function (t) {
      var d = long ? part(at, box.hold + vh * 0.05, box.hold + long * 0.92) : part(at, t.top - vh * 0.88, t.top - vh * 0.45);
      t.cover.style.transform = 'scaleX(' + (1 - d) + ')';
      t.now.style.transform = 'translate3d(' + d * t.w + 'px,0,0)';
      t.now.textContent = d < 0.84 ? time(1440 * d) : '';
    });
    var f = part(at, box.fill - vh * 0.8, box.fill + box.fillH - vh * 0.55) * (spans.length + 3);
    spans.forEach(function (el, i) { el.style.opacity = 0.16 + 0.84 * clamp((f - i) / 3); });
    // The icon puts itself together at the end.
    var e = part(at, box.end - vh * 0.75, Math.min(box.end - vh * 0.15, box.end + box.endH - vh)), g = Math.pow(e, 2.2);
    lid.style.transform = 'translateY(' + -900 * (1 - g) + 'px)';
    tri.style.transform = 'translateX(' + -260 * (1 - out(e)) + 'px)';
    tri.style.opacity = part(e, 0, 0.3);
  }

  // Ease toward the real scroll position so wheel steps look smooth.
  var busy = false, prev = 0;
  function frame(now) {
    var dt = Math.min(64, now - prev); prev = now;
    var gap = scrollY - at;
    at = Math.abs(gap) < 0.5 || Math.abs(gap) > vh * 3 ? scrollY : at + gap * (1 - Math.exp(-dt / 70));
    draw();
    if (at !== scrollY) requestAnimationFrame(frame); else busy = false;
  }
  function wake() { if (!busy) { busy = true; prev = performance.now(); requestAnimationFrame(frame); } }
  function remeasure() { measure(); draw(); }
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  if (window.ResizeObserver) new ResizeObserver(remeasure).observe(document.body);
  remeasure();
})();
