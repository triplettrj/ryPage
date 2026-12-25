// The first half of ReelCap's scroll film: a 3D phone, a feed that loops out of it without end, and the cap that wipes it away.
// Copied from reelcap-src/film.js and public/reelcap/demo.js. draw(p) shows the moment p, 0 to 1, so scrolling up plays it backwards.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, ShapeGeometry, BoxGeometry, CylinderGeometry, BufferGeometry, BufferAttribute,
  MeshPhysicalMaterial, MeshBasicMaterial, CanvasTexture, Plane, Vector3, PMREMGenerator, SRGBColorSpace, RepeatWrapping, DoubleSide, BackSide, ACESFilmicToneMapping, DirectionalLight, Color
} from './three.js';

const posts = [
    ['#C2347B', 'Ranking every spoon I own, part 14', '<path class="bob" d="M50 8c12 0 18 12 18 22S60 48 54 50l2 42H44l2-42c-6-2-14-10-14-20S38 8 50 8z" fill="#FFD9EC"/>'],
    ['#1F7A8C', 'Wait for the end. (There is no end.)', '<g fill="none" stroke="#BFF0F2" stroke-width="7"><circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="24"/><circle class="bob" cx="50" cy="50" r="9"/></g>'],
    ['#C4501B', 'My dog did something incredible. He sat.', '<g fill="#FFE1C9"><path d="M30 90V52c0-12 8-18 20-18s20 6 20 18v38z"/><circle cx="50" cy="28" r="17"/><path d="M34 12l-9 22 12-4zM66 12l9 22-12-4z"/></g><g fill="#5B2208"><circle cx="44" cy="26" r="2.500"/><circle cx="56" cy="26" r="2.500"/><circle cx="50" cy="33" r="3.500"/></g>'],
    ['#3E6B2F', 'Man eats lunch. 4 million views.', '<g class="bob"><path d="M14 44c0-20 72-20 72 0z" fill="#F0C27A"/><path d="M12 48h76v8H12z" fill="#A9DB7E"/><path d="M14 60h72v8c0 6-4 9-10 9H24c-6 0-10-3-10-9z" fill="#F0C27A"/></g>'],
    ['#6A3FA0', 'POV: you came here to check one message', '<path d="M12 20h76v50H46L26 88V70H12z" fill="#E7D7FF"/><g class="bob" fill="#6A3FA0"><circle cx="34" cy="48" r="5"/><circle cx="50" cy="48" r="5"/><circle cx="66" cy="48" r="5"/></g>'],
    ['#9A2C2C', 'This rug takes three hours to clean. Watch it all.', '<path d="M18 14h64v72H18z" fill="#FFD0C2"/><path d="M28 24h44v52H28z" fill="#9A2C2C"/><path class="bob" d="M38 36h24v28H38z" fill="#FFD0C2"/>']
  ];
const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => (x = clamp(x)) * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k;
const part = (t, a, b) => clamp((t - a) / (b - a));
// Value at time t from [time, value] stops, eased between each pair.
const key = (t, stops) => {
  for (let i = 1; i < stops.length; i++) if (t < stops[i][0]) return mix(stops[i - 1][1], stops[i][1], ease(part(t, stops[i - 1][0], stops[i][0])));
  return stops[stops.length - 1][1];
};
const clock = m => { m = Math.floor(m) % 1440; const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' AM' : ' PM'); };

