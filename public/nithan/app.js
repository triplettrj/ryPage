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
    settings: { rom: true, trans: "tap", tones: true, gaps: true, rate: 0.9, font: "looped", theme: "auto", unlockAll: false },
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
    (art || []).forEach(([e, x, y, size, flip]) => {
      const H = compact ? 62 : 75; const yy = Math.min(y * (compact ? 0.66 : 0.8), H - size * 0.55);
      s += `<text x="${flip ? -x : x}" y="${yy}" font-size="${size}" text-anchor="middle" dominant-baseline="central"${flip ? ' transform="scale(-1,1)"' : ""} style="font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${e}</text>`;
    });
    return s + "</svg>";
  }

  function toneSVG(code, w = 56, h = 34) {
    const paths = { M: "M6 17 L50 17", L: "M6 21 L50 26", F: "M6 14 Q24 4 50 28", H: "M6 13 Q30 14 50 5", R: "M6 20 Q22 32 50 6" };
    return `<svg width="${w}" height="${h}" viewBox="0 0 56 34" aria-hidden="true"><rect x="1" y="1" width="54" height="32" rx="8" fill="none" stroke="currentColor" opacity=".15"/><path d="${paths[code]}" stroke="var(--t-${code})" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  }

  /* ---------- word rendering ---------- */
  function wordHTML(w, i) {
    const d = W[w];
    if (!d) return `<span class="w"><span class="wt">${esc(w)}</span></span>`;
    const th = d.syl.map((s) => `<span class="tone-${s.tone}">${esc(s.th)}</span>`).join("");
    const isNew = !S.met[w];
    return `<button class="w${isNew ? " new" : ""}" data-w="${esc(w)}" data-i="${i}"><span class="wt">${th}</span>${S.settings.rom ? `<span class="wr">${esc(d.rom)}</span>` : ""}</button>`;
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

  function wordSheet(w) {
    const d = W[w]; if (!d) return;
    const ctx = CONTEXT[w];
    const saved = !!S.cards[w];
    const ctxHTML = ctx ? `<div class="ctx"><div class="c-th">${toks(ctx.th).map((t) => (t === w ? `<b>${esc(t)}</b>` : esc(t))).join("")}</div><div class="c-en">${esc(ctx.en)}</div><div class="note" style="margin-top:6px">From “${esc(ctx.story.en)}” · appears ${ctx.count}× in the stories</div></div>` : "";
    openSheet(`
      <div class="big-th">${d.syl.map((s) => `<span class="tone-${s.tone}">${esc(s.th)}</span>`).join("")}</div>
      <div class="big-rom">${esc(d.rom)}</div>
      <div class="meaning">${esc(d.en)}</div>
      <div class="sylls">${d.syl.map((s) => `<div class="syl"><div class="s-th tone-${s.tone}">${esc(s.th)}</div>${toneSVG(s.tone, 46, 28)}<div class="s-tone tone-${s.tone}">${TONE_NAME[s.tone]} · ${esc(s.rom)}</div></div>`).join("")}</div>
      <div class="row">
        <button class="chip brand" data-a="play">🔊 Listen</button>
        <button class="chip" data-a="slow">🐢 Slowly</button>
        <button class="chip" data-a="save">${saved ? "✅ In review" : "➕ Add to review"}</button>
      </div>
      ${ctxHTML}`, (el) => {
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-a]"); if (!a) return;
        if (a.dataset.a === "play") speak(w);
        if (a.dataset.a === "slow") speak(w, { slow: true });
        if (a.dataset.a === "save") {
          if (S.cards[w]) { delete S.cards[w]; a.textContent = "➕ Add to review"; }
          else { S.cards[w] = { box: 0, due: Date.now() }; a.textContent = "✅ In review"; toast("Added to your review deck"); }
          save(); render();
        }
      });
    });
    speak(w);
  }

  /* ---------- routing ---------- */
  let tab = "stories";
  let sub = { words: "review", abc: "cons", consFilter: "all" };
  let overlay = null; // reader / quiz / review element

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
    const b = (id, i, l) => `<button class="${tab === id ? "on" : ""}" data-tab="${id}"><span class="i">${i}</span>${l}${id === "words" && due ? `<span class="dot">${due}</span>` : ""}</button>`;
    return `<nav class="nav"><div class="inner">${b("stories", "📚", "Stories")}${b("words", "🃏", "Review")}${b("abc", "ก", "Alphabet")}${b("tones", "🎵", "Tones")}</div></nav>`;
  }
  function topHTML(title, subtitle) {
    return `<header class="top"><div class="mascot">🐘</div><div class="grow"><h1>${title}</h1><div class="sub">${subtitle}</div></div><span class="pill" title="Day streak">🔥 ${streakNow()}</span><button class="icon-btn" data-act="settings" aria-label="Settings">⚙️</button></header>`;
  }

  function onAppClick(e) {
    const t = e.target.closest("[data-tab],[data-act],[data-story],[data-w],[data-cons],[data-vow],[data-num],[data-tone],[data-filter],[data-sub],[data-say]");
    if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; render(); window.scrollTo(0, 0); return; }
    if (t.dataset.sub) { const [k, v] = t.dataset.sub.split(":"); sub[k] = v; render(); return; }
    if (t.dataset.filter) { sub.consFilter = t.dataset.filter; render(); return; }
    if (t.dataset.story) { const st = STORIES.find((x) => x.id === t.dataset.story); if (isLocked(st)) { toast("Finish a story at the level below to unlock this one"); return; } openReader(st); return; }
    if (t.dataset.w) { wordSheet(t.dataset.w); return; }
    if (t.dataset.cons) { consSheet(window.NITHAN_CONSONANTS[+t.dataset.cons]); return; }
    if (t.dataset.vow) { const v = window.NITHAN_VOWELS[+t.dataset.vow]; speak(v.sample); toast(`${v.form}  ·  ${v.rom} (${v.len})`); return; }
    if (t.dataset.num) { const n = window.NITHAN_NUMERALS[+t.dataset.num]; speak(n[2]); toast(`${n[0]} = ${n[1]} · ${n[2]} (${n[3]})`); return; }
    if (t.dataset.tone) { const tn = window.NITHAN_TONES.find((x) => x.code === t.dataset.tone); speak(tn.ex[0]); return; }
    if (t.dataset.say) { speak(t.dataset.say, { slow: t.dataset.slow === "1" }); return; }
    const a = t.dataset.act;
    if (a === "settings") settingsSheet();
    if (a === "review") startReview();
    if (a === "addall") { Object.keys(S.met).forEach((w) => { if (!S.cards[w] && W[w]) S.cards[w] = { box: 0, due: Date.now() }; }); save(); render(); toast("All words you've met are in your deck"); }
    if (a === "tonegame") toneGame();
    if (a === "continue") { const st = continueStory(); if (st) openReader(st); }
  }

  /* ---------- Stories tab ---------- */
  function isLocked(st) {
    if (S.settings.unlockAll || st.level === 1) return false;
    return !STORIES.some((x) => x.level === st.level - 1 && S.progress[x.id] && S.progress[x.id].done);
  }
  function continueStory() {
    const started = STORIES.filter((s) => S.progress[s.id] && !S.progress[s.id].done && !isLocked(s));
    if (started.length) return started[0];
    return STORIES.find((s) => !(S.progress[s.id] && S.progress[s.id].done) && !isLocked(s)) || STORIES[0];
  }
  function viewStories() {
    const met = Object.keys(S.met).length;
    const done = STORIES.filter((s) => S.progress[s.id] && S.progress[s.id].done).length;
    const st = continueStory();
    const p = S.progress[st.id] || { page: 0 };
    const pct = Math.round(((p.done ? st.pages.length : p.page) / st.pages.length) * 100);
    const goal = S.today.date === todayStr() ? S.today.n : 0;
    let h = topHTML("Nithan", "Learn Thai through stories");
    h += `<div class="hero"><div class="h-th">สวัสดี! เรียน ภาษาไทย กัน</div><h2>Read your way to Thai</h2><p>Tap any word for its tone, sound and meaning.</p>
      <div class="goal">🎯 Today <div class="bar"><i style="width:${Math.min(100, (goal / DAILY_GOAL) * 100)}%"></i></div> ${Math.min(goal, DAILY_GOAL)}/${DAILY_GOAL}</div><div class="h-m">🐘</div></div>`;
    h += `<div class="section"><h2>${p.page || p.done ? "Continue reading" : "Start here"}</h2>
      <button class="card continue" data-act="continue"><div class="thumb">${illus(st.scene, [[st.cover, 50, 42, 30]], { compact: true })}</div>
      <div class="meta"><div class="kicker">${LEVELS[st.level]}</div><div class="title th">${esc(st.title.replace(/ /g, ""))}</div><div class="note">${esc(st.en)} · ${st.pages.length} pages</div><div class="bar"><i style="width:${pct}%"></i></div></div></button>
      <div class="stats"><div class="card stat"><b>${done}/${STORIES.length}</b><span>stories read</span></div><div class="card stat"><b>${met}</b><span>words met</span></div><div class="card stat"><b>${Object.keys(S.cards).length}</b><span>in review</span></div></div></div>`;
    [1, 2, 3].forEach((lv) => {
      const list = STORIES.filter((s) => s.level === lv);
      h += `<div class="section"><h2>${LEVELS[lv]} <small>Level ${lv} · ${list.length} stories</small></h2><div class="shelf">`;
      list.forEach((s) => {
        const pr = S.progress[s.id];
        const lock = isLocked(s);
        const badge = pr && pr.done ? "⭐".repeat(pr.best || 1) : pr && pr.page ? `${pr.page}/${s.pages.length}` : `${s.pages.length} pages`;
        h += `<button class="card story" data-story="${s.id}"><div class="thumb">${illus(s.scene, [[s.cover, 50, 40, 28]], { compact: true })}</div><span class="badge">${badge}</span>${lock ? '<div class="lock">🔒</div>' : ""}<div class="body"><div class="t-th th">${esc(s.title.replace(/ /g, ""))}</div><div class="t-en">${esc(s.en)}</div></div></button>`;
      });
      h += `</div></div>`;
    });
    h += `<div class="section"><p class="note" style="text-align:center;margin:20px 0">Every sentence is split into words by hand, because written Thai has no spaces. Words colored by tone: <span class="tone-M">mid</span> · <span class="tone-L">low</span> · <span class="tone-F">falling</span> · <span class="tone-H">high</span> · <span class="tone-R">rising</span>.</p></div>`;
    return h;
  }

  /* ---------- Reader ---------- */
  function openReader(st) {
    const pr = S.progress[st.id] || (S.progress[st.id] = { page: 0, done: false, best: 0 });
    let page = pr.done ? 0 : Math.min(pr.page, st.pages.length - 1);
    const el = document.createElement("div");
    el.className = "reader";
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";
    overlay = el;
    const revealed = new Set();

    function draw() {
      const p = st.pages[page];
      const s = S.settings;
      let h = `<div class="wrap"><div class="rtop"><button class="icon-btn" data-r="close" aria-label="Close">✕</button><div class="bar"><i style="width:${((page + 1) / st.pages.length) * 100}%"></i></div><span class="pill">${page + 1}/${st.pages.length}</span><button class="icon-btn" data-r="settings" aria-label="Display settings">Aa</button></div>`;
      h += `<div class="illus">${illus(p.scene, p.art)}</div><div class="sentences${s.tones ? "" : " no-tones"}">`;
      p.s.forEach(([th, en], i) => {
        const hid = s.trans === "hide" || (s.trans === "tap" && !revealed.has(page + ":" + i));
        h += `<div class="sent" data-si="${i}"><div class="words${s.gaps ? " gaps" : ""}">${toks(th).map(wordHTML).join("")}</div>`;
        if (s.trans !== "hide") h += `<div class="tr${hid ? " hidden" : ""}" data-r="reveal" data-i="${i}"><span>${esc(en)}</span></div>`;
        h += `<div class="tools"><button class="chip brand" data-r="say" data-i="${i}">🔊 Play</button><button class="chip" data-r="slow" data-i="${i}">🐢 Slow</button></div></div>`;
      });
      h += `</div><div class="sentences"><button class="chip" data-r="readall" style="width:100%;justify-content:center;padding:12px">▶️ Read the whole page aloud</button></div></div>`;
      h += `<div class="rbottom"><div class="inner"><button class="btn" data-r="prev" ${page === 0 ? "disabled" : ""}>← Back</button><button class="btn primary" data-r="next">${page === st.pages.length - 1 ? "Finish & quiz →" : "Next →"}</button></div></div>`;
      el.innerHTML = h;
      el.scrollTop = 0;
      // record progress & mark words met (after render, so "new" underline shows on first visit)
      const t = Date.now();
      let newly = 0;
      p.s.forEach(([th]) => toks(th).forEach((w) => { if (W[w] && !S.met[w]) { S.met[w] = t; newly++; } }));
      pr.page = Math.max(pr.page, page);
      if (!pr.seen) pr.seen = {};
      if (!pr.seen[page]) { pr.seen[page] = 1; bumpActivity(p.s.length); } else save();
      if (newly) toast(`✨ ${newly} new word${newly > 1 ? "s" : ""} — tap to learn them`);
    }
    function sayAll(i = 0) {
      const p = st.pages[page];
      if (i >= p.s.length) { el.querySelectorAll(".sent").forEach((x) => x.classList.remove("speaking")); return; }
      el.querySelectorAll(".sent").forEach((x, k) => x.classList.toggle("speaking", k === i));
      speak(p.s[i][0], { onend: () => setTimeout(() => { if (overlay === el) sayAll(i + 1); }, 350) });
    }
    el.addEventListener("click", (e) => {
      const w = e.target.closest("[data-w]");
      if (w) { w.classList.add("sel"); wordSheet(w.dataset.w); return; }
      const b = e.target.closest("[data-r]"); if (!b) return;
      const r = b.dataset.r, i = +b.dataset.i, p = st.pages[page];
      if (r === "close") closeOverlay();
      if (r === "settings") settingsSheet(draw);
      if (r === "reveal") { revealed.add(page + ":" + i); b.classList.remove("hidden"); }
      if (r === "say" || r === "slow") {
        const sentEl = b.closest(".sent"); el.querySelectorAll(".sent").forEach((x) => x.classList.remove("speaking")); sentEl.classList.add("speaking");
        speak(p.s[i][0], { slow: r === "slow", onend: () => sentEl.classList.remove("speaking") });
      }
      if (r === "readall") sayAll(0);
      if (r === "prev" && page > 0) { page--; if ("speechSynthesis" in window) speechSynthesis.cancel(); draw(); }
      if (r === "next") {
        if ("speechSynthesis" in window) speechSynthesis.cancel();
        if (page < st.pages.length - 1) { page++; draw(); }
        else { el.remove(); startQuiz(st); }
      }
    });
    draw();
  }
  function closeOverlay() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (overlay) overlay.remove();
    overlay = null; document.body.style.overflow = ""; closeSheet(); render();
  }
  function mountOverlay() {
    const el = document.createElement("div"); el.className = "reader"; document.body.appendChild(el);
    document.body.style.overflow = "hidden"; overlay = el; return el;
  }

  /* ---------- Quiz ---------- */
  function startQuiz(st) {
    const el = mountOverlay();
    const pool = storyWords(st);
    const content = pool.filter((w) => !["ค่ะ", "คะ", "ครับ", "นะ", "ไหม", "ว่า", "ก็", "ที่", "แล้ว", "จะ", "และ"].includes(w));
    const qs = shuffle(content).slice(0, 6).map((w, i) => {
      const distract = shuffle(Object.keys(W).filter((x) => x !== w && W[x].en !== W[w].en)).slice(0, 3);
      const type = i % 3 === 0 ? "en2th" : i % 3 === 1 ? "th2en" : "listen";
      return { w, type, opts: shuffle([w, ...distract]) };
    });
    let qi = 0, score = 0;
    function draw() {
      if (qi >= qs.length) return finish();
      const q = qs[qi], d = W[q.w];
      let prompt;
      if (q.type === "th2en") prompt = `<div class="q-lbl">What does this mean?</div><div class="q-big">${esc(d.th)}</div><button class="chip" data-q="play">🔊 ${esc(d.rom)}</button>`;
      else if (q.type === "en2th") prompt = `<div class="q-lbl">How do you say…</div><div class="q-en">${esc(d.en)}</div>`;
      else prompt = `<div class="q-lbl">Listen and choose</div><div style="margin-top:14px"><button class="btn primary small" data-q="play" style="font-size:28px;padding:16px 26px">🔊</button></div>`;
      const opts = q.opts.map((o) => q.type === "th2en" ? `<button class="opt" data-o="${esc(o)}">${esc(W[o].en)}</button>` : `<button class="opt th" data-o="${esc(o)}">${esc(o)}</button>`).join("");
      el.innerHTML = `<div class="wrap"><div class="rtop"><button class="icon-btn" data-q="close">✕</button><div class="bar"><i style="width:${(qi / qs.length) * 100}%"></i></div><span class="pill">${qi + 1}/${qs.length}</span></div>
        <div class="quiz"><div class="q-prompt">${prompt}</div><div class="opts">${opts}</div></div></div>`;
      if (q.type !== "en2th") speak(q.w);
    }
    function finish() {
      const stars = score >= qs.length ? 3 : score >= qs.length - 2 ? 2 : 1;
      const pr = S.progress[st.id];
      const first = !pr.done;
      pr.done = true; pr.page = 0; pr.best = Math.max(pr.best || 0, stars);
      bumpActivity(0);
      el.innerHTML = `<div class="wrap"><div class="done"><div class="d-i">🎉</div><h2>Story complete!</h2><div class="stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
        <p class="note">You got ${score} of ${qs.length} right in “${esc(st.en)}”.</p>
        <p class="note">${pool.length} words in this story. Add them to your review deck so they stick.</p>
        <div class="row" style="flex-direction:column;align-items:stretch;max-width:340px;margin:20px auto 0">
          <button class="btn primary" data-q="addwords">➕ Add story words to review</button>
          <button class="btn" data-q="again">↺ Read again</button>
          <button class="btn" data-q="close">Back to stories</button></div>
        ${first && STORIES.some((x) => x.level === st.level + 1) ? `<p class="note" style="margin-top:18px">🔓 Level ${st.level + 1} stories are unlocked.</p>` : ""}</div></div>`;
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-q],[data-o]"); if (!b) return;
      if (b.dataset.q === "close") return closeOverlay();
      if (b.dataset.q === "play") return speak(qs[qi].w);
      if (b.dataset.q === "again") { el.remove(); overlay = null; openReader(st); return; }
      if (b.dataset.q === "addwords") { let n = 0; pool.forEach((w) => { if (!S.cards[w]) { S.cards[w] = { box: 0, due: Date.now() }; n++; } }); save(); toast(n ? `Added ${n} words to review` : "Already in your deck"); b.disabled = true; return; }
      if (b.dataset.o && !el.querySelector(".opt.right")) {
        const q = qs[qi];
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
    if (!queue.length) { toast("Nothing due — read a story or add words"); return; }
    const el = mountOverlay();
    const total = queue.length; let done = 0, flipped = false;
    function draw() {
      if (!queue.length) {
        el.innerHTML = `<div class="wrap"><div class="done"><div class="d-i">🌟</div><h2>Review done!</h2><p class="note">You reviewed ${done} card${done === 1 ? "" : "s"}. Come back tomorrow to keep your streak.</p><div class="row"><button class="btn primary" data-v="close" style="max-width:300px">Done</button></div></div></div>`;
        return;
      }
      const w = queue[0], d = W[w], ctx = CONTEXT[w];
      el.innerHTML = `<div class="wrap"><div class="rtop"><button class="icon-btn" data-v="close">✕</button><div class="bar"><i style="width:${(done / total) * 100}%"></i></div><span class="pill">${queue.length} left</span></div>
        <div class="card flash" data-v="flip"><div class="big-th">${flipped ? d.syl.map((s) => `<span class="tone-${s.tone}">${esc(s.th)}</span>`).join("") : esc(d.th)}</div>
        ${flipped ? `<div class="big-rom">${esc(d.rom)}</div><div class="meaning">${esc(d.en)}</div><div class="sylls">${d.syl.map((s) => `<span class="chip tone-${s.tone}">${TONE_NAME[s.tone]}</span>`).join("")}</div>${ctx ? `<div class="ctx" style="width:100%"><div class="c-th">${toks(ctx.th).map((t) => (t === w ? `<b>${esc(t)}</b>` : esc(t))).join("")}</div><div class="c-en">${esc(ctx.en)}</div></div>` : ""}` : `<div class="hint">Say it out loud, then tap to check</div>`}
        </div>
        <div class="row"><button class="chip" data-v="play">🔊 Listen</button><button class="chip" data-v="slow">🐢 Slowly</button></div>
        ${flipped ? `<div class="grades"><button data-g="0">Again<small>now</small></button><button data-g="1">Hard<small>1 day</small></button><button data-g="2">Good<small>${days(BOX_DAYS[Math.min(S.cards[w].box + 1, 5)])}</small></button><button data-g="3">Easy<small>${days(BOX_DAYS[Math.min(S.cards[w].box + 2, 5)])}</small></button></div>` : `<div style="padding:8px 16px"><button class="btn primary" data-v="flip" style="width:100%">Show answer</button></div>`}</div>`;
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
    if (!list.length) return `<div class="empty"><div class="e-i">📖</div>${sub.words === "met" && !metWords.length ? "Words you meet in stories collect here." : "No matches."}</div>`;
    return list.map((w) => { const d = W[w]; const c = S.cards[w];
      return `<button class="card li" data-w="${esc(w)}"><span class="l-th">${d.syl.map((s) => `<span class="tone-${s.tone}">${esc(s.th)}</span>`).join("")}</span><span class="l-meta"><div class="l-rom">${esc(d.rom)}</div><div class="l-en">${esc(d.en)}</div></span>${c ? `<span class="pill" title="Review strength">${"●".repeat(c.box)}${"○".repeat(5 - c.box)}</span>` : ""}</button>`; }).join("");
  }
  function viewWords() {
    const due = dueCards().length, deck = Object.keys(S.cards).length;
    const mastered = Object.values(S.cards).filter((c) => c.box >= 4).length;
    let h = topHTML("Review", "Spaced repetition keeps words fresh");
    h += `<div class="seg"><button class="${sub.words === "review" ? "on" : ""}" data-sub="words:review">Review</button><button class="${sub.words === "met" ? "on" : ""}" data-sub="words:met">Words met</button><button class="${sub.words === "all" ? "on" : ""}" data-sub="words:all">Dictionary</button></div>`;
    if (sub.words === "review") {
      h += `<div class="section"><div class="card" style="padding:20px;text-align:center"><div style="font-size:48px">🃏</div><h2 style="justify-content:center;margin:6px 0">${due ? `${due} card${due > 1 ? "s" : ""} due` : deck ? "All caught up!" : "Your deck is empty"}</h2>
        <p class="note">${deck ? "Cards you know well come back less often. Cards you miss come back sooner." : "Tap a word while reading and choose “Add to review”, or add every word from a story when you finish it."}</p>
        <div class="row">${due ? `<button class="btn primary" data-act="review" style="max-width:300px">Start review</button>` : ""}${Object.keys(S.met).some((w) => !S.cards[w]) ? `<button class="btn" data-act="addall" style="max-width:300px">Add all met words</button>` : ""}</div></div>
        <div class="stats"><div class="card stat"><b>${deck}</b><span>in deck</span></div><div class="card stat"><b>${mastered}</b><span>well known</span></div><div class="card stat"><b>${Object.keys(S.met).length}</b><span>words met</span></div></div>
        <div class="card" style="padding:16px;margin-top:12px;display:flex;gap:12px;align-items:center"><div style="font-size:34px">🎧</div><div style="flex:1"><b>Tone ear training</b><div class="note">Hear a word, pick its tone. Thai tones change meaning.</div></div><button class="btn primary small" data-act="tonegame">Play</button></div></div>`;
    } else {
      h += `<div class="section"><input id="search" class="search" type="search" placeholder="Search Thai, English or romanization" value="${esc(sub.q || "")}" /></div><div class="section"><div class="list" id="wordlist">${wordListHTML()}</div></div>`;
    }
    return h;
  }

  /* ---------- Tone game ---------- */
  function toneGame() {
    const el = mountOverlay();
    const pool = Object.keys(W).filter((w) => W[w].syl.length === 1 && !["ค่ะ", "คะ", "ครับ", "นะ", "ไหม", "เมี้ยว"].includes(w));
    let n = 0, score = 0, cur;
    function next() {
      if (n >= 10) {
        el.innerHTML = `<div class="wrap"><div class="done"><div class="d-i">🎧</div><h2>${score}/10</h2><p class="note">${score >= 8 ? "Great ear!" : "Tones take time. Use the Tones tab to hear each one side by side."}</p><div class="row"><button class="btn primary" data-t="again" style="max-width:260px">Play again</button><button class="btn" data-t="close" style="max-width:260px">Done</button></div></div></div>`;
        return;
      }
      cur = pool[Math.floor(Math.random() * pool.length)];
      el.innerHTML = `<div class="wrap"><div class="rtop"><button class="icon-btn" data-t="close">✕</button><div class="bar"><i style="width:${n * 10}%"></i></div><span class="pill">${n + 1}/10</span></div>
        <div class="quiz"><div class="q-prompt"><div class="q-lbl">Which tone do you hear?</div><div style="margin-top:14px"><button class="btn primary small" data-t="play" style="font-size:28px;padding:16px 26px">🔊</button></div><div class="note" style="margin-top:10px">Tap 🔊 to hear it again</div></div>
        <div class="opts">${["M", "L", "F", "H", "R"].map((c) => `<button class="opt tone-card" data-tc="${c}">${toneSVG(c)}<span class="tc-name tone-${c}">${TONE_NAME[c]}</span></button>`).join("")}</div></div></div>`;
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
    openSheet(`<div class="big-th" style="font-size:96px;line-height:1.2">${esc(c.ch)}</div>
      <div class="big-rom">${esc(c.rom)}</div><div class="meaning">${c.emoji} <span class="th">${esc(c.name)}</span> — ${esc(c.en)}</div>
      <div class="sylls"><div class="syl"><b>Class</b><span class="chip" style="margin-top:4px"><i class="cls-${c.cls}" style="width:10px;height:10px;border-radius:50%;display:inline-block"></i> ${c.cls}</span></div>
      <div class="syl"><b>Start</b><div style="font-size:22px;font-weight:900">${esc(c.ini)}</div></div><div class="syl"><b>End</b><div style="font-size:22px;font-weight:900">${esc(c.fin)}</div></div></div>
      <p class="note" style="text-align:center">Each consonant has a name word, like “a for apple”. Its class (mid, high or low) decides which tone a syllable gets.</p>
      <div class="row"><button class="chip brand" data-a="p">🔊 Listen</button><button class="chip" data-a="s">🐢 Slowly</button></div>`,
      (el) => el.addEventListener("click", (e) => { const a = e.target.closest("[data-a]"); if (a) speak(c.name, { slow: a.dataset.a === "s" }); }));
    speak(c.name);
  }
  function viewAlphabet() {
    let h = topHTML("Alphabet", "44 consonants · 32 vowels · numerals");
    h += `<div class="seg"><button class="${sub.abc === "cons" ? "on" : ""}" data-sub="abc:cons">Consonants</button><button class="${sub.abc === "vow" ? "on" : ""}" data-sub="abc:vow">Vowels</button><button class="${sub.abc === "num" ? "on" : ""}" data-sub="abc:num">Numbers</button></div><div class="section">`;
    if (sub.abc === "cons") {
      const f = sub.consFilter;
      h += `<div class="filters">${["all", "mid", "high", "low"].map((x) => `<button class="chip${f === x ? " on" : ""}" data-filter="${x}">${x === "all" ? "All 44" : x[0].toUpperCase() + x.slice(1) + " class"}</button>`).join("")}</div>`;
      h += `<div class="legend"><span><i class="cls-mid"></i>Mid (9)</span><span><i class="cls-high"></i>High (11)</span><span><i class="cls-low"></i>Low (24)</span></div><div class="grid">`;
      window.NITHAN_CONSONANTS.forEach((c, i) => { if (f !== "all" && c.cls !== f) return; h += `<button class="card tile" data-cons="${i}"><i class="cls cls-${c.cls}"></i><div class="g">${esc(c.ch)}</div><div class="n">${c.emoji} ${esc(c.rom.split(" ")[1] || "")}</div></button>`; });
      h += `</div><p class="note" style="margin-top:14px">ฃ and ฅ are obsolete but still recited in the alphabet. Tap any letter to hear its name.</p>`;
    } else if (sub.abc === "vow") {
      h += `<p class="note">◌ marks where the consonant goes. Vowels can sit before, after, above or below it. Tap to hear each one with ก.</p><div class="grid">`;
      window.NITHAN_VOWELS.forEach((v, i) => { h += `<button class="card tile" data-vow="${i}"><div class="g" style="font-size:28px">${esc(v.form)}</div><div class="n">${esc(v.rom)} · ${v.len}</div></button>`; });
      h += `</div>`;
    } else {
      h += `<p class="note">Thai numerals appear on prices, dates and signs, though Arabic numerals are more common.</p><div class="grid">`;
      window.NITHAN_NUMERALS.forEach((n, i) => { h += `<button class="card tile" data-num="${i}"><div class="g">${esc(n[0])}</div><div class="n">${n[1]} · ${esc(n[3])}</div></button>`; });
      h += `</div>`;
    }
    return h + "</div>";
  }

  /* ---------- Tones tab ---------- */
  function viewTones() {
    let h = topHTML("Tones", "Five tones change a word's meaning");
    h += `<div class="section"><p class="note">The same syllable said with a different tone is a different word. Listen to <b>naa</b> in all five:</p><div class="list">`;
    window.NITHAN_TONES.forEach((t) => {
      h += `<button class="card tone-card" data-tone="${t.code}">${toneSVG(t.code)}<span><div class="tc-name tone-${t.code}">${t.name}</div><div class="tc-desc">${esc(t.desc)}</div><div class="tc-desc">Mark: ${esc(t.mark)}</div></span><span class="tc-ex">${esc(t.ex[0])}<small>${esc(t.ex[1])} · ${esc(t.ex[2])}</small></span></button>`;
    });
    h += `</div>
      <h2>Try a tongue twister</h2><div class="card" style="padding:16px;text-align:center">
      <div class="big-th" style="font-size:40px"><span class="tone-H">ไม้</span><span class="tone-L">ใหม่</span><span class="tone-F">ไม่</span><span class="tone-F">ไหม้</span><span class="tone-R">ไหม</span></div>
      <div class="big-rom">máai mài mâi mâi mǎi</div><div class="note" style="margin:6px 0 12px">“Doesn't new wood burn?” — the same <i>mai</i> sound, four different tones.</div>
      <div class="row"><button class="chip brand" data-say="ไม้ใหม่ไม่ไหม้ไหม">🔊 Listen</button><button class="chip" data-say="ไม้ใหม่ไม่ไหม้ไหม" data-slow="1">🐢 Slowly</button></div></div>
      <h2>How to work out a tone</h2>
      <p class="note">The tone of a syllable depends on three things: the <b>class</b> of its first consonant, whether the syllable is <b>live</b> (ends in a long vowel or m, n, ng, y, w) or <b>dead</b> (short vowel, or ends in k, p, t), and any <b>tone mark</b>.</p>
      <div class="card tablewrap"><table class="rules"><tr><th>Class</th><th>Live</th><th>Dead</th><th>่</th><th>้</th><th>๊</th><th>๋</th></tr>
      <tr><th><span class="tone-L">Mid</span></th><td class="tone-M">Mid</td><td class="tone-L">Low</td><td class="tone-L">Low</td><td class="tone-F">Falling</td><td class="tone-H">High</td><td class="tone-R">Rising</td></tr>
      <tr><th><span class="tone-F">High</span></th><td class="tone-R">Rising</td><td class="tone-L">Low</td><td class="tone-L">Low</td><td class="tone-F">Falling</td><td>–</td><td>–</td></tr>
      <tr><th><span class="tone-R">Low</span></th><td class="tone-M">Mid</td><td class="tone-H">High*</td><td class="tone-F">Falling</td><td class="tone-H">High</td><td>–</td><td>–</td></tr></table></div>
      <p class="note">*Low-class dead syllables are <span class="tone-H">high</span> with a short vowel and <span class="tone-F">falling</span> with a long vowel. ห in front of a low-class consonant (หน, หม, หล…) makes it act like high class.</p>
      <div class="card" style="padding:16px;margin:14px 0 24px;display:flex;gap:12px;align-items:center"><div style="font-size:34px">🎧</div><div style="flex:1"><b>Train your ear</b><div class="note">10 words from the stories. Name each tone.</div></div><button class="btn primary small" data-act="tonegame">Play</button></div></div>`;
    return h;
  }

  /* ---------- Settings ---------- */
  function settingsSheet(after) {
    const s = S.settings;
    const sw = (k, label, desc) => `<div class="set"><div class="s-l"><b>${label}</b><span>${desc}</span></div><button class="switch${s[k] ? " on" : ""}" data-k="${k}" aria-pressed="${!!s[k]}" aria-label="${label}"></button></div>`;
    const draw = (el) => {
      el.innerHTML = `<div class="grab"></div><h3>Settings</h3>
        ${sw("rom", "Romanization", "Show the sound of each word in Latin letters")}
        ${sw("tones", "Tone colors", "Color each syllable by its tone")}
        ${sw("gaps", "Word spacing", "Add space between words (Thai normally has none)")}
        <div class="set"><div class="s-l"><b>Translation</b><span>English under each sentence</span></div><select data-sel="trans"><option value="tap"${s.trans === "tap" ? " selected" : ""}>Tap to reveal</option><option value="show"${s.trans === "show" ? " selected" : ""}>Always show</option><option value="hide"${s.trans === "hide" ? " selected" : ""}>Hide</option></select></div>
        <div class="set"><div class="s-l"><b>Thai font</b><span>Looped is easier to learn; modern is common on signs</span></div><select data-sel="font"><option value="looped"${s.font === "looped" ? " selected" : ""}>Looped</option><option value="modern"${s.font === "modern" ? " selected" : ""}>Modern</option></select></div>
        <div class="set"><div class="s-l"><b>Speaking speed</b><span>Normal playback rate</span></div><select data-sel="rate"><option value="0.75"${s.rate == 0.75 ? " selected" : ""}>Relaxed</option><option value="0.9"${s.rate == 0.9 ? " selected" : ""}>Natural</option><option value="1.05"${s.rate == 1.05 ? " selected" : ""}>Fast</option></select></div>
        <div class="set"><div class="s-l"><b>Theme</b><span>Light, dark or match your device</span></div><select data-sel="theme"><option value="auto"${s.theme === "auto" ? " selected" : ""}>Auto</option><option value="light"${s.theme === "light" ? " selected" : ""}>Light</option><option value="dark"${s.theme === "dark" ? " selected" : ""}>Dark</option></select></div>
        ${sw("unlockAll", "Unlock all levels", "Skip ahead if you already read some Thai")}
        <div class="set"><div class="s-l"><b>Thai voice</b><span>${voice ? esc(voice.name) : "None found. On iPhone: Settings › Accessibility › Spoken Content › Voices › Thai."}</span></div><button class="chip" data-x="test">🔊 Test</button></div>
        <div class="set"><div class="s-l"><b>Reset progress</b><span>Progress is stored only on this device. No account needed.</span></div><button class="chip" data-x="reset" style="color:var(--bad)">Reset</button></div>`;
    };
    openSheet("", (el) => {
      draw(el);
      el.addEventListener("click", (e) => {
        const k = e.target.closest("[data-k]");
        if (k) { S.settings[k.dataset.k] = !S.settings[k.dataset.k]; save(); draw(el); render(); after && after(); return; }
        const x = e.target.closest("[data-x]");
        if (x && x.dataset.x === "test") speak("สวัสดี ยินดี ต้อนรับ");
        if (x && x.dataset.x === "reset" && confirm("Erase all progress, words and review cards on this device?")) { const st = S.settings; S = defaults(); S.settings = st; save(); closeSheet(); render(); toast("Progress reset"); }
      });
      el.addEventListener("change", (e) => {
        const sel = e.target.closest("[data-sel]"); if (!sel) return;
        S.settings[sel.dataset.sel] = sel.dataset.sel === "rate" ? +sel.value : sel.value;
        save(); render(); after && after();
      });
    });
  }

  render();
})();
