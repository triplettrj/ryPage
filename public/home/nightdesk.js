// The top of Nightdesk's own page: everyone writes at once, Juno sorts them into lanes, and you open one inbox.
// Copied from public/nightdesk/ (index.html, motion.js).
const HTML = `<div class="rush-night" aria-hidden="true"></div><div class="rush-say"><div><p class="big">It’s 22:41. Everyone writes at once.</p></div><div><p class="big">Juno puts each chat in its lane.</p></div><div><p class="big">You open one inbox.</p></div></div><ul class="rush-lanes"><li class="rush-win" aria-hidden="true"><div class="win-bar"><b>Inbox</b><span class="lanetag" style="background: #E6EFFF; color: #1550CC">All</span><span class="lanetag" style="background: #FFF1D6; color: #7A4F00">Needs a person</span></div><div class="win-chat"><b>Kenji</b><div class="b in">Price for 10 tables for our café?</div><div class="need"><b>Juno collected the details</b><dl><dt>Quantity</dt><dd>10 oak tables</dd><dt>Needed by</dt><dd>the 20th</dd><dt>Deliver to</dt><dd>Chiang Mai</dd></dl></div><div class="sug"><b>Suggested reply</b><p>For 10 tables it’s ฿2,150 each with free delivery, there by the 18th.</p><span class="btn p" style="min-height: 40px; font-size: 14px">Send as Mai</span></div></div></li><li style="--c: #1E6BFF"><div class="lane-h">Sales</div><ul><li class="msg" data-lane="0" data-sm data-row="1"><span class="ch" style="background: #06A847" role="img" aria-label="LINE">L</span><div><b>Nicha</b><span class="t">Is size M back in stock?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li><li class="msg you" data-lane="0" data-sm data-row="0"><span class="ch" style="background: #0A6FE0" role="img" aria-label="Messenger">M</span><div><b>Kenji</b><span class="t">Price for 10 tables for our café?</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li><li class="msg" data-lane="0"><span class="ch" style="background: #C1306C" role="img" aria-label="Instagram">I</span><div><b>Emma</b><span class="t">How much is the bag in your post?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li><li class="msg" data-lane="0"><span class="ch" style="background: #111111" role="img" aria-label="TikTok">T</span><div><b>Dao</b><span class="t">Do you have this in blue?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li></ul></li><li style="--c: #00A3C4"><div class="lane-h">Booking</div><ul><li class="msg you" data-lane="1" data-sm data-row="2"><span class="ch" style="background: #169C4A" role="img" aria-label="WhatsApp">W</span><div><b>Yui</b><span class="t">Can 12 of us come Friday?</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li><li class="msg you" data-lane="1" data-sm data-row="3"><span class="ch" style="background: #1E6BFF" role="img" aria-label="Website">W</span><div><b>Arun</b><span class="t">Table for 4 at 7pm tonight?</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li><li class="msg you" data-lane="1"><span class="ch" style="background: #06A847" role="img" aria-label="LINE">L</span><div><b>Noi</b><span class="t">Do you have a room on the 14th?</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li><li class="msg you" data-lane="1"><span class="ch" style="background: #C1306C" role="img" aria-label="Instagram">I</span><div><b>Mali</b><span class="t">Can we book for a birthday?</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li></ul></li><li style="--c: #6A5CFF"><div class="lane-h">Inquiry</div><ul><li class="msg" data-lane="2" data-sm data-row="4"><span class="ch" style="background: #111111" role="img" aria-label="TikTok">T</span><div><b>Ploy</b><span class="t">Is this the one from the video?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li><li class="msg" data-lane="2" data-sm data-row="6"><span class="ch" style="background: #06A847" role="img" aria-label="LINE">L</span><div><b>Beam</b><span class="t">Do you deliver to Phuket?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li><li class="msg" data-lane="2"><span class="ch" style="background: #0A6FE0" role="img" aria-label="Messenger">M</span><div><b>Joe</b><span class="t">Are you open on Monday?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li><li class="msg" data-lane="2"><span class="ch" style="background: #1E6BFF" role="img" aria-label="Website">W</span><div><b>Fah</b><span class="t">Do you gift wrap?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li></ul></li><li style="--c: #12B886"><div class="lane-h">Support</div><ul><li class="msg you" data-lane="3" data-sm data-row="5"><span class="ch" style="background: #169C4A" role="img" aria-label="WhatsApp">W</span><div><b>Lena</b><span class="t">My order arrived broken</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li><li class="msg" data-lane="3" data-sm data-row="7"><span class="ch" style="background: #C1306C" role="img" aria-label="Instagram">I</span><div><b>Mika</b><span class="t">Can I return it if it doesn’t fit?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li><li class="msg you" data-lane="3"><span class="ch" style="background: #169C4A" role="img" aria-label="WhatsApp">W</span><div><b>Krit</b><span class="t">Where is my order #4810?</span></div><span class="st" role="img" aria-label="Needs a person">!</span></li><li class="msg" data-lane="3"><span class="ch" style="background: #06A847" role="img" aria-label="LINE">L</span><div><b>Tan</b><span class="t">How do I wash the linen one?</span></div><span class="st" role="img" aria-label="Juno replied"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg></span></li></ul></li></ul>`;

export function mount(el) {
  el.insertAdjacentHTML('beforeend', HTML);
  var $ = function (s, e) { return e.querySelector(s); }, $$ = function (s, e) { return [].slice.call(e.querySelectorAll(s)); }, W = 0, H = 0;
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
    var night = $('.rush-night', el), say = $$('.rush-say>div', el), heads = $$('.lane-h', el), win = $('.rush-win', el), chat = $('.win-chat', el), all = $$('.msg', el);
    // Where each message hangs while they pile in, as a share of half the window. They ring the headline.
    var FAR = [[-.66, -.72], [.6, -.8], [-.74, .3], [.7, .62], [-.1, -.86], [.76, -.36], [-.42, .8], [.18, .72], [-.78, -.3], [.36, -.56], [-.2, .56], [.78, .14], [-.38, -.52], [.5, .88], [-.72, .66], [.12, -.68]];
    var NEAR = [[-.42, -.78], [.4, -.66], [-.36, -.5], [.42, -.36], [-.4, .42], [.38, .54], [-.34, .68], [.4, .84]];
    var list = [], k = 1, mw = 240, small = false, wide = 0, tall = 0, shiftY = 0, mh = 58;
    var it = { size: function (h) {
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
    }, stop: function () { eye.disconnect(); } };
    var now = 0, draw = it.draw, fit = function () { W = el.clientWidth; H = el.clientHeight; if (W && H) { it.size(H); draw(now); } }, eye = new ResizeObserver(fit);
    it.draw = function (p) { now = p; draw(p); }; fit(); eye.observe(el);
    return it;
}