export async function mount(stage, { again }) {
  stage.insertAdjacentHTML('beforeend', '<canvas></canvas><div class="beat feeding" data-from="1.15" data-to="9"><p class="line one">You opened it for one message.</p><p class="late" id="late">9:00 PM</p><p class="line two">Feeds are built so you never reach the end.</p></div><div class="beat stopped" data-from="-1" data-to="6"><p class="line">You gave yourself 30 minutes.</p><p class="late">9:30 PM</p><p class="line">Time\u2019s up. The app is blocked, and the night is yours.</p></div>');
  const canvas = stage.querySelector('canvas'), $ = s => stage.querySelector(s);
  await document.fonts.load('700 40px "Rethink Sans"');
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const LENGTH = 5.05;                                 // the film, in beats. The rest of it is on ReelCap's own page
  const W = 7.15, H = 14.9, D = 0.82, R = 1.28, SW = 6.72, SH = 14.47, SR = 1.08;
  renderer.setClearColor(0, 0); renderer.toneMapping = ACESFilmicToneMapping; renderer.localClippingEnabled = true;
  const scene = new Scene(), camera = new PerspectiveCamera(26, 1, 1, 200);

  /* Light: a dark room with a few long softboxes, which is what the metal edges reflect */
  {
    const room = new Scene(), box = (w, h, d, x, y, z, c, k) => { const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k) })); m.position.set(x, y, z); room.add(m); };
    const wall = new Mesh(new BoxGeometry(60, 60, 60), new MeshBasicMaterial({ color: 0x07061a, side: BackSide })); room.add(wall);
    box(3, 34, 10, -22, 2, 8, 0xffffff, 9); box(3, 30, 6, 23, 0, 2, 0x8b86ff, 12); box(26, 2, 12, 0, 24, 4, 0xffffff, 7); box(16, 2, 8, 0, -24, 6, 0x4b45c6, 6); box(10, 14, 2, 8, 6, -26, 0xffffff, 3);
    const gen = new PMREMGenerator(renderer); scene.environment = gen.fromScene(room, 0.03).texture; gen.dispose();
    const sun = new DirectionalLight(0xffffff, 1.2); sun.position.set(-6, 10, 14); scene.add(sun);
  }

  /* The phone */
  const slab = (w, h, r) => { const s = new Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(-x - r, y); s.absarc(-x - r, y + r, r, -Math.PI / 2, 0); s.lineTo(-x, -y - r); s.absarc(-x - r, -y - r, r, 0, Math.PI / 2); s.lineTo(x + r, -y); s.absarc(x + r, -y - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const face = (w, h, r) => { const g = new ShapeGeometry(slab(w, h, r), 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
  const phone = new Group(); scene.add(phone);
  const metal = new MeshPhysicalMaterial({ color: 0x6d68c9, metalness: 1, roughness: 0.27 });
  const bev = 0.13, body = new Mesh(new ExtrudeGeometry(slab(W - bev * 2, H - bev * 2, R - bev), { depth: D - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 6, curveSegments: 24 }), metal);
  body.position.z = -D / 2 + bev; phone.add(body);
  const put = (geo, mat, x, y, z, ry = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; phone.add(m); return m; };
  const F = D / 2, black = new MeshPhysicalMaterial({ color: 0x020205, roughness: 0.12, metalness: 0.2 });
  put(face(W - 0.2, H - 0.2, R - 0.1), black, 0, 0, F + 0.004);
  put(face(W - 0.3, H - 0.3, R - 0.15), new MeshPhysicalMaterial({ color: 0x6a64dc, roughness: 0.45, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.25 }), 0, 0, -F - 0.004, Math.PI);
  /* the app's mark on the back, and a plain camera bar */
  {
    const white = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35 }), t = new Shape(); t.moveTo(-0.9, 1.05); t.lineTo(0.95, 0); t.lineTo(-0.9, -1.05);
    put(new ShapeGeometry(t), white, 0, -1.2, -F - 0.02, Math.PI); put(new BoxGeometry(2.45, 0.44, 0.03), white, 0, 0.55, -F - 0.02);
    const bar = put(new ExtrudeGeometry(slab(5.2, 1.7, 0.84), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 20 }), metal, 0, 5.5, -F - 0.24);
    for (const x of [-1.6, 0]) { const l = put(new CylinderGeometry(0.6, 0.6, 0.12, 40), black, x, 5.5, -F - 0.32); l.rotation.x = Math.PI / 2; const i = put(new CylinderGeometry(0.27, 0.27, 0.13, 30), new MeshPhysicalMaterial({ color: 0x1b1860, roughness: 0.05, metalness: 0.6 }), x, 5.5, -F - 0.33); i.rotation.x = Math.PI / 2; }
    const dot = put(new CylinderGeometry(0.2, 0.2, 0.05, 24), white, 1.6, 5.5, -F - 0.3); dot.rotation.x = Math.PI / 2; void bar;
  }
  for (const [x, y, h] of [[W / 2, 2.6, 1.7], [-W / 2, 3.6, 1], [-W / 2, 2.2, 1]]) put(new BoxGeometry(0.12, h, 0.3), metal, x, y, 0);

  /* What the screen shows */
  const PX = 768, PY = Math.round(PX * SH / SW), FONT = '"Rethink Sans", system-ui, sans-serif';
  const paper = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
  const words = (g, text, x, y, size, weight, fill, align = 'center') => { g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = fill; g.textAlign = align; g.fillText(text, x, y); };
  const island = g => { g.fillStyle = '#000'; g.beginPath(); g.roundRect(PX / 2 - 105, 26, 210, 60, 30); g.fill(); };
  const lines = (g, text, x, y, size, weight, fill, wide, align = 'center') => { g.font = `${weight} ${size}px ${FONT}`; let row = ''; for (const w of text.split(' ')) { if (row && g.measureText(row + ' ' + w).width > wide) { words(g, row, x, y, size, weight, fill, align); y += size * 1.28; row = w; } else row = row ? row + ' ' + w : w; } words(g, row, x, y, size, weight, fill, align); return y; };
  const drawLock = (g, w, h) => {
    g.fillStyle = '#1a1668'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4B45C6'; g.beginPath(); g.moveTo(w * 0.1, h * 0.5); g.lineTo(w * 1.12, h * 0.8); g.lineTo(w * 0.1, h * 1.1); g.fill();
    g.fillStyle = '#6d67e6'; g.fillRect(-10, h * 0.385, w + 20, h * 0.05);
    words(g, '9:00', w / 2, h * 0.225, 230, 700, '#fff'); words(g, 'Friday evening', w / 2, h * 0.105, 44, 600, '#dddbff'); island(g);
  };
  const drawShield = (g, w, h) => {
    g.fillStyle = '#E9E8F2'; g.fillRect(0, 0, w, h); island(g); words(g, '9:30', 118, 76, 40, 700, '#000');
    g.strokeStyle = '#3c3c43'; g.lineWidth = 11; g.lineJoin = g.lineCap = 'round'; const s = 5.6, x = w / 2 - 12 * s, y = h * 0.33; g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 1.9; g.stroke(new Path2D('M6 3h12M6 21h12M7 3v3c0 3 5 4.500 5 6s-5 3-5 6v3M17 3v3c0 3-5 4.500-5 6s5 3 5 6v3'.replaceAll('4.500', '4.5'))); g.restore();
    words(g, 'You\u2019ve hit today\u2019s limit', w / 2, h * 0.49, 55, 700, '#000'); lines(g, 'That\u2019s your combined time across your reels apps. It resets at midnight.', w / 2, h * 0.532, 37, 400, '#5a5a62', w * 0.76);
    g.fillStyle = '#4B45C6'; g.beginPath(); g.roundRect(54, h * 0.845, w - 108, 118, 59); g.fill(); words(g, 'Close', w / 2, h * 0.845 + 74, 42, 600, '#fff');
  };
  const CW = 640, CH = 1000, GAP = 26;
  const drawFeed = (g, w, h) => posts.forEach((p, i) => {
    const y = i * (CH + GAP) + GAP / 2; g.fillStyle = p[0]; g.beginPath(); g.roundRect(0, y, w, CH, 58); g.fill();
    lines(g, p[1], 40, y + CH - 118, 44, 700, '#fff', w - 90, 'left');
  });
  const lock = paper(PX, PY, drawLock), shield = paper(PX, PY, drawShield), feed = paper(CW, (CH + GAP) * posts.length, drawFeed);
  feed.wrapT = RepeatWrapping;
  /* the drawings on the posts are SVG, so they arrive a moment later */
  Promise.all([document.fonts.load(`700 40px ${FONT}`), document.fonts.load(`400 40px ${FONT}`), ...posts.map(p => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100">${p[2]}</svg>`); }))]).then(([, , ...pics]) => {
    for (const [t, d] of [[lock, drawLock], [shield, drawShield], [feed, drawFeed]]) { const c = t.image; const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); d(g, c.width, c.height); t.needsUpdate = true; }
    const g = feed.image.getContext('2d'); pics.forEach((p, i) => p && g.drawImage(p, CW / 2 - 200, i * (CH + GAP) + 230, 400, 400)); feed.needsUpdate = true; again();
  });
  const dark = paper(8, 8, (g, w, h) => { g.fillStyle = '#05040f'; g.fillRect(0, 0, w, h); });
  const above = new Plane(new Vector3(0, 1, 0), 0), below = new Plane(new Vector3(0, -1, 0), 0);
  const pane = face(SW, SH, SR), lit = map => new MeshBasicMaterial({ map, toneMapped: false });
  const under = put(pane, lit(lock), 0, 0, F + 0.012), over = put(pane, lit(shield), 0, 0, F + 0.02); over.material.clippingPlanes = [above];
  const glass = put(pane, new MeshPhysicalMaterial({ color: 0, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.03, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false }), 0, 0, F + 0.05); glass.renderOrder = 5;

  /* The feed: one belt that runs up the screen, over the top, down behind and back in at the bottom */
  const N = 260, belts = [0, 1, 2].map(n => {
    const g = new BufferGeometry(), pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [];
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(idx);
    const make = side => new MeshBasicMaterial({ map: feed, side, transparent: true, alphaTest: 0.5, toneMapped: false, clippingPlanes: [below] });
    const m = new Mesh(g, make(DoubleSide)); m.frustumCulled = false; m.renderOrder = 6; phone.add(m); return { m, g, pos, uv, n };
  });
  const BW = SW * 0.985, UNIT = BW * (CH + GAP) / CW * posts.length;        // how long one run of all the posts is
  function belt(b, grow, run) {
    b.m.visible = grow > 0.001; if (!b.m.visible) return;
    const r = 0.55 + grow * (wide ? 4.6 : 3.6), half = H / 2 + 0.04, L = 4 * half + 2 * Math.PI * r, seam = 2 * half + Math.PI * r * 0.8;        // the two ends of the strip meet behind the top bend, out of sight
    for (let i = 0; i <= N; i++) {
      const S = i / N * L - L + seam; let s = S < 0 ? S + L : S, y, z;
      if (s < 2 * half) { y = -half + s; z = 0; } else if ((s -= 2 * half) < Math.PI * r) { const a = s / r; y = half + Math.sin(a) * r; z = -(1 - Math.cos(a)) * r; } else if ((s -= Math.PI * r) < 2 * half) { y = half - s; z = -2 * r; } else { s -= 2 * half; const a = s / r; y = -half - Math.sin(a) * r; z = -2 * r + (1 - Math.cos(a)) * r; }
      z += F + 0.03; const v = -(S / UNIT) + run + b.n * 0.37;
      b.pos.set([-BW / 2, y, z, BW / 2, y, z], i * 6); b.uv.set([0, -v, 1, -v], i * 4);
    }
    b.g.attributes.position.needsUpdate = b.g.attributes.uv.needsUpdate = true;
    b.m.position.set([0, -1, 1][b.n] * (BW + 0.45) * grow, 0, b.n ? -0.15 : 0);        // the other two slide out from behind the first
  }

  /* The cap: a bar right across the window */
  const cap = new Mesh(new BoxGeometry(120, 1.15, 1), new MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); cap.position.z = 9; cap.renderOrder = 9; scene.add(cap);

  const beats = [...stage.querySelectorAll('.beat')].map(el => ({ el, from: +el.dataset.from, to: +el.dataset.to, first: el.classList.contains('open') }));
  const late = $('#late'), before = $('.beat.feeding'), after = $('.beat.stopped');
  let vw = 0, vh = 0, wide = false, shown = '', sharp = Math.min(devicePixelRatio || 1, 2), last = 0;
  function measure() {
    vw = stage.clientWidth; vh = stage.clientHeight; if (!vw || !vh) return; wide = vw / vh > 0.95;
    renderer.setPixelRatio(sharp); renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.updateProjectionMatrix(); stage.classList.toggle('tall', !wide); draw();
  }

  const TAU = Math.PI * 2, spot = new Vector3();
  function draw() {
    const t = last * LENGTH, X = wide ? Math.min(6.4, 2.6 * vw / vh) : 0;
    /* where the phone is */
    phone.position.x = X * key(t, [[0.9, 0], [1.7, 1], [2.3, 1], [3.1, 2.25], [4.1, 2.25], [4.8, 1.3], [4.95, 1.3], [5.6, -1.4], [6.45, -1.4], [7.05, 1.4], [7.9, 1.4], [8.5, -1.4]]);
    phone.position.y = (wide ? -0.55 : 4.3) * ease(part(t, 0.3, 1.2)) + key(t, [[0, wide ? -7.4 : -9.2], [1.15, 0]]);
    phone.rotation.x = key(t, [[0, -0.98], [1.15, 0], [1.9, 0.2], [3.6, 0.26], [4.75, 0.04]]);
    phone.rotation.z = key(t, [[0, 0.16], [1.1, 0], [2, -0.06], [3.7, 0.08], [4.7, 0]]);
    phone.rotation.y = key(t, [[0, -0.34], [1.05, 0], [1.9, -0.7], [3.7, 0.42], [4.75, -0.3], [4.95, -0.3], [5.6, TAU + 0.36], [6.45, TAU + 0.26], [7.05, TAU * 2 - 0.36], [7.9, TAU * 2 - 0.26], [8.5, TAU * 3 + 0.36], [9.4, TAU * 3 + 0.2]]);
    camera.position.z = (wide ? 41 : 60) * key(t, [[0, 0.82], [1.1, 1], [1.9, 1.16], [3.6, wide ? 1.42 : 1.3], [4.8, 1]]);

    /* the feed, and the night it eats */
    const run = part(t, 1.05, 3.75), fast = run * run * 0.6 + run * 0.4;
    belts.forEach(b => belt(b, t < 1 || t > 4.8 ? 0 : [0.02 + ease(part(t, 1.25, 2.3)), ease(part(t, 2.1, 3.1)), ease(part(t, 2.6, 3.6))][b.n], -fast * (2.6 + b.n * 0.5) - 0.02));
    const now = clock(21 * 60 + 167 * fast); if (now !== shown) late.textContent = shown = now;
    before.classList.toggle('gone', t > 2.5);

    /* the cap comes down and leaves quiet behind it */
    const reach = Math.tan(camera.fov * Math.PI / 360) * (camera.position.z - 9), k = part(t, 3.85, 4.75), y = mix(reach + 1.2, -reach - 1.2, k * k * (2 - k)), wiping = t > 3.85 && t < 4.75;
    cap.visible = wiping; cap.position.y = y;
    /* seen from the camera, the bar covers a flat line; the cut has to follow that line back to where the phone is */
    const cut = y * camera.position.z / (camera.position.z - 9);
    above.constant = t >= 4.75 ? 1e3 : t <= 3.85 ? -1e3 : -cut; below.constant = t >= 4.75 ? -1e3 : t <= 3.85 ? 1e3 : cut;
    const line = t >= 4.75 ? vh : t <= 3.85 ? 0 : (spot.set(0, y, 9).project(camera), (1 - spot.y) / 2 * vh), thick = wiping ? 1.15 / 4 / reach * vh : 0;
    before.style.clipPath = `inset(${line + thick}px -50vw -50vh -50vw)`; after.style.clipPath = `inset(-50vh -50vw ${vh - line + thick}px -50vw)`;

    /* what's on the screen; it only changes while the back is turned */
    const map = t < 0.98 ? lock : t < 4.8 ? dark : t < 5.28 ? shield : dark;
    if (under.material.map !== map) { under.material.map = map; }
    over.visible = t > 3.8 && t < 5.28;

    for (const b of beats) { const o = (b.first ? 1 : ease(part(t, b.from, b.from + 0.28))) * (1 - ease(part(t, b.to - 0.28, b.to))); b.el.style.opacity = o; b.el.style.visibility = o < 0.01 ? 'hidden' : ''; if (!b.el.matches('.feeding,.stopped')) b.el.style.translate = `0 ${b.first ? -part(t, 0.1, b.to) * 16 : (1 - ease(part(t, b.from, b.from + 0.4))) * 6 - ease(part(t, b.to - 0.3, b.to)) * 6}vh`; }
    stage.style.setProperty('--shade', part(t, 0.8, 1.2));
    renderer.render(scene, camera);
  }

  /* A device that can't keep up gets fewer pixels */
  let prev = 0, gaps = [];
  const size = new ResizeObserver(measure); measure(); size.observe(stage);
  belts.forEach(b => { b.m.visible = true; }); await renderer.compileAsync(scene, camera);      // so the first scroll doesn't stutter
  return {
    draw(p, time) {
      const gap = time - prev; prev = time; last = p; draw();
      if (gap > 0 && gap < 200) gaps.push(gap); if (gaps.length > 40) { const usual = gaps.sort((a, b) => a - b)[20]; gaps = []; if (usual > 26 && sharp > 1) { sharp = Math.max(1, sharp - 0.5); measure(); } }
    },
    stop() { size.disconnect(); renderer.dispose(); renderer.forceContextLoss(); }
  };
}
