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
  var smooth = function (x) { return x * x * (3 - 2 * x); };
  function time(m) { m = Math.floor(m) % 1440; var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' AM' : ' PM'); }

  var story = $('#story'), scene = $('.scene'), slab = $('.slab'), late = $('#late'), wall = $('#wall');
  var posts = window.reelPosts || [];
  wall.innerHTML = [0, 3].map(function (off) {
    var h = '';
    for (var i = 0; i < 9; i++) {
      var p = posts[(i + off) % posts.length];
      h += '<div class="card" style="background:' + p[0] + '"><svg viewBox="0 0 100 100">' + p[2].replace(/ class="bob"|class="bob" /g, '') + '</svg><span>' + p[1] + '</span></div>';
    }
    return '<div class="reel">' + h + '</div>';
  }).join('');
  var reels = all('.reel');

  var tracks = all('.track').map(function (t) {
    t.insertAdjacentHTML('beforeend', '<b class="cover"></b><b class="now"></b>');
    return { el: t, cover: $('.cover', t), now: $('.now', t) };
  });
  var three = $('.three'), figs = all('.three figure'), end = $('#end'), lid = $('.lid'), tri = $('.tri');

  var vh, wide, box = {}, travel = [];
  function top(el) { return el.getBoundingClientRect().top + scrollY; }
  function measure() {
    vh = innerHeight; wide = innerWidth > 900;
    box.story = top(story); box.len = story.offsetHeight - vh;
    box.three = top(three); box.end = top(end); box.endH = end.offsetHeight;
    tracks.forEach(function (t) { t.top = top(t.el); t.w = t.el.offsetWidth; });
    travel = reels.map(function (r) { return r.offsetHeight - wall.offsetHeight; });
  }

  var at = scrollY, shown = '';
  function draw() {
    // The feed speeds up, the evening goes with it, then the cap comes down.
    var p = clamp((at - box.story) / box.len);
    if (at > box.story - vh && at < box.story + box.len + vh) {
      var run = part(p, 0, 0.7), fast = run * run * 0.55 + run * 0.45;
      reels[0].style.transform = 'translate3d(0,' + -travel[0] * fast + 'px,0)';
      reels[1].style.transform = 'translate3d(0,' + -travel[1] * (0.12 + 0.72 * fast) + 'px,0)';
      var t = time(21 * 60 + 167 * fast);
      if (t !== shown) late.textContent = shown = t;
      scene.classList.toggle('late-now', run > 0.5);
      var q = Math.pow(part(p, 0.7, 0.88), 1.7);
      slab.style.transform = 'translate3d(0,' + (q - 1) * 100.5 + '%,0)';
      scene.style.transform = 'scale(1,' + Math.max(0.001, 1 - q) + ')';
    }
    // A day passes along each plan.
    tracks.forEach(function (t) {
      var d = part(at, t.top - vh * 0.88, t.top - vh * (wide ? 0.4 : 0.45));
      t.cover.style.transform = 'scaleX(' + (1 - d) + ')';
      t.now.style.transform = 'translate3d(' + d * t.w + 'px,0,0)';
      t.now.textContent = d < 0.84 ? time(1440 * d) : '';
    });
    // The screenshots fan out from one stack.
    var f = wide ? smooth(part(at, box.three - vh * 0.85, box.three - vh * 0.2)) : 1;
    figs.forEach(function (el, i) {
      var side = i - 1;
      el.style.transform = f === 1 ? '' : 'translate3d(' + -side * 92 * (1 - f) + '%,' + Math.abs(side) * 40 * (1 - f) + 'px,0) rotate(' + side * 9 * (1 - f) + 'deg)';
      el.lastElementChild.style.opacity = part(f, 0.75, 1);
    });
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
