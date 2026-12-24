// The try-it phone. Plans, defaults and wording follow the iPhone app
// (Shared/Rules.swift, QuickStartView.swift, ShieldConfigurationExtension.swift).
// Renaming the app: change NAME here, and the text in the HTML files.
(function () {
  'use strict';
  var NAME = 'ReelCap';
  var $ = function (id) { return document.getElementById(id); };
  var screen = $('screen'), phone = $('phone'), cap = $('cap'), island = $('island');

  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var icons = {
    evenings: svg('<path d="M3 18h18M6 14a6 6 0 0 1 12 0M12 3v2M4 8l1.5 1M20 8l-1.5 1M8 21h8"/>'),
    dailyCap: svg('<circle cx="12" cy="13" r="8"/><path d="M12 13V8M10 2h4"/>'),
    bedtime: svg('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'),
    breaks: svg('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3"/>'),
    glass: svg('<path d="M6 3h12M6 21h12M7 3v3c0 3 5 4.500 5 6s-5 3-5 6v3M17 3v3c0 3-5 4.500-5 6s5 3 5 6v3"/>'),
    play: svg('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'),
    grid: svg('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'),
    loop: svg('<path d="M12 4a8 8 0 1 0 8 8M12 9a3 3 0 1 0 3 3"/>'),
    bolt: svg('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),
    note: svg('<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>'),
    map: svg('<path d="M12 21s7-6.500 7-11a7 7 0 0 0-14 0c0 4.500 7 11 7 11z"/><circle cx="12" cy="10" r="2.300"/>'),
    heart: svg('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z" fill="currentColor"/>'),
    chat: svg('<path d="M4 5h16v11H11l-5 4v-4H4z" fill="currentColor"/>'),
    logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16v3H4zM7.500 9.500l12 6-12 6z" fill="currentColor"/></svg>'
  };

  // Made-up apps, so nobody's logo is borrowed.
  var apps = {
    loopo: { name: 'Loopo', color: '#E0337A', icon: 'loop' },
    zipreel: { name: 'Zipreel', color: '#F2622E', icon: 'bolt' },
    glimmr: { name: 'Glimmr', color: '#0E8F8A', icon: 'heart' }
  };
  var tools = { notes: { name: 'Notes', color: '#B98500', icon: 'note' }, maps: { name: 'Maps', color: '#2C8F4A', icon: 'map' } };

  var plans = {
    evenings: { title: 'Evenings only', sum: 'Feeds off all day. 30 minutes between 6 and 9 PM.', label: 'Reels time', min: 5, max: 180, step: 5, minutes: 30, clock: 19 * 60, snoozes: 0 },
    dailyCap: { title: 'A daily cap', sum: '30 minutes a day, then blocked until midnight.', label: 'Per day', min: 5, max: 480, step: 5, minutes: 30, clock: 15 * 60, snoozes: 1 },
    bedtime: { title: 'Off at bedtime', sum: 'Open until 10 PM, then off for 8 hours.', label: 'Off for', min: 1, max: 23, step: 1, minutes: 20, hours: 8, clock: 21 * 60 + 40, snoozes: 0 },
    breaks: { title: 'Watch, then a break', sum: 'Tap Start for 20 minutes, then a 2-hour break.', label: 'Watch for', min: 5, max: 180, step: 5, minutes: 20, clock: 12 * 60 + 30, snoozes: 1 }
  };

  var posts = [
    ['#C2347B', 'Ranking every spoon I own, part 14', '<path class="bob" d="M50 8c12 0 18 12 18 22S60 48 54 50l2 42H44l2-42c-6-2-14-10-14-20S38 8 50 8z" fill="#FFD9EC"/>'],
    ['#1F7A8C', 'Wait for the end. (There is no end.)', '<g fill="none" stroke="#BFF0F2" stroke-width="7"><circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="24"/><circle class="bob" cx="50" cy="50" r="9"/></g>'],
    ['#C4501B', 'My dog did something incredible. He sat.', '<g fill="#FFE1C9"><path d="M30 90V52c0-12 8-18 20-18s20 6 20 18v38z"/><circle cx="50" cy="28" r="17"/><path d="M34 12l-9 22 12-4zM66 12l9 22-12-4z"/></g><g fill="#5B2208"><circle cx="44" cy="26" r="2.500"/><circle cx="56" cy="26" r="2.500"/><circle cx="50" cy="33" r="3.500"/></g>'],
    ['#3E6B2F', 'Man eats lunch. 4 million views.', '<g class="bob"><path d="M14 44c0-20 72-20 72 0z" fill="#F0C27A"/><path d="M12 48h76v8H12z" fill="#A9DB7E"/><path d="M14 60h72v8c0 6-4 9-10 9H24c-6 0-10-3-10-9z" fill="#F0C27A"/></g>'],
    ['#6A3FA0', 'POV: you came here to check one message', '<path d="M12 20h76v50H46L26 88V70H12z" fill="#E7D7FF"/><g class="bob" fill="#6A3FA0"><circle cx="34" cy="48" r="5"/><circle cx="50" cy="48" r="5"/><circle cx="66" cy="48" r="5"/></g>'],
    ['#9A2C2C', 'This rug takes three hours to clean. Watch it all.', '<path d="M18 14h64v72H18z" fill="#FFD0C2"/><path d="M28 24h44v52H28z" fill="#9A2C2C"/><path class="bob" d="M38 36h24v28H38z" fill="#FFD0C2"/>']
  ];

  window.reelPosts = posts; // motion.js builds the scroll story's feed from these

  var S;
  function reset() {
    S = { plan: null, value: {}, picked: { loopo: true, zipreel: true, glimmr: true }, started: false, left: 0, total: 0, clock: 19 * 60, blocked: false, snoozed: false, snoozesLeft: 0, rate: 1, open: null, view: 'plan', breakEnds: 0 };
    Object.keys(plans).forEach(function (k) { S.value[k] = plans[k].hours || plans[k].minutes; });
  }

  function mins(m) { return m >= 60 ? Math.floor(m / 60) + ' hr' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min'; }
  function time(m) { m = Math.floor(m) % 1440; var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' AM' : ' PM'); }
  function when(m) { return (m >= 1440 ? 'tomorrow at ' : 'at ') + time(m); }
  function glyph(a) { return '<span class="glyph" style="background:' + a.color + '">' + icons[a.icon] + '</span>'; }

  function whenText() {
    var v = S.value[S.plan];
    switch (S.plan) {
      case 'evenings': return 'Every day 6:00 PM–9:00 PM: ' + mins(v) + ' allowed. Blocked at every other time.';
      case 'dailyCap': return 'After ' + mins(v) + ' a day across all these apps, until midnight.';
      case 'bedtime': return 'Every day from 10:00 PM to ' + time((22 + v) * 60) + '. You can\'t snooze it.';
      default: return 'Your ' + mins(v) + ' starts now, counting down on your Lock Screen. Then these apps are blocked for a 2 hr break.';
    }
  }

  function render(focus) {
    var h = '', v = S.view, p = plans[S.plan];
    phone.dataset.tone = v === 'home' || v === 'feed' ? 'light' : 'dark';
    if (v === 'plan') {
      h = '<div class="app"><h2 tabindex="-1">How do you want to cut back?</h2><p>Tap one to start.</p>' + Object.keys(plans).map(function (k) {
        return '<button type="button" class="choice' + (k === 'evenings' ? ' rec' : '') + '" data-do="choose" data-k="' + k + '">' + icons[k] + '<span><b>' + plans[k].title + (k === 'evenings' ? '<em>Recommended</em>' : '') + '</b><span>' + plans[k].sum + '</span></span></button>';
      }).join('') + '</div>';
    } else if (v === 'apps') {
      h = '<div class="app"><button type="button" class="back" data-do="toPlan">Back</button><h2 tabindex="-1">Which apps?</h2><p>Only these are blocked when your time\'s up.</p><div class="group" style="margin-top:14px">' + Object.keys(apps).map(function (k) {
        return '<label class="tick">' + glyph(apps[k]) + apps[k].name + '<input type="checkbox" data-app="' + k + '"' + (S.picked[k] ? ' checked' : '') + '></label>';
      }).join('') + '</div><p class="note">These apps are made up for the demo. On your iPhone you pick your own.</p><button type="button" class="go" data-do="toReady">Next</button></div>';
    } else if (v === 'ready') {
      var val = S.value[S.plan];
      h = '<div class="app"><button type="button" class="back" data-do="toApps">Back</button><h2 class="label" tabindex="-1" style="font-size:15px">' + p.title + '</h2><div class="group"><p style="color:#000">' + whenText() + '</p><div><span>' + p.label + '<br><b>' + (S.plan === 'bedtime' ? val + (val === 1 ? ' hour' : ' hours') : mins(val)) + '</b></span><span class="step"><button type="button" data-do="less" aria-label="Less">−</button><button type="button" data-do="more" aria-label="More">+</button></span></div></div><div class="label">What gets blocked</div><div class="group">' + Object.keys(apps).filter(function (k) { return S.picked[k]; }).map(function (k) {
        return '<div>' + glyph(apps[k]) + apps[k].name + '</div>';
      }).join('') + '</div><p class="note">iPhone blocks whole apps, not just their Reels or Shorts.</p><button type="button" class="go" data-do="start">' + (S.plan === 'breaks' ? 'Start ' + mins(val) + ' of reels' : 'Start') + '</button></div>';
    } else if (v === 'home') {
      h = '<div class="springboard">' + Object.keys(apps).map(function (k) {
        var b = S.blocked && S.picked[k];
        return '<button type="button" class="' + (b ? 'blocked' : '') + '" data-do="open" data-k="' + k + '">' + glyph(apps[k]) + apps[k].name + (b ? '<span class="sr">, blocked</span>' : '') + '</button>';
      }).join('') + Object.keys(tools).map(function (k) {
        return '<button type="button" data-do="tool" data-k="' + k + '">' + glyph(tools[k]) + tools[k].name + '</button>';
      }).join('') + '<button type="button" data-do="cap"><span class="glyph" style="background:#4B45C6;box-shadow:0 0 0 2px #8B86FF">' + icons.logo + '</span>' + NAME + '</button><p class="nudge">' + (S.blocked ? 'Blocked apps go dark. Notes and Maps still open.' : 'Open an app you limited and scroll.') + '</p></div>';
    } else if (v === 'feed') {
      h = '<div class="feed" tabindex="0" role="region" aria-label="' + apps[S.open].name + ', a pretend feed">' + posts.concat(posts, posts).map(function (x, i) {
        return '<div class="post" style="background:' + x[0] + '"' + (i >= posts.length ? ' aria-hidden="true"' : '') + '><svg viewBox="0 0 100 100" aria-hidden="true">' + x[2] + '</svg><div><b>' + apps[S.open].name + '</b>' + x[1] + '</div><div class="side" aria-hidden="true">' + icons.heart + icons.chat + '</div></div>';
      }).join('') + '</div>';
    } else if (v === 'tool') {
      h = '<div class="app"><h2 tabindex="-1">' + tools[S.open].name + '</h2><p>Still open. ' + NAME + ' only blocks the apps you picked.</p><button type="button" class="go" data-do="home">Back to home screen</button></div>';
    } else if (v === 'status') {
      var st = status();
      h = '<div class="app"><h2 tabindex="-1" style="font-size:32px">' + NAME + '</h2><div class="state"><i style="background:' + st[0] + '">' + st[1] + '</i><span><b>' + st[2] + '</b><span id="stSub">' + st[3] + '</span></span></div><div class="label">' + p.title + '</div><div class="group"><p style="color:#000">' + (S.plan === 'breaks' ? mins(S.value.breaks) + ' of reels, then a 2 hr break.' : whenText()) + '</p></div><button type="button" class="go" data-do="home">Go to home screen</button></div>';
    } else if (v === 'shield') {
      var t = shieldText(apps[S.open].name);
      h = '<div class="shield">' + icons.glass + '<h2 tabindex="-1">' + t[0] + '</h2><p>' + t[1] + '</p><div class="btns"><button type="button" class="go" data-do="home">Close</button>' + (S.snoozesLeft ? '<button type="button" class="plain" data-do="snooze">5 more minutes (' + S.snoozesLeft + ' left)</button>' : '') + '</div></div>';
    }
    screen.innerHTML = h;
    if (focus) { var f = screen.querySelector('h2,.feed,button'); if (f) f.focus({ preventScroll: true }); }
    paint();
  }

  function status() {
    var red = '#FF3B30', orange = '#E87500', green = '#22A447';
    if (S.snoozed) return [orange, icons.glass, 'Snoozed', 'A few extra minutes, then your limits are back.'];
    if (!S.blocked) return [green, icons.play, 'Your apps are open', capLabel()];
    if (S.plan === 'evenings') return [red, icons.glass, 'Window used up', 'You used your time for 6:00 PM–9:00 PM.'];
    if (S.plan === 'dailyCap') return [red, icons.glass, 'Daily limit reached', 'Your apps open again at midnight.'];
    if (S.plan === 'bedtime') return [red, icons.bedtime, 'Past your cutoff', 'Open again ' + when((22 + S.value.bedtime) * 60)];
    return [orange, icons.breaks, 'On a break', 'Open again ' + when(S.breakEnds)];
  }

  function shieldText(app) {
    switch (S.plan) {
      case 'evenings': return ['That\'s your time for 6:00 PM–9:00 PM', 'You used the ' + mins(S.value.evenings) + ' your schedule allows in this window.'];
      case 'dailyCap': return ['You\'ve hit today\'s limit', 'That\'s your combined time across your reels apps. It resets at midnight.'];
      case 'bedtime': return ['Reels are done for now', 'You set a cutoff. ' + app + ' opens again ' + when((22 + S.value.bedtime) * 60) + '.'];
      default: return ['Break time', 'You used your watch time. ' + app + ' opens again ' + when(S.breakEnds) + '.'];
    }
  }

  function capLabel() {
    if (!S.started) return S.plan ? 'Ready when you are' : 'No limit yet';
    if (S.blocked) return 'Time\'s up';
    var n = Math.ceil(S.left);
    return S.plan === 'bedtime' ? n + ' min until 10:00 PM' : mins(n) + ' left';
  }

  // The bar above the phone, the clock, the Dynamic Island and the buttons.
  function paint() {
    $('clock').textContent = time(S.clock);
    $('capText').textContent = capLabel();
    var room = $('drop').offsetHeight - cap.offsetHeight;
    var used = !S.started ? 0 : S.blocked ? 1 : 0.88 * (1 - S.left / S.total);
    cap.classList.toggle('shut', S.blocked);
    cap.style.transform = 'translateY(' + room * used + 'px)';
    var timer = S.plan === 'breaks' && S.started && !S.snoozed;
    island.className = 'island' + (timer ? ' on' : '') + (timer && S.blocked ? ' rest' : '');
    island.innerHTML = timer ? '<span style="width:17px;display:grid">' + (S.blocked ? icons.breaks : icons.play) + '</span><span>' + (S.blocked ? time0(S.breakEnds - S.clock) : Math.ceil(S.left) + ':00') + '</span>' : '';
    $('skip').hidden = !S.started || S.blocked;
    $('again').hidden = !S.plan;
    var sub = $('stSub');
    if (sub && !S.blocked && !S.snoozed) sub.textContent = capLabel();
    $('hint').textContent = !S.started ? (S.plan ? 'Set it up, then tap Start.' : 'Pick a plan on the phone to start.')
      : S.blocked ? 'Tap Close and try to open it again.'
      : 'Time runs fast here. The bar is only on this page: on an iPhone, the block just arrives.';
  }
  function time0(m) { m = Math.max(0, Math.round(m)); return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) + ':00'; }

  function block() {
    S.left = 0; S.blocked = true; S.snoozed = false;
    S.clock = Math.round(S.clock);
    if (S.plan === 'bedtime') S.clock = 22 * 60;
    if (S.plan === 'breaks') S.breakEnds = S.breakEnds || S.clock + 120;
    if (S.view === 'home') S.open = S.open && apps[S.open] ? S.open : firstApp();
    if (S.view === 'feed' && !S.picked[S.open]) { render(); return announce(); }
    if (S.view === 'feed') S.view = 'shield';
    var hadFocus = screen.contains(document.activeElement);
    render(hadFocus);
    phone.classList.remove('thud'); void phone.offsetWidth; phone.classList.add('thud');
    announce();
  }
  function announce() { $('live').textContent = 'Time\'s up. ' + shieldText(apps[S.open] ? apps[S.open].name : 'Your app').join('. '); }
  function firstApp() { return Object.keys(apps).filter(function (k) { return S.picked[k]; })[0]; }

  var acts = {
    choose: function (k) { S.plan = k; S.clock = plans[k].clock; S.view = 'apps'; },
    toPlan: function () { S.view = 'plan'; S.plan = null; },
    toApps: function () { S.view = 'apps'; },
    toReady: function () { S.view = 'ready'; },
    less: function () { step(-1); },
    more: function () { step(1); },
    start: function () {
      var p = plans[S.plan];
      S.started = true;
      S.total = S.left = S.plan === 'bedtime' ? p.minutes : S.value[S.plan];
      S.rate = S.total / 16; // demo minutes per real second: every limit lasts about 16 seconds
      S.snoozesLeft = p.snoozes;
      S.view = 'home';
    },
    open: function (k) { S.open = k; S.view = S.blocked && S.picked[k] ? 'shield' : 'feed'; },
    tool: function (k) { S.open = k; S.view = 'tool'; },
    cap: function () { S.view = 'status'; },
    home: function () { S.view = 'home'; },
    snooze: function () { S.snoozesLeft--; S.blocked = false; S.snoozed = true; S.total = S.left = 5; S.rate = 0.8; S.view = 'feed'; }
  };
  function step(d) {
    var p = plans[S.plan];
    S.value[S.plan] = Math.min(p.max, Math.max(p.min, S.value[S.plan] + d * p.step));
  }

  screen.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]');
    if (!b) return;
    var act = b.dataset.do, top = screen.firstChild.scrollTop;
    acts[act](b.dataset.k);
    render(act !== 'less' && act !== 'more');
    if (act === 'less' || act === 'more') {
      screen.firstChild.scrollTop = top;
      screen.querySelector('[data-do=' + act + ']').focus({ preventScroll: true });
    }
  });
  screen.addEventListener('change', function (e) {
    var k = e.target.dataset.app;
    if (!k) return;
    S.picked[k] = e.target.checked;
    screen.querySelector('.go').disabled = !firstApp();
  });
  $('homebar').addEventListener('click', function () { if (S.started) { S.view = 'home'; render(true); } });
  $('skip').addEventListener('click', function () {
    if (S.view !== 'feed' || !S.picked[S.open]) { S.open = firstApp(); S.view = 'feed'; }
    S.clock += S.left;
    block();
    $('again').focus({ preventScroll: true });
  });
  $('again').addEventListener('click', function () { reset(); render(true); });
  document.querySelectorAll('[data-plan]').forEach(function (b) {
    b.addEventListener('click', function () {
      reset(); acts.choose(b.dataset.plan); S.view = 'ready'; render(true);
      phone.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    });
  });

  var last = 0;
  function tick(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (S.started && !S.blocked) {
      // Minutes are only used up in a limited app; bedtime and breaks follow the clock.
      var watching = S.view === 'feed' && S.picked[S.open];
      if (watching || S.plan === 'bedtime' || S.plan === 'breaks') {
        S.left -= dt * S.rate; S.clock += dt * S.rate;
        if (S.left <= 0) block(); else paint();
      }
    }
    requestAnimationFrame(tick);
  }
  reset(); render();
  requestAnimationFrame(tick);
})();
