/* Nithan — Learn Thai through illustrated stories. No build step, no account; progress stays on this device. */
(function () {
  "use strict";
  const W = window.NITHAN_WORDS;
  const STORIES = window.NITHAN_STORIES;
  const LEVELS = window.NITHAN_LEVELS;
  const TONE_NAME = { M: "Mid", L: "Low", F: "Falling", H: "High", R: "Rising" };
  const DAY = 86400000;
  const BOX_DAYS = [0, 1, 3, 7, 16, 35];
  const days = (n) => (n === 1 ? "1 day" : n + " days");
  const DAILY_GOAL = 20; // sentences or cards per day

  /* ---------- storage ---------- */
  const KEY = "nithan.v1";
  const defaults = () => ({
    settings: { rom: true, trans: "tap", tones: true, gaps: true, rate: 0.9, font: "looped", theme: "auto", unlockAll: false, listen: false },
    progress: {}, // id -> { page, done, best }
    met: {}, // word -> timestamp first met
    cards: {}, // word -> { box, due }
    streak: { count: 0, last: "" },
    today: { date: "", n: 0 },
  });
  let S = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      S = Object.assign(defaults(), d);
      S.settings = Object.assign(defaults().settings, d.settings || {});
    }
  } catch (e) { /* storage unavailable: run in memory */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  const todayStr = (t = Date.now()) => new Date(t).toLocaleDateString("en-CA");
  function bumpActivity(n = 1) {
    const t = todayStr();
    if (S.today.date !== t) S.today = { date: t, n: 0 };
    S.today.n += n;
    if (S.streak.last !== t) {
      const y = todayStr(Date.now() - DAY);
      S.streak.count = S.streak.last === y ? S.streak.count + 1 : 1;
      S.streak.last = t;
    }
    save();
  }
  function streakNow() {
    const t = todayStr(), y = todayStr(Date.now() - DAY);
    return S.streak.last === t || S.streak.last === y ? S.streak.count : 0;
  }

  /* ---------- helpers ---------- */
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const toks = (s) => s.split(" ");
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function applyLook() {
    const r = document.documentElement;
    r.classList.toggle("modern-font", S.settings.font === "modern");
    if (S.settings.theme === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", S.settings.theme);
  }

  /* where each word first appears, for context sentences */
  const CONTEXT = {};
  STORIES.forEach((st) => st.pages.forEach((p) => p.s.forEach(([th, en]) => toks(th).forEach((w) => {
    if (!CONTEXT[w]) CONTEXT[w] = { th, en, story: st };
    CONTEXT[w].count = (CONTEXT[w].count || 0) + 1;
  }))));
  const storyWords = (st) => [...new Set(st.pages.flatMap((p) => p.s.flatMap(([th]) => toks(th))))].filter((w) => W[w]);

  /* ---------- speech ---------- */
  let voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices();
    voice = vs.find((v) => /^th(-|_|$)/i.test(v.lang) && /premium|enhanced|google/i.test(v.name)) || vs.find((v) => /^th/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  let warned = false;
  function speak(text, { slow = false, onend } = {}) {
    if (!("speechSynthesis" in window)) { toast("Audio isn't supported in this browser"); onend && onend(); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/ /g, ""));
    u.lang = "th-TH";
    if (voice) u.voice = voice;
    else if (!warned) { warned = true; toast("No Thai voice found — install one in your device's speech settings"); }
    u.rate = slow ? 0.55 : S.settings.rate;
    u.onend = u.onerror = () => onend && onend();
    speechSynthesis.speak(u);
  }

  /* ---------- illustration ---------- */
  const SCENES = {
    morning: { sky: ["#ffe4a8", "#bfe6ff"], ground: "#9ed07a", sun: [82, 16, "#ffd23f"] },
    noon: { sky: ["#7fd0ff", "#d6f1ff"], ground: "#f0c27b", sun: [80, 16, "#ffd23f"] },
    market: { sky: ["#ffd9a8", "#fff1dc"], ground: "#d9b38c", flags: true },
    evening: { sky: ["#ff9a76", "#ffd3a5"], ground: "#c79a6b", sun: [16, 46, "#ffef9e"] },
    forest: { sky: ["#c8f0d8", "#effbf2"], ground: "#5fae5a", hills: "#86c77d" },
    meadow: { sky: ["#bfe9ff", "#eef9ff"], ground: "#8bd16b", hills: "#a8de8c", sun: [84, 14, "#ffd23f"] },
    garden: { sky: ["#c9ecff", "#f0faff"], ground: "#7cc463", hills: "#a3d98e" },
    river: { sky: ["#c9ecff", "#eef9ff"], ground: "#7cc463", water: "#4aa8e0" },
    night: { sky: ["#1d2b53", "#41507f"], ground: "#2e4a3a", stars: true, moon: [78, 16] },
    riverNight: { sky: ["#1d2b53", "#3b4a7a"], ground: "#24324f", water: "#2c4a7c", stars: true, moon: [80, 14] },
    beach: { sky: ["#8fd3ff", "#e3f6ff"], sea: "#2fa4d8", ground: "#f3dca2", sun: [84, 14, "#ffd23f"] },
    sunset: { sky: ["#ff7e5f", "#feb47b"], sea: "#3a6ea5", ground: "#e8c48a", sun: [50, 44, "#ffe08a"] },
    rain: { sky: ["#8a9bb0", "#c5d0dc"], ground: "#6f8f6a", rain: true },
    kitchen: { wall: "#fff1dc", ground: "#c98b5a", tiles: true },
    cafe: { wall: "#f3e3cf", ground: "#a9744f", window: true },
    home: { wall: "#fdebd3", ground: "#c9a27e", window: true },
    city: { sky: ["#bde0ff", "#eef6ff"], ground: "#9aa0a6", city: true },
    street: { sky: ["#9fd6ff", "#e6f5ff"], ground: "#a3a8ad", city: true, drops: true },
    temple: { sky: ["#ffd27a", "#fff0c8"], ground: "#e0b96a" },
    mountain: { sky: ["#cfe3f2", "#f2f7fb"], ground: "#5d9b62", mountains: ["#9db8c9", "#7aa58a"] },
    dawn: { sky: ["#ffb88c", "#ffe6c7"], ground: "#6f9b68", mountains: ["#c99b8f", "#8aa07a"] },
  };
  let gid = 0;
  function illus(sceneName, art, { compact = false } = {}) {
    const sc = SCENES[sceneName] || SCENES.morning;
    const id = "g" + gid++;
    let s = `<svg viewBox="0 0 100 ${compact ? 62 : 75}" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sky ? sc.sky[0] : sc.wall}"/><stop offset="1" stop-color="${sc.sky ? sc.sky[1] : sc.wall}"/></linearGradient></defs>`;
    s += `<rect width="100" height="75" fill="url(#${id})"/>`;
    if (sc.stars) for (let i = 0; i < 18; i++) s += `<circle cx="${(i * 37) % 100}" cy="${(i * 13) % 40 + 3}" r="${i % 3 ? 0.4 : 0.7}" fill="#fff" opacity=".8"/>`;
    if (sc.moon) s += `<circle cx="${sc.moon[0]}" cy="${sc.moon[1]}" r="6" fill="#fff6d5"/><circle cx="${sc.moon[0]}" cy="${sc.moon[1]}" r="9" fill="#fff6d5" opacity=".15"/>`;
    if (sc.sun) s += `<circle cx="${sc.sun[0]}" cy="${sc.sun[1]}" r="10" fill="${sc.sun[2]}" opacity=".25"/><circle cx="${sc.sun[0]}" cy="${sc.sun[1]}" r="6.5" fill="${sc.sun[2]}"/>`;
    if (sc.mountains) s += `<path d="M0 52 L18 26 L34 44 L52 20 L72 42 L88 28 L100 40 V75 H0Z" fill="${sc.mountains[0]}"/><path d="M0 58 L22 40 L44 56 L66 36 L100 54 V75 H0Z" fill="${sc.mountains[1]}"/>`;
    if (sc.hills) s += `<ellipse cx="20" cy="58" rx="40" ry="16" fill="${sc.hills}"/><ellipse cx="85" cy="60" rx="38" ry="14" fill="${sc.hills}"/>`;
    if (sc.city) for (let i = 0; i < 8; i++) { const h = 16 + ((i * 29) % 22), x = i * 13 - 2; s += `<rect x="${x}" y="${56 - h}" width="11" height="${h + 4}" rx="1" fill="#8fa9c4" opacity="${0.55 + (i % 3) * 0.12}"/>`; for (let j = 0; j < h / 6 - 1; j++) s += `<rect x="${x + 2.5}" y="${58 - h + 3 + j * 6}" width="2" height="2" fill="#fff" opacity=".6"/><rect x="${x + 6.5}" y="${58 - h + 3 + j * 6}" width="2" height="2" fill="#fff" opacity=".6"/>`; }
    if (sc.window) s += `<rect x="62" y="10" width="26" height="22" rx="2" fill="#bfe6ff" stroke="#fff" stroke-width="1.5"/><line x1="75" y1="10" x2="75" y2="32" stroke="#fff" stroke-width="1.2"/><line x1="62" y1="21" x2="88" y2="21" stroke="#fff" stroke-width="1.2"/>`;
    if (sc.tiles) for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) s += `<rect x="${i * 10 + 0.5}" y="${30 + j * 7}" width="9" height="6" fill="#fff" opacity=".45"/>`;
    if (sc.flags) { s += `<path d="M0 8 Q50 22 100 8" stroke="#8a5a3c" stroke-width=".4" fill="none"/>`; ["#e84a5f", "#ffd23f", "#3fb0ac", "#7b5ea7", "#ff8a3d"].forEach((c, i) => { for (let k = 0; k < 2; k++) { const x = 6 + (i + k * 5) * 9.5; const y = 8 + 14 * Math.sin((x / 100) * Math.PI) * 0.95; s += `<path d="M${x - 3} ${y} L${x + 3} ${y} L${x} ${y + 5}Z" fill="${c}"/>`; } }); }
    const gy = sc.sea || sc.water ? 60 : 58;
    if (sc.sea) s += `<rect y="44" width="100" height="18" fill="${sc.sea}"/><path d="M0 48 q5 -2 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#fff" stroke-width=".5" fill="none" opacity=".6"/>`;
    s += `<rect y="${gy}" width="100" height="${75 - gy}" fill="${sc.ground}"/>`;
    if (sc.water) s += `<path d="M0 66 Q25 62 50 66 T100 66 V75 H0Z" fill="${sc.water}"/><path d="M8 70 h10 M40 71 h14 M72 69 h12" stroke="#fff" stroke-width=".5" opacity=".6"/>`;
    if (sc.rain) for (let i = 0; i < 26; i++) s += `<line x1="${(i * 41) % 100}" y1="${(i * 17) % 60}" x2="${((i * 41) % 100) - 1.5}" y2="${((i * 17) % 60) + 5}" stroke="#eaf2ff" stroke-width=".5" opacity=".8"/>`;
    if (sc.drops) for (let i = 0; i < 12; i++) s += `<circle cx="${(i * 31) % 100}" cy="${(i * 23) % 55 + 5}" r=".8" fill="#4aa8e0" opacity=".7"/>`;
    if (sc.sky && !sc.stars && !sc.rain && !sc.city) s += `<g fill="#fff" opacity=".75"><ellipse cx="22" cy="14" rx="9" ry="3.2"/><ellipse cx="27" cy="12" rx="5" ry="3.4"/><ellipse cx="58" cy="22" rx="7" ry="2.4"/><ellipse cx="62" cy="20.5" rx="4" ry="2.6"/></g>`;
    (art || []).forEach(([e, x, y, size, flip]) => {
      const H = compact ? 62 : 75; const yy = Math.min(y * (compact ? 0.66 : 0.8), H - size * 0.55);
      const foot = yy + size * 0.42;
      if (foot > gy - 4 && size >= 10) s += `<ellipse cx="${x}" cy="${foot}" rx="${size * 0.32}" ry="${size * 0.06}" fill="#000" opacity=".13"/>`;
      s += `<text x="${flip ? -x : x}" y="${yy}" font-size="${size}" text-anchor="middle" dominant-baseline="central"${flip ? ' transform="scale(-1,1)"' : ""} style="font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${e}</text>`;
    });
    return s + "</svg>";
  }

  function toneSVG(code, w = 56, h = 34) {
    const paths = { M: "M6 17 L50 17", L: "M6 21 L50 26", F: "M6 14 Q24 4 50 28", H: "M6 13 Q30 14 50 5", R: "M6 20 Q22 32 50 6" };
    return `<svg width="${w}" height="${h}" viewBox="0 0 56 34" aria-hidden="true"><rect x="1" y="1" width="54" height="32" rx="8" fill="none" stroke="currentColor" opacity=".15"/><path d="${paths[code]}" stroke="var(--t-${code})" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  }


  /* ---------- icons ---------- */
  const I = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    cards: '<rect x="3" y="7" width="13" height="14" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V17"/>',
    wave: '<path d="M2 13c2-6 4.5-6 6.5 0s4.5 6 6.5 0 4.5-6 7-1"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    play: '<path d="M8 5.2v13.6L19 12z"/>',
    vol: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    flame: '<path d="M12 2c1.2 4 6 6.2 6 12a6 6 0 0 1-12 0c0-3 1.8-5 3-6 .2 2 1 3 2.2 3.2C11 8 10.6 5.6 12 2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    ear: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="7" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.8"/>',
    pen: '<path d="M4 20l4.2-1L19.5 7.7a2.1 2.1 0 0 0-3-3L5.2 15.8z"/><path d="M14.5 6.5l3 3"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4h-4z"/>',
    puzzle: '<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-1a2 2 0 1 0 0 4h1v4h-4v-1a2 2 0 1 0-4 0v1H6v-4h1a2 2 0 1 0 0-4H6V6h4z"/>',
  };
  const FILL = { play: 1, flame: 1, star: 1 };
  const ic = (n, cls = "") => `<svg class="ico${FILL[n] ? " fill" : ""}${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const thTone = (d) => d.syl.map((s) => `<span class="tone-${s.tone}">${esc(s.th)}</span>`).join("");

  /* ---------- word rendering ---------- */
  function wordHTML(w, i) {
    const d = W[w];
    if (!d) return `<span class="w"><span class="wt">${esc(w)}</span></span>`;
    const isNew = !S.met[w];
    return `<button class="w${isNew ? " new" : ""}" data-w="${esc(w)}" data-i="${i}" aria-label="${esc(d.rom)}: ${esc(d.en)}"><span class="wt">${thTone(d)}</span>${S.settings.rom ? `<span class="wr">${esc(d.rom)}</span>` : ""}</button>`;
  }

  /* ---------- sheet ---------- */
  function openSheet(html, onMount) {
    const root = $("#sheet-root");
    root.innerHTML = `<div class="backdrop"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
    const bd = root.firstChild;
    bd.addEventListener("click", (e) => { if (e.target === bd) closeSheet(); });
    onMount && onMount($(".sheet", root));
  }
  function closeSheet() { $("#sheet-root").innerHTML = ""; document.querySelectorAll(".w.sel").forEach((x) => x.classList.remove("sel")); }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

  function ctxHTML(w, withStory = true) {
    const ctx = CONTEXT[w]; if (!ctx) return "";
    return `<div class="ctx"><div class="lbl">In context${withStory ? ` · ${esc(ctx.story.en)}` : ""}</div><div class="c-th">${toks(ctx.th).map((t) => (t === w ? `<mark>${esc(t)}</mark>` : esc(t))).join("")}</div><div class="c-en">${esc(ctx.en)}</div></div>`;
  }

  function wordSheet(w) {
    const d = W[w]; if (!d) return;
    const ctx = CONTEXT[w];
    const saveBtn = () => S.cards[w] ? `<button class="pill ok" data-a="save">${ic("check")} In your review deck</button>` : `<button class="pill" data-a="save">${ic("plus")} Add to review</button>`;
    openSheet(`
      <div class="wh"><div><div class="big-th">${thTone(d)}</div><div class="big-rom">${esc(d.rom)}</div></div>
      <button class="sound-btn" data-a="play" aria-label="Listen">${ic("vol")}</button></div>
      <div class="meaning">${esc(d.en)}</div>
      <div class="sylls">${d.syl.map((s) => `<div class="syl"><div class="s-th tone-${s.tone}">${esc(s.th)}</div>${toneSVG(s.tone, 46, 26)}<div class="s-tone tone-${s.tone}">${TONE_NAME[s.tone]} · ${esc(s.rom)}</div></div>`).join("")}</div>
      <div class="actions"><button class="pill" data-a="slow">${ic("play")} Slowly</button><span id="savewrap">${saveBtn()}</span></div>
      ${ctxHTML(w)}${ctx ? `<p class="note" style="margin:10px 2px 0">Appears ${ctx.count} time${ctx.count > 1 ? "s" : ""} across the stories.</p>` : ""}`, (el) => {
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-a]"); if (!a) return;
        if (a.dataset.a === "play") speak(w);
        if (a.dataset.a === "slow") speak(w, { slow: true });
        if (a.dataset.a === "save") {
          if (S.cards[w]) delete S.cards[w];
          else { S.cards[w] = { box: 0, due: Date.now() }; toast("Added to your review deck"); }
          save(); $("#savewrap", el).innerHTML = saveBtn(); if (!overlay) render();
        }
      });
    });
    speak(w);
  }

  /* ---------- routing ---------- */
  let tab = "stories";
  let sub = { words: "review", abc: "cons", consFilter: "all" };
  let overlay = null;

  function render() {
    applyLook();
    const app = $("#app");
    const views = { stories: viewStories, words: viewWords, abc: viewAlphabet, tones: viewTones };
    app.innerHTML = views[tab]() + navHTML();
    app.onclick = onAppClick;
    const inp = $("#search"); if (inp) { inp.oninput = () => { sub.q = inp.value; const l = $("#wordlist"); if (l) l.innerHTML = wordListHTML(); }; }
  }
  function dueCards() { const n = Date.now(); return Object.keys(S.cards).filter((w) => S.cards[w].due <= n); }
  function navHTML() {
    const due = dueCards().length;
    const b = (id, icon, l) => `<button class="${tab === id ? "on" : ""}" data-tab="${id}" aria-label="${l}">${icon}${l}${id === "words" && due ? `<span class="dot">${due}</span>` : ""}</button>`;
    return `<nav class="nav"><div class="inner">${b("stories", ic("book"), "Stories")}${b("words", ic("cards"), "Review")}${b("abc", '<span class="glyph">ก</span>', "Alphabet")}${b("tones", ic("wave"), "Tones")}</div></nav>`;
  }
  function topHTML(title, subtitle) {
    return `<header class="bar-top pad"><div class="grow"><h1>${title}</h1><div class="sub">${subtitle}</div></div><span class="streak" title="Days in a row">${ic("flame")} ${streakNow()}</span><button class="round" data-act="settings" aria-label="Settings">${ic("sliders")}</button></header>`;
  }

  function onAppClick(e) {
    const t = e.target.closest("[data-tab],[data-act],[data-story],[data-w],[data-cons],[data-vow],[data-num],[data-tone],[data-filter],[data-sub],[data-say]");
    if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if (t.dataset.sub) { const [k, v] = t.dataset.sub.split(":"); sub[k] = v; render(); return; }
    if (t.dataset.filter) { sub.consFilter = t.dataset.filter; render(); return; }
    if (t.dataset.story) { const st = STORIES.find((x) => x.id === t.dataset.story); if (isLocked(st)) { toast(`Finish a ${LEVELS[st.level - 1]} story to unlock this one`); return; } openReader(st); return; }
    if (t.dataset.w) { wordSheet(t.dataset.w); return; }
    if (t.dataset.cons) { consSheet(window.NITHAN_CONSONANTS[+t.dataset.cons]); return; }
    if (t.dataset.vow) { const v = window.NITHAN_VOWELS[+t.dataset.vow]; speak(v.sample); toast(`${v.form} · ${v.rom} · ${v.len} vowel`); return; }
    if (t.dataset.num) { const n = window.NITHAN_NUMERALS[+t.dataset.num]; speak(n[2]); toast(`${n[0]} = ${n[1]} · ${n[2]} (${n[3]})`); return; }
    if (t.dataset.tone) { const tn = window.NITHAN_TONES.find((x) => x.code === t.dataset.tone); speak(tn.ex[0]); return; }
    if (t.dataset.say) { speak(t.dataset.say, { slow: t.dataset.slow === "1" }); return; }
    const a = t.dataset.act;
    if (a === "settings") settingsSheet();
    if (a === "review") startReview();
    if (a === "addall") { Object.keys(S.met).forEach((w) => { if (!S.cards[w] && W[w]) S.cards[w] = { box: 0, due: Date.now() }; }); save(); render(); toast("Every word you've met is in your deck"); }
    if (a === "tonegame") toneGame();
    if (a === "continue") { const st = continueStory(); if (st) openReader(st); }
  }

  /* ---------- Stories tab ---------- */
  function isLocked(st) {
    if (S.settings.unlockAll || st.level === 1) return false;
    return !STORIES.some((x) => x.level === st.level - 1 && S.progress[x.id] && S.progress[x.id].done);
  }
  function continueStory() {
    const started = STORIES.filter((s) => S.progress[s.id] && !S.progress[s.id].done && S.progress[s.id].page > 0 && !isLocked(s));
    if (started.length) return started[0];
    return STORIES.find((s) => !(S.progress[s.id] && S.progress[s.id].done) && !isLocked(s)) || STORIES[0];
  }
  function ringSVG(frac) {
    const r = 33, c = 2 * Math.PI * r;
    return `<svg width="78" height="78" viewBox="0 0 78 78" aria-hidden="true"><circle cx="39" cy="39" r="${r}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="7"/><circle cx="39" cy="39" r="${r}" fill="none" stroke="#f5b847" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, frac))}"/></svg>`;
  }
  const WORDS_OF_DAY = ["สวัสดี", "อร่อย", "สนุก", "ความสุข", "ขอบคุณ", "ดีใจ", "สวย", "เพื่อน", "ทะเล", "ช้าง", "ภาษาไทย", "ใจ"].filter((w) => W[w]);
  function viewStories() {
    const met = Object.keys(S.met).length;
    const done = STORIES.filter((s) => S.progress[s.id] && S.progress[s.id].done).length;
    const st = continueStory();
    const p = S.progress[st.id] || { page: 0 };
    const pct = Math.round((p.page / st.pages.length) * 100);
    const goal = S.today.date === todayStr() ? S.today.n : 0;
    const wod = W[WORDS_OF_DAY[Math.floor(Date.now() / DAY) % WORDS_OF_DAY.length]];
    let h = topHTML("Nithan", "Learn Thai through stories");
    h += `<section class="hero"><div class="h-in"><div><div class="rom">WORD OF THE DAY</div><button class="word" data-w="${esc(wod.th)}" style="color:#f5b847">${esc(wod.th)}</button><div class="rom">${esc(wod.rom)} · ${esc(wod.en)}</div><p>Read short illustrated stories. Tap any word to hear it and see its tone.</p></div>
      <div class="ring">${ringSVG(goal / DAILY_GOAL)}<div class="rv"><div>${Math.min(goal, DAILY_GOAL)}<small>of ${DAILY_GOAL}</small></div></div></div></div><div class="weave"></div></section>`;
    h += `<div class="pad"><div class="head"><h2>${p.page ? "Continue reading" : "Up next"}</h2></div>
      <button class="cont" data-act="continue"><div class="cover">${coverSVG(st)}</div>
      <div style="min-width:0"><div class="k">${LEVELS[st.level]} · ${st.pages.length} pages</div><div class="t">${esc(st.title.replace(/ /g, ""))}</div><div class="e">${esc(st.en)}</div>
      ${p.page ? `<div class="prog"><i style="width:${pct}%"></i></div>` : ""}<span class="go">${p.page ? "Continue" : "Start reading"} ${ic("next")}</span></div></button>
      <div class="figures"><div><b>${done}<span style="font-size:14px;color:var(--muted)">/${STORIES.length}</span></b><span>stories read</span></div><div><b>${met}</b><span>words met</span></div><div><b>${dueCards().length}</b><span>cards due</span></div></div></div>`;
    [1, 2, 3].forEach((lv) => {
      const list = STORIES.filter((s) => s.level === lv);
      const fin = list.filter((s) => S.progress[s.id] && S.progress[s.id].done).length;
      h += `<div class="pad head"><h2>${LEVELS[lv]}</h2><span class="meta">Level ${lv}</span><span class="grow"></span><span class="meta">${fin}/${list.length} read</span></div><div class="shelf">`;
      list.forEach((s) => {
        const pr = S.progress[s.id];
        const lock = isLocked(s);
        const tag = pr && pr.done ? `<span class="tag done">${ic("star")}${ic("star").repeat((pr.best || 1) - 1)}</span>` : pr && pr.page ? `<span class="tag">${pr.page}/${s.pages.length}</span>` : `<span class="tag">${s.pages.length} pages</span>`;
        h += `<button class="book" data-story="${s.id}" aria-label="${esc(s.en)}${lock ? " (locked)" : ""}"><div class="cover">${coverSVG(s)}${lock ? `<div class="locked">${ic("lock")}</div>` : tag}</div><div class="t">${esc(s.title.replace(/ /g, ""))}</div><div class="e">${esc(s.en)}</div></button>`;
      });
      h += `</div>`;
    });
    h += `<p class="legend-line pad">Every sentence is split into words by hand, since written Thai has no spaces.<br>Syllables are colored by tone: <span class="tone-M">mid</span> · <span class="tone-L">low</span> · <span class="tone-F">falling</span> · <span class="tone-H">high</span> · <span class="tone-R">rising</span></p>`;
    return h;
  }
  function coverSVG(st) {
    return illus(st.scene, [[st.cover, 50, 58, 26]]).replace("<svg ", '<svg style="width:100%;height:100%" ');
  }

  /* ---------- Reader ---------- */
  function mountOverlay() {
    const el = document.createElement("div"); el.className = "screen"; document.body.appendChild(el);
    document.body.style.overflow = "hidden"; overlay = el; return el;
  }
  function closeOverlay() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (overlay) overlay.remove();
    overlay = null; document.body.style.overflow = ""; closeSheet(); render();
  }
  function openReader(st) {
    const pr = S.progress[st.id] || (S.progress[st.id] = { page: 0, done: false, best: 0 });
    let page = pr.done ? 0 : Math.min(pr.page, st.pages.length - 1);
    const el = mountOverlay();
    const revealed = new Set(), heard = new Set();

    function draw() {
      const p = st.pages[page];
      const s = S.settings;
      let h = `<div class="wrap"><div class="stop pad"><button class="round" data-r="close" aria-label="Close story">${ic("close")}</button><div class="prog"><i style="width:${((page + 1) / st.pages.length) * 100}%"></i></div><span class="count">${page + 1}/${st.pages.length}</span><button class="round" data-r="settings" aria-label="Reading settings" style="font-weight:800">Aa</button></div>`;
      h += `<div class="scene">${illus(p.scene, p.art)}</div><div class="page-sheet${s.tones ? "" : " no-tones"}">`;
      p.s.forEach(([th, en], i) => {
        const key = page + ":" + i;
        const hid = s.trans === "tap" && !revealed.has(key);
        const veiled = s.listen && !heard.has(key);
        h += `<div class="sent${veiled ? " veiled" : ""}" data-si="${i}"><div class="row1"><div class="words${s.gaps ? " gaps" : ""}">${toks(th).map(wordHTML).join("")}</div>
          <div class="audio"><button class="ab" data-r="say" data-i="${i}" aria-label="Play sentence">${ic("play")}</button><button class="ab slow" data-r="slow" data-i="${i}" aria-label="Play slowly">½×</button></div></div>`;
        if (s.trans !== "hide") h += hid ? `<button class="tr hidden" data-r="reveal" data-i="${i}">${ic("eye")} Show translation</button>` : `<div class="tr">${esc(en)}</div>`;
        h += `</div>`;
      });
      h += `<button class="readall" data-r="readall">${ic("vol")} Read the page aloud</button></div></div>`;
      h += `<div class="sfoot"><div class="inner"><button class="btn" data-r="prev" ${page === 0 ? "disabled" : ""} aria-label="Previous page">${ic("back")}</button><button class="btn primary" data-r="next">${page === st.pages.length - 1 ? "Finish and take the quiz" : "Next page"} ${ic("next")}</button></div></div>`;
      el.innerHTML = h;
      el.scrollTop = 0;
      const t = Date.now();
      let newly = 0;
      p.s.forEach(([th]) => toks(th).forEach((w) => { if (W[w] && !S.met[w]) { S.met[w] = t; newly++; } }));
      pr.page = Math.max(pr.page, page);
      if (!pr.seen) pr.seen = {};
      if (!pr.seen[page]) { pr.seen[page] = 1; bumpActivity(p.s.length); } else save();
      if (newly) toast(`${newly} new word${newly > 1 ? "s" : ""} on this page`);
    }
    function mark(i, on) { const x = el.querySelectorAll(".sent")[i]; if (x) { x.classList.toggle("speaking", on); if (on) { heard.add(page + ":" + i); x.classList.remove("veiled"); } } }
    function sayAll(i = 0) {
      const p = st.pages[page];
      el.querySelectorAll(".sent").forEach((x) => x.classList.remove("speaking"));
      if (i >= p.s.length) return;
      mark(i, true);
      speak(p.s[i][0], { onend: () => setTimeout(() => { if (overlay === el) sayAll(i + 1); }, 350) });
    }
    el.addEventListener("click", (e) => {
      const sentEl = e.target.closest(".sent.veiled");
      if (sentEl && !e.target.closest("[data-r]")) { heard.add(page + ":" + sentEl.dataset.si); sentEl.classList.remove("veiled"); return; }
      const w = e.target.closest("[data-w]");
      if (w) { w.classList.add("sel"); wordSheet(w.dataset.w); return; }
      const b = e.target.closest("[data-r]"); if (!b) return;
      const r = b.dataset.r, i = +b.dataset.i, p = st.pages[page];
      if (r === "close") closeOverlay();
      if (r === "settings") settingsSheet(draw);
      if (r === "reveal") { revealed.add(page + ":" + i); b.outerHTML = `<div class="tr">${esc(p.s[i][1])}</div>`; }
      if (r === "say" || r === "slow") {
        el.querySelectorAll(".sent").forEach((x) => x.classList.remove("speaking")); mark(i, true);
        speak(p.s[i][0], { slow: r === "slow", onend: () => mark(i, false) });
      }
      if (r === "readall") sayAll(0);
      if (r === "prev" && page > 0) { if ("speechSynthesis" in window) speechSynthesis.cancel(); page--; draw(); }
      if (r === "next") {
        if ("speechSynthesis" in window) speechSynthesis.cancel();
        if (page < st.pages.length - 1) { page++; draw(); }
        else { el.remove(); overlay = null; startQuiz(st); }
      }
    });
    draw();
  }

  /* ---------- Quiz ---------- */
  const PARTICLES = ["ค่ะ", "คะ", "ครับ", "นะ", "ไหม", "ว่า", "ก็", "ที่", "แล้ว", "จะ", "และ"];
  function startQuiz(st) {
    const el = mountOverlay();
    const pool = storyWords(st);
    const content = pool.filter((w) => !PARTICLES.includes(w));
    const vocab = shuffle(content).slice(0, 5).map((w, i) => {
      const distract = shuffle(Object.keys(W).filter((x) => x !== w && W[x].en !== W[w].en)).slice(0, 3);
      return { w, type: ["en2th", "th2en", "listen"][i % 3], opts: shuffle([w, ...distract]) };
    });
    const sents = shuffle(st.pages.flatMap((p) => p.s).filter(([th]) => { const n = toks(th).length; return n >= 3 && n <= 7; })).slice(0, 2);
    const builds = sents.map(([th, en]) => ({ type: "build", th, en, tiles: shuffle(toks(th).map((t, k) => ({ t, k }))) }));
    const qs = [...vocab.slice(0, 3), builds[0], ...vocab.slice(3), builds[1]].filter(Boolean);
    let qi = 0, score = 0, answer = [];
    function head() { return `<div class="stop pad"><button class="round" data-q="close" aria-label="Close quiz">${ic("close")}</button><div class="prog"><i style="width:${(qi / qs.length) * 100}%"></i></div><span class="count">${qi + 1}/${qs.length}</span></div>`; }
    function draw() {
      if (qi >= qs.length) return finish();
      const q = qs[qi];
      if (q.type === "build") return drawBuild(q);
      const d = W[q.w];
      let prompt;
      if (q.type === "th2en") prompt = `<div class="q-lbl">What does this mean?</div><div class="q-big">${esc(d.th)}</div><button class="pill" data-q="play">${ic("vol")} ${esc(d.rom)}</button>`;
      else if (q.type === "en2th") prompt = `<div class="q-lbl">How do you say</div><div class="q-en">${esc(d.en)}</div>`;
      else prompt = `<div class="q-lbl">Listen and choose the word</div><button class="sound-btn" data-q="play" aria-label="Play again" style="width:76px;height:76px">${ic("vol")}</button>`;
      const opts = q.opts.map((o) => q.type === "th2en" ? `<button class="opt" data-o="${esc(o)}">${esc(W[o].en)}</button>` : `<button class="opt th" data-o="${esc(o)}">${esc(o)}</button>`).join("");
      el.innerHTML = `<div class="wrap">${head()}<div class="pad"><div class="q-prompt">${prompt}</div><div class="opts${q.type === "th2en" ? "" : " two"}">${opts}</div></div></div>`;
      if (q.type !== "en2th") speak(q.w);
    }
    function drawBuild(q, result) {
      const used = new Set(answer.map((a) => a.k));
      el.innerHTML = `<div class="wrap">${head()}<div class="pad"><div class="q-prompt"><div class="q-lbl">Build the sentence</div><div class="q-en" style="font-size:22px">${esc(q.en)}</div></div>
        <div class="build-ans${result ? " " + result : ""}">${answer.map((a, i) => `<button class="tile-w" data-rm="${i}">${esc(a.t)}</button>`).join("") || '<span class="note">Tap the words below in order</span>'}</div>
        <div class="build-bank">${q.tiles.map((x) => `<button class="tile-w${used.has(x.k) ? " used" : ""}" data-add="${x.k}" ${used.has(x.k) ? "disabled" : ""}>${esc(x.t)}</button>`).join("")}</div>
        ${result === "wrong" ? `<div class="ctx" style="margin-top:14px"><div class="lbl">Correct order</div><div class="c-th">${esc(q.th.replace(/ /g, ""))}</div></div>` : ""}
        <div style="margin-top:18px">${result ? `<button class="btn primary block" data-q="nextq">Continue ${ic("next")}</button>` : `<button class="btn primary block" data-q="check" ${answer.length === q.tiles.length ? "" : "disabled"}>Check</button>`}</div></div></div>`;
    }
    function finish() {
      const stars = score >= qs.length ? 3 : score >= qs.length - 2 ? 2 : 1;
      const pr = S.progress[st.id];
      const first = !pr.done;
      pr.done = true; pr.page = 0; pr.best = Math.max(pr.best || 0, stars);
      bumpActivity(0);
      el.innerHTML = `<div class="wrap pad"><div class="done"><div class="medal">${ic("trophy")}</div><h2>Story complete</h2>
        <div class="stars">${[0, 1, 2].map((i) => ic("star", i < stars ? "" : "off")).join("")}</div>
        <p class="note">${score} of ${qs.length} correct in “${esc(st.en)}”. This story has ${pool.length} words; add them to your review deck so they stick.</p>
        <div class="stack"><button class="btn primary" data-q="addwords">${ic("plus")} Add story words to review</button>
          <button class="btn" data-q="again">${ic("replay")} Read again</button>
          <button class="btn" data-q="close">Back to stories</button></div>
        ${first && STORIES.some((x) => x.level === st.level + 1) && !S.settings.unlockAll ? `<p class="note">${LEVELS[st.level + 1]} stories are now unlocked.</p>` : ""}</div></div>`;
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-q],[data-o],[data-add],[data-rm]"); if (!b) return;
      const q = qs[qi];
      if (b.dataset.q === "close") return closeOverlay();
      if (b.dataset.q === "play") return speak(q.w);
      if (b.dataset.q === "again") { el.remove(); overlay = null; openReader(st); return; }
      if (b.dataset.q === "addwords") { let n = 0; pool.forEach((w) => { if (!S.cards[w]) { S.cards[w] = { box: 0, due: Date.now() }; n++; } }); save(); toast(n ? `Added ${n} words to review` : "They're already in your deck"); b.disabled = true; return; }
      if (b.dataset.add !== undefined) { answer.push(q.tiles.find((x) => x.k === +b.dataset.add)); speak(answer[answer.length - 1].t); return drawBuild(q); }
      if (b.dataset.rm !== undefined && !el.querySelector(".build-ans.right,.build-ans.wrong")) { answer.splice(+b.dataset.rm, 1); return drawBuild(q); }
      if (b.dataset.q === "check") {
        const ok = answer.map((a) => a.t).join(" ") === q.th;
        if (ok) score++;
        speak(q.th); return drawBuild(q, ok ? "right" : "wrong");
      }
      if (b.dataset.q === "nextq") { answer = []; qi++; return draw(); }
      if (b.dataset.o && !el.querySelector(".opt.right")) {
        const ok = b.dataset.o === q.w;
        if (ok) score++;
        b.classList.add(ok ? "right" : "wrong");
        el.querySelectorAll(".opt").forEach((o) => { if (o.dataset.o === q.w) o.classList.add("right"); });
        if (!ok && S.cards[q.w]) S.cards[q.w] = { box: 0, due: Date.now() };
        speak(q.w);
        setTimeout(() => { qi++; draw(); }, ok ? 700 : 1500);
      }
    });
    draw();
  }

  /* ---------- Review (spaced repetition) ---------- */
  function startReview() {
    let queue = shuffle(dueCards());
    if (!queue.length) { toast("Nothing due. Read a story or add words."); return; }
    const el = mountOverlay();
    const total = queue.length; let done = 0, flipped = false;
    function draw() {
      if (!queue.length) {
        el.innerHTML = `<div class="wrap pad"><div class="done"><div class="medal">${ic("check")}</div><h2>All reviewed</h2><p class="note">${done} card${done === 1 ? "" : "s"} reviewed. Cards you know well will come back in a few days.</p><div class="stack"><button class="btn primary" data-v="close">Done</button></div></div></div>`;
        return;
      }
      const w = queue[0], d = W[w];
      el.innerHTML = `<div class="wrap"><div class="stop pad"><button class="round" data-v="close" aria-label="Close review">${ic("close")}</button><div class="prog"><i style="width:${(done / total) * 100}%"></i></div><span class="count">${queue.length} left</span></div>
        <div class="pad"><button class="flash" data-v="flip"><div class="big-th">${flipped ? thTone(d) : esc(d.th)}</div>
        ${flipped ? `<div class="big-rom">${esc(d.rom)}</div><div class="meaning">${esc(d.en)}</div><div class="sylls">${d.syl.map((s) => `<span class="pill tone-${s.tone}">${TONE_NAME[s.tone]}</span>`).join("")}</div>${ctxHTML(w)}` : `<div class="hint">Say it out loud, then tap to check</div>`}
        </button>
        <div class="actions" style="justify-content:center"><button class="pill" data-v="play">${ic("vol")} Listen</button><button class="pill" data-v="slow">${ic("play")} Slowly</button></div>
        <div style="margin-top:16px">${flipped ? `<div class="grades"><button data-g="0">Again<small>now</small></button><button data-g="1">Hard<small>1 day</small></button><button data-g="2">Good<small>${days(BOX_DAYS[Math.min(S.cards[w].box + 1, 5)])}</small></button><button data-g="3">Easy<small>${days(BOX_DAYS[Math.min(S.cards[w].box + 2, 5)])}</small></button></div>` : `<button class="btn primary block" data-v="flip">Show answer</button>`}</div></div></div>`;
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v],[data-g]"); if (!b) return;
      const w = queue[0];
      if (b.dataset.v === "close") return closeOverlay();
      if (b.dataset.v === "play") return speak(w);
      if (b.dataset.v === "slow") return speak(w, { slow: true });
      if (b.dataset.v === "flip") { if (!flipped) { flipped = true; speak(w); draw(); } return; }
      if (b.dataset.g) {
        const g = +b.dataset.g, c = S.cards[w];
        if (g === 0) { c.box = 0; c.due = Date.now(); queue.push(queue.shift()); }
        else {
          c.box = g === 1 ? Math.max(1, c.box) : Math.min(c.box + (g === 3 ? 2 : 1), 5);
          c.due = Date.now() + (g === 1 ? 1 : BOX_DAYS[c.box]) * DAY - 3600000;
          queue.shift(); done++; bumpActivity(1);
        }
        flipped = false; save(); draw();
      }
    });
    draw();
  }

  /* ---------- Words tab ---------- */
  function wordListHTML() {
    const q = (sub.q || "").trim().toLowerCase();
    const metWords = Object.keys(S.met).filter((w) => W[w]).sort((a, b) => S.met[b] - S.met[a]);
    const list = (sub.words === "all" ? Object.keys(W) : metWords).filter((w) => !q || w.includes(q) || W[w].en.toLowerCase().includes(q) || W[w].rom.toLowerCase().includes(q));
    if (!list.length) return `<div class="empty">${sub.words === "met" && !metWords.length ? "Words you meet in stories collect here." : "No words match that search."}</div>`;
    return `<div class="list">${list.map((w) => { const d = W[w]; const c = S.cards[w];
      return `<button class="li" data-w="${esc(w)}"><span class="l-th">${thTone(d)}</span><span class="l-meta"><div class="l-rom">${esc(d.rom)}</div><div class="l-en">${esc(d.en)}</div></span>${c ? `<span class="dots" title="Review strength ${c.box} of 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= c.box ? "on" : ""}"></i>`).join("")}</span>` : ""}</button>`; }).join("")}</div>`;
  }
  function viewWords() {
    const due = dueCards().length, deck = Object.keys(S.cards).length;
    const known = Object.values(S.cards).filter((c) => c.box >= 4).length;
    const unsaved = Object.keys(S.met).some((w) => !S.cards[w]);
    let h = topHTML("Review", "Spaced repetition keeps words fresh");
    h += `<div class="pad"><div class="seg"><button class="${sub.words === "review" ? "on" : ""}" data-sub="words:review">Review</button><button class="${sub.words === "met" ? "on" : ""}" data-sub="words:met">Words met</button><button class="${sub.words === "all" ? "on" : ""}" data-sub="words:all">Dictionary</button></div>`;
    if (sub.words === "review") {
      h += `<div class="panel feature" style="margin-top:12px"><div class="in"><div class="big">${due}</div><div style="font-weight:800;font-size:17px;margin-top:4px">${due === 1 ? "card due" : "cards due"}</div>
        <p>${deck ? (due ? "Cards you know come back less often. Cards you miss come back sooner." : "You're caught up. New cards appear as their review dates arrive.") : "Tap a word while reading and choose Add to review, or add a whole story's words when you finish it."}</p>
        <div class="row">${due ? `<button class="btn gold" data-act="review">Start review</button>` : ""}${unsaved ? `<button class="btn" data-act="addall" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)">${ic("plus")} Add all met words</button>` : ""}</div></div><div class="weave"></div></div>
        <div class="figures"><div><b>${deck}</b><span>in deck</span></div><div><b>${known}</b><span>well known</span></div><div><b>${Object.keys(S.met).length}</b><span>words met</span></div></div>
        <button class="tile-link" data-act="tonegame"><span class="ti">${ic("ear")}</span><span class="grow"><b>Tone ear training</b><span>Hear a word and name its tone. 10 rounds.</span></span>${ic("next")}</button>`;
    } else {
      h += `<div style="margin-top:10px"><input id="search" class="search" type="search" placeholder="Search Thai, English or romanization" value="${esc(sub.q || "")}" aria-label="Search words" /></div><div id="wordlist" style="margin-top:12px">${wordListHTML()}</div>`;
    }
    return h + "</div>";
  }

  /* ---------- Tone game ---------- */
  function toneGame() {
    const el = mountOverlay();
    const pool = Object.keys(W).filter((w) => W[w].syl.length === 1 && !["ค่ะ", "คะ", "ครับ", "นะ", "ไหม", "เมี้ยว"].includes(w));
    let n = 0, score = 0, cur;
    function next() {
      if (n >= 10) {
        el.innerHTML = `<div class="wrap pad"><div class="done"><div class="medal">${ic("ear")}</div><h2>${score} of 10</h2><p class="note">${score >= 8 ? "You have a good ear for tones." : "Tones take practice. The Tones tab plays all five side by side."}</p><div class="stack"><button class="btn primary" data-t="again">${ic("replay")} Play again</button><button class="btn" data-t="close">Done</button></div></div></div>`;
        return;
      }
      cur = pool[Math.floor(Math.random() * pool.length)];
      el.innerHTML = `<div class="wrap"><div class="stop pad"><button class="round" data-t="close" aria-label="Close game">${ic("close")}</button><div class="prog"><i style="width:${n * 10}%"></i></div><span class="count">${n + 1}/10</span></div>
        <div class="pad"><div class="q-prompt"><div class="q-lbl">Which tone do you hear?</div><button class="sound-btn" data-t="play" aria-label="Play again" style="width:76px;height:76px">${ic("vol")}</button></div>
        <div class="opts">${["M", "L", "F", "H", "R"].map((c) => `<button class="opt tone" data-tc="${c}">${toneSVG(c)}<span class="tone-${c}">${TONE_NAME[c]}</span></button>`).join("")}</div></div></div>`;
      speak(cur);
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-t],[data-tc]"); if (!b) return;
      if (b.dataset.t === "close") return closeOverlay();
      if (b.dataset.t === "play") return speak(cur);
      if (b.dataset.t === "again") { n = 0; score = 0; return next(); }
      if (b.dataset.tc && !el.querySelector(".opt.right")) {
        const right = W[cur].syl[0].tone, ok = b.dataset.tc === right;
        if (ok) score++;
        b.classList.add(ok ? "right" : "wrong");
        el.querySelector(`[data-tc="${right}"]`).classList.add("right");
        const d = W[cur];
        toast(`${d.th} · ${d.rom} · ${d.en}`);
        setTimeout(() => { n++; next(); }, ok ? 900 : 1800);
      }
    });
    next();
  }

  /* ---------- Alphabet tab ---------- */
  function consSheet(c) {
    openSheet(`<div class="wh"><div><div class="big-th" style="font-size:72px;line-height:1.2">${esc(c.ch)}</div><div class="big-rom">${esc(c.rom)}</div></div><button class="sound-btn" data-a="p" aria-label="Listen">${ic("vol")}</button></div>
      <div class="meaning">${c.emoji} <span class="th">${esc(c.name)}</span>, ${esc(c.en)}</div>
      <div class="sylls"><div class="syl" style="display:block"><div class="s-tone" style="color:var(--muted)">CLASS</div><b style="text-transform:capitalize;color:var(--c-${c.cls})">${c.cls}</b></div>
      <div class="syl" style="display:block"><div class="s-tone" style="color:var(--muted)">AS FIRST SOUND</div><b>${esc(c.ini)}</b></div><div class="syl" style="display:block"><div class="s-tone" style="color:var(--muted)">AS FINAL SOUND</div><b>${esc(c.fin)}</b></div></div>
      <div class="head" style="padding-block:18px 8px"><h2 style="font-size:16px">${ic("pen")} Trace it</h2><span class="grow"></span><button class="pill" data-a="clear">Clear</button></div>
      <canvas class="trace" width="600" height="420" aria-label="Tracing area for ${esc(c.ch)}"></canvas>
      <p class="note" style="margin-top:8px">Thai letters usually start at the small loop (the head). Find it, then trace the rest in one stroke.</p>`,
      (el) => {
        const cv = $("canvas", el), g = cv.getContext("2d");
        const css = getComputedStyle(document.documentElement);
        function base() {
          g.clearRect(0, 0, cv.width, cv.height);
          g.fillStyle = css.getPropertyValue("--sunk").trim() || "#eee";
          g.font = `340px ${css.getPropertyValue("--thai")}`;
          g.textAlign = "center"; g.textBaseline = "middle";
          g.fillText(c.ch, cv.width / 2, cv.height / 2 + 20);
        }
        base(); document.fonts && document.fonts.ready.then(base);
        let drawing = false;
        const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (cv.width / r.width), (e.clientY - r.top) * (cv.height / r.height)]; };
        cv.addEventListener("pointerdown", (e) => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); g.beginPath(); g.moveTo(x, y); g.lineWidth = 22; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = css.getPropertyValue("--indigo").trim(); });
        cv.addEventListener("pointermove", (e) => { if (!drawing) return; const [x, y] = pos(e); g.lineTo(x, y); g.stroke(); });
        cv.addEventListener("pointerup", () => { drawing = false; });
        el.addEventListener("click", (e) => { const a = e.target.closest("[data-a]"); if (!a) return; if (a.dataset.a === "clear") base(); else speak(c.name); });
      });
    speak(c.name);
  }
  function viewAlphabet() {
    let h = topHTML("Alphabet", "44 consonants, 32 vowels and the numerals");
    h += `<div class="pad"><div class="seg"><button class="${sub.abc === "cons" ? "on" : ""}" data-sub="abc:cons">Consonants</button><button class="${sub.abc === "vow" ? "on" : ""}" data-sub="abc:vow">Vowels</button><button class="${sub.abc === "num" ? "on" : ""}" data-sub="abc:num">Numbers</button></div><div style="margin-top:12px">`;
    if (sub.abc === "cons") {
      const f = sub.consFilter;
      const counts = { mid: 9, high: 11, low: 24 };
      h += `<div class="filters"><button class="pill${f === "all" ? " on" : ""}" data-filter="all">All 44</button>${["mid", "high", "low"].map((x) => `<button class="pill${f === x ? " on" : ""}" data-filter="${x}"><i class="cls-${x}"></i>${x[0].toUpperCase() + x.slice(1)} class · ${counts[x]}</button>`).join("")}</div><div class="grid">`;
      window.NITHAN_CONSONANTS.forEach((c, i) => { if (f !== "all" && c.cls !== f) return; h += `<button class="tile" data-cons="${i}" aria-label="${esc(c.rom)}"><i class="cls cls-${c.cls}"></i><div class="g">${esc(c.ch)}</div><div class="n">${esc(c.rom.split(" ")[1] || "")}</div></button>`; });
      h += `</div><p class="note" style="margin-top:14px">Each letter has a name word, the way English says “A for apple”. Its class decides the tone of a syllable. Tap a letter to hear it and trace it. ฃ and ฅ are obsolete but still recited.</p>`;
    } else if (sub.abc === "vow") {
      h += `<p class="note" style="margin-top:0">◌ shows where the consonant goes. A vowel can sit before, after, above or below it, or around it. Tap to hear each one with ก.</p><div class="grid">`;
      window.NITHAN_VOWELS.forEach((v, i) => { h += `<button class="tile" data-vow="${i}"><div class="g" style="font-size:28px">${esc(v.form)}</div><div class="n">${esc(v.rom)} · ${v.len}</div></button>`; });
      h += `</div>`;
    } else {
      h += `<p class="note" style="margin-top:0">Thai numerals show up on prices, dates and temple signs, though Arabic numerals are more common day to day.</p><div class="grid">`;
      window.NITHAN_NUMERALS.forEach((n, i) => { h += `<button class="tile" data-num="${i}"><div class="g">${esc(n[0])}</div><div class="n">${n[1]} · ${esc(n[3])}</div></button>`; });
      h += `</div>`;
    }
    return h + "</div></div>";
  }

  /* ---------- Tones tab ---------- */
  function viewTones() {
    let h = topHTML("Tones", "Five tones change a word's meaning");
    h += `<div class="pad"><p class="note" style="margin-top:4px">Say the same syllable with a different tone and you get a different word. Tap each row to hear <b>naa</b> five ways.</p><div class="tones">`;
    window.NITHAN_TONES.forEach((t) => {
      h += `<button class="tone-row" data-tone="${t.code}">${toneSVG(t.code)}<span><div class="tn tone-${t.code}">${t.name}</div><div class="td">${esc(t.desc)}</div></span><span class="tx">${esc(t.ex[0])}<small>${esc(t.ex[1])} · ${esc(t.ex[2])}</small></span></button>`;
    });
    h += `</div>
      <div class="head"><h2>Tongue twister</h2></div><div class="panel twister">
      <div class="big-th"><span class="tone-H">ไม้</span><span class="tone-L">ใหม่</span><span class="tone-F">ไม่</span><span class="tone-F">ไหม้</span><span class="tone-R">ไหม</span></div>
      <div class="big-rom">máai mài mâi mâi mǎi</div><p class="note" style="margin:6px auto 14px">“Doesn't new wood burn?” One sound, <i>mai</i>, in four different tones.</p>
      <div class="actions" style="justify-content:center"><button class="pill on" data-say="ไม้ใหม่ไม่ไหม้ไหม">${ic("vol")} Listen</button><button class="pill" data-say="ไม้ใหม่ไม่ไหม้ไหม" data-slow="1">${ic("play")} Slowly</button></div></div>
      <div class="head"><h2>Working out a tone</h2></div>
      <p class="note" style="margin-top:0">Three things set a syllable's tone: the <b>class</b> of its first consonant, whether the syllable is <b>live</b> (long vowel, or ends in m, n, ng, y, w) or <b>dead</b> (short vowel, or ends in k, p, t), and any <b>tone mark</b>.</p>
      <div class="tablewrap"><table class="rules"><thead><tr><th>Class</th><th>Live</th><th>Dead</th><th class="th">่</th><th class="th">้</th><th class="th">๊</th><th class="th">๋</th></tr></thead>
      <tr><th style="color:var(--c-mid)">Mid</th><td class="tone-M">Mid</td><td class="tone-L">Low</td><td class="tone-L">Low</td><td class="tone-F">Falling</td><td class="tone-H">High</td><td class="tone-R">Rising</td></tr>
      <tr><th style="color:var(--c-high)">High</th><td class="tone-R">Rising</td><td class="tone-L">Low</td><td class="tone-L">Low</td><td class="tone-F">Falling</td><td>–</td><td>–</td></tr>
      <tr><th style="color:var(--c-low)">Low</th><td class="tone-M">Mid</td><td class="tone-H">High*</td><td class="tone-F">Falling</td><td class="tone-H">High</td><td>–</td><td>–</td></tr></table></div>
      <p class="note">*Low-class dead syllables are <span class="tone-H">high</span> with a short vowel and <span class="tone-F">falling</span> with a long one. A silent ห before a low-class letter (หน, หม, หล…) makes it act like high class.</p>
      <button class="tile-link" data-act="tonegame" style="margin-bottom:12px"><span class="ti">${ic("ear")}</span><span class="grow"><b>Train your ear</b><span>Ten words from the stories. Name each tone.</span></span>${ic("next")}</button></div>`;
    return h;
  }

  /* ---------- Settings ---------- */
  function settingsSheet(after) {
    let confirmReset = false;
    const draw = (el) => {
      const s = S.settings;
      const sw = (k, label, desc) => `<div class="set"><div class="s-l"><b>${label}</b><span>${desc}</span></div><button class="switch${s[k] ? " on" : ""}" data-k="${k}" role="switch" aria-checked="${!!s[k]}" aria-label="${label}"></button></div>`;
      const sel = (k, label, desc, opts) => `<div class="set"><div class="s-l"><b>${label}</b><span>${desc}</span></div><select id="set-${k}" data-sel="${k}">${opts.map(([v, l]) => `<option value="${v}"${String(s[k]) === String(v) ? " selected" : ""}>${l}</option>`).join("")}</select></div>`;
      el.innerHTML = `<div class="grab"></div><h3>Settings</h3>
        ${sw("rom", "Romanization", "Show each word's sound in Latin letters")}
        ${sw("tones", "Tone colors", "Color each syllable by its tone")}
        ${sw("gaps", "Word spacing", "Space out words (written Thai has none)")}
        ${sw("listen", "Listen first", "Blur each sentence until you've heard it")}
        ${sel("trans", "Translation", "English under each sentence", [["tap", "Tap to show"], ["show", "Always show"], ["hide", "Hide"]])}
        ${sel("font", "Thai font", "Looped is easier to learn; modern is common on signs", [["looped", "Looped"], ["modern", "Modern"]])}
        ${sel("rate", "Speaking speed", "Normal playback rate", [[0.75, "Relaxed"], [0.9, "Natural"], [1.05, "Fast"]])}
        ${sel("theme", "Theme", "Light, dark or match your device", [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]])}
        ${sw("unlockAll", "Unlock all levels", "Skip ahead if you already read some Thai")}
        <div class="set"><div class="s-l"><b>Thai voice</b><span>${voice ? esc(voice.name) : "None found. On iPhone: Settings › Accessibility › Spoken Content › Voices › Thai."}</span></div><button class="pill" data-x="test">${ic("vol")} Test</button></div>
        <div class="set"><div class="s-l"><b>Reset progress</b><span>Progress is stored on this device only. No account needed.</span></div>${confirmReset ? `<div class="confirm"><button class="pill" data-x="cancel">Cancel</button><button class="pill" data-x="doreset" style="background:var(--bad);color:#fff">Erase</button></div>` : `<button class="pill" data-x="reset" style="color:var(--bad)">Reset</button>`}</div>`;
    };
    openSheet("", (el) => {
      draw(el);
      el.addEventListener("click", (e) => {
        const k = e.target.closest("[data-k]");
        if (k) { S.settings[k.dataset.k] = !S.settings[k.dataset.k]; save(); draw(el); if (!overlay) render(); after && after(); return; }
        const x = e.target.closest("[data-x]"); if (!x) return;
        if (x.dataset.x === "test") speak("สวัสดี ยินดี ต้อนรับ");
        if (x.dataset.x === "reset") { confirmReset = true; draw(el); }
        if (x.dataset.x === "cancel") { confirmReset = false; draw(el); }
        if (x.dataset.x === "doreset") { const st = S.settings; S = defaults(); S.settings = st; save(); closeSheet(); if (overlay) closeOverlay(); else render(); toast("Progress erased"); }
      });
      el.addEventListener("change", (e) => {
        const sel = e.target.closest("[data-sel]"); if (!sel) return;
        S.settings[sel.dataset.sel] = sel.dataset.sel === "rate" ? +sel.value : sel.value;
        save(); applyLook(); if (!overlay) render(); after && after();
      });
    });
  }

  render();
})();
