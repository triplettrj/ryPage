// Night Noises' scroll film: a 3D iPhone goes to bed, hears the night, comes apart to show what each part does, and wakes up.
// Copied from public/nightnoises/film.js and scroll.js.
import * as T from './three.js';

const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => (x = clamp(x)) * x * (3 - 2 * x);
const span = (p, a, b) => clamp((p - a) / (b - a));
/** Follows [position, value] stops, easing between them. */
const track = (p, stops) => {
  if (p <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (p < stops[i][0]) {
    const [a, x] = stops[i - 1], [b, y] = stops[i];
    return x + (y - x) * ease((p - a) / (b - a));
  }
  return stops.at(-1)[1];
};

const W = 3.62, H = 7.58, R = 0.52;
const PALE = '#d9d0ff', INK = '#17123f', FART = '#8fdc70', LILAC = '#9e8cff', BLUE = '#59bfff', MOON = '#ffd166', CORAL = '#ff7d6b';

const rounded = (w, h, r) => {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};
/** A flat rounded face whose picture fills it edge to edge. */
const face = (w, h, r) => {
  const g = new T.ShapeGeometry(rounded(w, h, r), 14), at = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  return g;
};
const slab = (w, h, r, depth, bevel = 0.06) => {
  const g = new T.ExtrudeGeometry(rounded(w - bevel * 2, h - bevel * 2, r - bevel), { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 14 });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
};

// ---- Pictures on the layers

function picture(ground, draw) {
  const c = document.createElement('canvas'), w = 512, h = Math.round(w * H / W);
  c.width = w; c.height = h;
  const pen = c.getContext('2d');
  pen.fillStyle = ground; pen.fillRect(0, 0, w, h);
  pen.lineCap = 'round'; pen.textAlign = 'center'; pen.textBaseline = 'middle';
  draw(pen, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const box = (pen, x, y, w, h, r, fill) => { pen.fillStyle = fill; pen.beginPath(); pen.roundRect(x, y, w, h, r); pen.fill(); };

const microphone = () => picture(LILAC, (pen, w, h) => {
  pen.strokeStyle = INK; pen.lineWidth = 13;
  for (let i = 0; i < 38; i++) {
    const y = 60 + i * (h - 120) / 37, loud = 0.12 + 0.88 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 1.7 + 1)) * (i > 12 && i < 30 ? 1 : 0.45);
    pen.beginPath(); pen.moveTo(w / 2 - loud * 190, y); pen.lineTo(w / 2 + loud * 190, y); pen.stroke();
  }
});
const detector = () => picture(INK, (pen, w, h) => {
  const names = ['Farts', 'Snoring', 'Sleep talk', 'Coughs', 'Laughing', 'Crying', 'Gasps', 'Sneezes', 'Burps', 'Hiccups', 'Baby', 'Pets', 'Flushes', 'Storms', 'Sirens', 'Bumps'];
  const tall = (h - 60) / 8, wide = (w - 60) / 2;
  names.forEach((name, i) => {
    const x = 30 + (i % 2) * wide, y = 30 + Math.floor(i / 2) * tall, on = i === 0;
    box(pen, x + 7, y + 7, wide - 14, tall - 14, 30, on ? FART : '#3a3280');
    pen.fillStyle = on ? INK : '#cfc6ff';
    pen.font = on ? '46px "Bagel Fat One"' : '600 34px Figtree'; pen.fillText(name, x + wide / 2, y + tall / 2 + 2);
  });
});
const clips = () => picture(FART, (pen, w, h) => {
  const rows = 6, tall = (h - 60) / rows;
  for (let i = 0; i < rows; i++) {
    const y = 30 + i * tall;
    box(pen, 30, y + 9, w - 60, tall - 18, 34, INK);
    pen.fillStyle = MOON; pen.beginPath(); pen.arc(104, y + tall / 2, 36, 0, 7); pen.fill();
    pen.fillStyle = INK; pen.beginPath(); pen.moveTo(93, y + tall / 2 - 17); pen.lineTo(93, y + tall / 2 + 17); pen.lineTo(121, y + tall / 2); pen.fill();
    pen.strokeStyle = '#fff'; pen.lineWidth = 8;
    const n = [9, 17, 12, 19, 7, 14][i];
    for (let j = 0; j < n; j++) {
      const a = 8 + 34 * Math.abs(Math.sin(j * 1.9 + i)) * Math.sin((j + 1) / (n + 1) * Math.PI);
      pen.beginPath(); pen.moveTo(172 + j * 15, y + tall / 2 - a); pen.lineTo(172 + j * 15, y + tall / 2 + a); pen.stroke();
    }
  }
});
const reasons = () => picture(MOON, (pen, w, h) => {
  // Farts an hour with and without each food, as bars.
  pen.fillStyle = INK; pen.font = '62px "Bagel Fat One"'; pen.fillText('With beans', w / 2, 84);
  const base = h / 2 - 30, dots = [3, 4, 6, 7, 5, 8, 6];
  const heap = (list, floor, color) => list.forEach((n, i) => { for (let j = 0; j < n; j++) { pen.fillStyle = color; pen.beginPath(); pen.arc(70 + i * 62, floor - j * 44, 20, 0, 7); pen.fill(); } });
  heap(dots, base, '#5140cf');
  pen.strokeStyle = INK; pen.lineWidth = 8;
  for (const y of [base + 32, h - 58]) { pen.beginPath(); pen.moveTo(40, y); pen.lineTo(w - 40, y); pen.stroke(); }
  pen.fillStyle = INK; pen.fillText('Without', w / 2, base + 140);
  heap([1, 2, 1, 3, 2, 1, 2], h - 90, '#5140cf');
});

// ---- The set

const matte = (color, more) => new T.MeshStandardMaterial({ color, roughness: 0.78, ...more });

function cloud(material, seed) {
  const g = new T.Group(), ball = new T.IcosahedronGeometry(1, 4);
  [[0, 0, 0, 1], [0.95, -0.12, 0.1, 0.72], [-0.92, -0.16, 0, 0.76], [0.42, 0.6, -0.1, 0.66], [-0.42, 0.55, 0.16, 0.62], [0.1, -0.3, 0.55, 0.7]].forEach(([x, y, z, s], i) => {
    const m = new T.Mesh(ball, material);
    m.position.set(x, y, z); m.scale.setScalar(s * (0.9 + 0.2 * Math.sin(seed * 3 + i * 2)));
    g.add(m);
  });
  return g;
}
function letterZ(material) {
  const s = new T.Shape();
  [[-0.7, 0.8], [0.7, 0.8], [0.7, 0.42], [-0.12, -0.42], [0.7, -0.42], [0.7, -0.8], [-0.7, -0.8], [-0.7, -0.42], [0.12, 0.42], [-0.7, 0.42]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new T.Group(), shape = new T.ExtrudeGeometry(s, { depth: 0.3, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 4 });
  shape.translate(0, 0, -0.15);
  g.add(new T.Mesh(shape, material));
  return g;
}
function bubble(material, ink) {
  const g = new T.Group();
  g.add(new T.Mesh(slab(2.3, 1.5, 0.7, 0.5, 0.16), material));
  const tail = new T.Mesh(new T.SphereGeometry(0.26, 20, 14), material);
  tail.position.set(-0.8, -0.95, 0); g.add(tail);
  for (const x of [-0.55, 0, 0.55]) { const d = new T.Mesh(new T.SphereGeometry(0.15, 18, 12), ink); d.position.set(x, 0, 0.27); d.scale.z = 0.5; g.add(d); }
  return g;
}

const SHOTS = [[-1, .15, 'Lights out.', 'Put your iPhone face down by the pillow and forget about it.', 1], [.19, .385, 'It hears everything.', 'Farts, snores, sleep talk, the dog. Sixteen kinds of sound, all night, with the screen locked.', 1],
  [.455, .535, 'One ear open', 'The microphone listens from lights out until you get up.'], [.545, .615, 'A nose for farts', 'Farts were too good to leave to the standard detector, so they get their own.'],
  [.625, .695, 'Only the good bits', 'It keeps a short clip around each sound and never saves the whole night.'], [.705, .775, 'Beans, meet evidence', 'Nights with a food go up against nights without it.'], [.835, 2, 'By morning, it knows.', 'Read the report, then see which dinner looks guilty.']];
/* The scroll goes quicker here than on Night Noises' own page: [how far down, moment in the film] */
const PACE = [[0, .05], [.42, .385], [.86, .775], [1, .885]];

export async function mount(stage) {
  const canvas = document.createElement('canvas'), shots = SHOTS.map(([a, b, title, words, high]) => {
    const el = document.createElement('div'); el.className = high ? 'shot high' : 'shot'; el.innerHTML = `<h3>${title}</h3><p>${words}</p>`; return [el, a, b];
  });
  stage.append(canvas, ...shots.map(x => x[0]));

  await Promise.all(['46px "Bagel Fat One"', '600 34px Figtree'].map(f => document.fonts.load(f)));
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.5, 80);

  // A studio of soft panels, only seen as reflections in the metal and glass.
  const studio = new T.Scene();
  const panel = (color, power, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  studio.add(new T.Mesh(new T.BoxGeometry(30, 30, 30), new T.MeshBasicMaterial({ color: '#2a2360', side: T.BackSide })));
  panel('#fff3d6', 9, -6, 7, 6, 5, 9); panel('#b8a8ff', 6, 9, 2, 2, 3, 12); panel('#ffffff', 4, 0, 12, -2, 12, 4); panel('#ff9d6b', 3, -8, -6, -5, 6, 4);
  const maker = new T.PMREMGenerator(renderer);
  scene.environment = maker.fromScene(studio, 0.03).texture;
  scene.environmentIntensity = 0.55;
  maker.dispose();

  const sky = new T.HemisphereLight('#cfc4ff', '#3a2a78', 1.6), key = new T.DirectionalLight('#fff0cc', 3);
  key.position.set(-7, 14, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  const gas = new T.PointLight(FART, 0, 9, 1.4);
  scene.add(sky, key, gas);

  // Phone
  const phone = new T.Group(), body = new T.Group(), front = new T.Group();
  const metal = new T.MeshPhysicalMaterial({ color: '#a7a1c4', metalness: 0.92, roughness: 0.3, clearcoat: 0.3 });
  const shell = new T.Mesh(slab(W + 0.24, H + 0.24, R + 0.12, 0.46, 0.09), metal);
  body.add(shell);
  const bump = new T.Mesh(slab(1.75, 1.85, 0.5, 0.16, 0.05), metal);
  bump.position.set(0.85, 2.75, -0.27); body.add(bump);
  const glassy = new T.MeshPhysicalMaterial({ color: '#0b0b18', roughness: 0.08, metalness: 0.2, clearcoat: 1 });
  for (const [x, y] of [[1.25, 3.15], [1.25, 2.35], [0.47, 2.75]]) {
    const ring = new T.Mesh(new T.CylinderGeometry(0.34, 0.36, 0.16, 40), metal), lens = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.18, 40), glassy);
    for (const m of [ring, lens]) { m.rotation.x = Math.PI / 2; m.position.set(x, y, -0.38); body.add(m); }
  }
  const pane = new T.Mesh(slab(W + 0.12, H + 0.12, R + 0.06, 0.1, 0.04), glassy);
  front.add(pane);
  const loader = new T.TextureLoader(), screens = {};
  await Promise.all(['tonight', 'rec', 'report', 'why'].map(async (name, i) => {
    const map = await loader.loadAsync(new URL(`${name}.webp`, import.meta.url).href);
    map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const m = new T.Mesh(face(W, H, R), new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
    m.position.z = 0.056 + i * 0.003; m.renderOrder = i;
    screens[name] = m; front.add(m);
  }));
  phone.add(body, front);
  const layers = [[microphone, LILAC], [detector, '#3a3280'], [clips, FART], [reasons, MOON]].map(([draw, color]) => {
    const g = new T.Group(), side = matte(color, { roughness: 0.5 }), top = matte('#ffffff', { map: draw(), roughness: 0.6 });
    g.add(new T.Mesh(slab(W, H, R, 0.2, 0.05), side));
    const art = new T.Mesh(face(W - 0.1, H - 0.1, R - 0.05), top); art.position.z = 0.102; g.add(art);
    phone.add(g);
    return { g, side, top, color: new T.Color(color) };
  });
  scene.add(phone);

  // Bed
  const bed = new T.Group(), linen = matte('#efeaff', { roughness: 0.95 });
  const sheet = new T.Mesh(slab(30, 15, 1.4, 1.6, 0.5), matte('#b9acf7', { roughness: 0.95 }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, -0.8, 1); bed.add(sheet);
  const soft = new T.SphereGeometry(1, 72, 48), at = soft.attributes.position, bend = v => Math.sign(v) * Math.abs(v) ** 0.52;
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i), px = bend(x), pz = bend(z), edge = Math.max(Math.abs(px), Math.abs(pz));
    at.setXYZ(i, px * 4.6, Math.sign(y) * Math.abs(y) ** 0.8 * (1.35 - 0.5 * edge ** 3) + 0.05 * Math.sin(px * 7 + pz * 5) * y, pz * 2.9);
  }
  soft.computeVertexNormals();
  const pillow = new T.Mesh(soft, linen); pillow.position.set(-3.3, 1, -0.7); pillow.rotation.y = 0.16; bed.add(pillow);
  const quilt = new T.Group();
  for (let i = 0; i < 9; i++) { const s = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 30, 28), matte(i % 2 ? '#8b7df0' : '#6f5fe0', { roughness: 0.95 })); s.rotation.z = Math.PI / 2; s.position.set(0, 0.12, 4.5 + i * 1.02); s.scale.y = 1; quilt.add(s); }
  bed.add(quilt);
  scene.add(bed);
  scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  for (const m of Object.values(screens)) m.castShadow = m.receiveShadow = false;

  // Sounds in the room
  const green = matte(FART, { roughness: 0.6 }), lilac = matte(LILAC, { roughness: 0.5 }), blue = matte(BLUE, { roughness: 0.5 }), dark = matte(INK);
  const noises = Array.from({ length: 24 }, (_, i) => {
    const kind = i % 5 === 1 ? 'z' : i % 5 === 3 ? 'talk' : 'fart', g = kind === 'z' ? letterZ(lilac) : kind === 'talk' ? bubble(blue, dark) : cloud(green, i);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(g);
    const turn = i * 2.399;
    return { g, kind, lands: 0.235 + i / 24 * 0.135, turn, wide: 6.5 + (i * 7 % 5) * 0.7, high: 1 + (i * 11 % 7) * 0.4, size: (kind === 'fart' ? 0.52 : 0.46) * (0.8 + (i * 5 % 7) / 12) };
  });

  // ---- Drawing one moment

  let small = false, wide = 1;
  const peels = [0.462, 0.537, 0.617, 0.697], tint = new T.Color(), here = new T.Vector3();
  const LIE = Math.PI / 2;
  function pose(p, life) {
    const open = track(p, [[0.40, 0], [0.48, 1], [0.77, 1], [0.83, 0]]), night = track(p, [[0.066, 0], [0.078, 1], [0.79, 1], [0.87, 0]]);
    const flat = track(p, [[0.05, 0], [0.16, 1], [0.37, 1], [0.46, 0]]);
    const side = small ? track(p, [[0.38, 0], [0.47, -0.45], [0.78, -0.45], [0.87, 0]]) : track(p, [[0.38, 0], [0.47, 3.1], [0.78, 3.1], [0.87, 3.4]]);
    const lift = small ? track(p, [[0.38, 0], [0.47, 1.5], [0.78, 1.5], [0.87, 1.75]]) : 0;

    // Turn once in the air, land face down, get up, come apart, close, face the reader.
    phone.rotation.order = 'YXZ';
    phone.rotation.y = track(p, [[0, -0.5], [0.16, Math.PI * 2 - 0.22], [0.37, Math.PI * 2 - 0.22], [0.48, Math.PI * 2 - 0.86], [0.78, Math.PI * 2 - 0.72], [0.88, Math.PI * 2 - (small ? 0 : 0.24)]]) + (1 - flat) * 0.03 * Math.sin(life * 0.7);
    phone.rotation.x = track(p, [[0, 0.1], [0.05, 0.1], [0.155, LIE], [0.37, LIE], [0.47, 0.2], [0.78, 0.2], [0.88, 0.02]]);
    phone.rotation.z = track(p, [[0, 0.16], [0.14, 0], [0.4, 0], [0.48, 0.08], [0.78, 0.08], [0.88, 0]]);
    const bounce = p > 0.155 && p < 0.2 ? Math.abs(Math.sin(span(p, 0.155, 0.2) * Math.PI * 2)) * 0.28 * (1 - span(p, 0.155, 0.2)) : 0;
    phone.position.set(track(p, [[0, 0], [0.15, small ? 2 : 3.6], [0.37, small ? 2 : 3.6], [0.47, side], [1, side]]),
      track(p, [[0, small ? -1.3 : -1.6], [0.08, small ? 0.4 : -1.15], [0.155, -2.06], [0.37, -2.06], [0.47, lift], [1, lift]]) + bounce + (1 - flat) * 0.08 * Math.sin(life * 1.1),
      track(p, [[0, 0], [0.155, 0.6], [0.37, 0.6], [0.47, 0], [1, 0]]));
    phone.scale.setScalar(small ? track(p, [[0, 0.82], [0.155, 0.62], [0.37, 0.62], [0.47, 0.67], [0.8, 0.67], [0.88, 0.78]]) : track(p, [[0, 0.73], [0.155, 0.62], [0.37, 0.62], [0.47, 0.86], [0.8, 0.86], [0.88, 1]]));

    // The bed rises to meet it and sinks away after.
    bed.position.y = track(p, [[0, -13], [0.12, -2.4], [0.38, -2.4], [0.46, -15]]);
    bed.visible = p < 0.46; quilt.position.z = small ? 3.4 : 0; bed.scale.setScalar(small ? 0.72 : 1);
    pillow.scale.y = 1 + 0.015 * Math.sin(life * 1.4);

    // Layers
    const gap = 1.42 * open, back = 1 - ease(span(p, 0.772, 0.815));
    // Each layer lifts away in turn to uncover the next one, and they all come home together.
    const peel = i => (i > 3 ? 0 : ease(span(p, peels[i], peels[i] + 0.034)) * back);
    const place = (g, i, z) => { const k = peel(i); g.position.set(-k * 1.2, k * 12, z + k * 2); g.rotation.x = -k * 0.5; };
    place(front, 0, 0.2 + gap * 2.5); body.position.z = -gap * 2.5;
    layers.forEach((l, i) => {
      l.g.visible = open > 0.02;
      place(l.g, i + 1, gap * (1.5 - i));
      const shade = 1 - 0.6 * open * (1 - peel(i)) * back * span(p, 0.44, 0.47);
      l.side.color.copy(l.color).multiplyScalar(shade); l.top.color.setScalar(shade);
    });

    // Which screen is on
    const on = { tonight: 1, rec: span(p, 0.03, 0.06), report: span(p, 0.78, 0.82), why: span(p, 0.895, 0.92) };
    for (const k in screens) { screens[k].material.opacity = on[k]; screens[k].visible = on[k] > 0; }

    // Noises come out of the dark and into the phone.
    let glow = 0;
    noises.forEach((n, i) => {
      const t = span(p, n.lands - 0.13, n.lands), g = n.g;
      g.visible = t > 0 && t < 1;
      if (!g.visible) return;
      const come = t ** 1.7, a = n.turn + come * 2.4 + 0.12 * Math.sin(life + i), r = n.wide * (small ? 0.55 : 1) * (1 - come);
      here.copy(phone.position);
      g.position.set(here.x * come + Math.cos(a) * r + (1 - come) * 0.4, here.y + 0.3 + n.high * (1 - come) + 0.15 * Math.sin(life * 1.3 + i), here.z + Math.sin(a) * r * 0.55);
      g.scale.setScalar(n.size * (small ? 0.72 : 1) * ease(t * 5) * (1 - ease(span(t, 0.8, 1)) * 0.92));
      g.rotation.set(0.1 * Math.sin(life + i), n.kind === 'fart' ? life * 0.25 + i : 0.3 * Math.sin(life * 0.8 + i), 0.18 * Math.sin(life * 0.9 + i * 2));
      if (n.kind === 'fart') glow = Math.max(glow, span(t, 0.75, 1));
    });
    gas.position.copy(phone.position).setY(phone.position.y + 1.9); gas.intensity = glow * 14;

    key.intensity = 3.4 - 1.7 * night; key.color.set('#fff0cc').lerp(tint.set('#c8c0ff'), night);
    sky.intensity = 1.9 - 0.9 * night;
    scene.environmentIntensity = 0.75 - 0.2 * night;

    const high = track(p, [[0, 1], [0.13, 9.5], [0.37, 9.5], [0.47, 1.2], [1, 0.4]]);
    const far = (small ? 21.5 : 18.5) * track(p, [[0, 1], [0.13, small ? 1.22 : 1.05], [0.36, small ? 1.14 : 0.94], [0.45, 1.14], [0.52, 1], [0.76, 1], [0.8, 1.08], [0.9, 1]]);
    camera.position.set(0, high, Math.sqrt(Math.max(1, far * far - high * high)));
    camera.lookAt(0, track(p, [[0, 0], [0.13, small ? 0.6 : 0.4], [0.37, small ? 0.6 : 0.4], [0.47, 0], [1, 0]]), 0);
  }

  let last = 0, sharp = Math.min(devicePixelRatio || 1, 2);
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    small = w < 900 && h > w * 0.9; wide = w / h;
    renderer.setPixelRatio(sharp); renderer.setSize(w, h, false);
    camera.aspect = wide; camera.fov = wide < 1 ? 34 : wide < 1.35 ? 36 : 30; camera.updateProjectionMatrix();
  }
  const size = new ResizeObserver(() => { fit(); if (last) { pose(now, last / 1000); renderer.render(scene, camera); } });
  let now = 0;
  fit(); pose(.5, 0); await renderer.compileAsync(scene, camera); size.observe(canvas);      // so the first scroll doesn't stutter
  let slow = 0, frames = 0;
  return {
    alive: true,      // things float about in it, so it is drawn on every frame while it is on screen
    draw(q, time) {
      const i = Math.max(1, PACE.findIndex(s => s[0] >= q)), [a, x] = PACE[i - 1], [b, y] = PACE[i], p = now = x + (y - x) * span(q, a, b);
      for (const [el, a, b] of shots) {
        const inn = a < 0 ? 1 : ease(span(p, a, a + .022)), out = ease(span(p, b - .018, b)), o = inn * (1 - out);
        el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.opacity = o.toFixed(3); el.style.setProperty('--y', `${((1 - inn) * 46 - out * 46).toFixed(1)}px`);
      }
      // A device that can't keep up gets a softer picture instead of a jerky one.
      const gap = time - last; last = time;
      if (gap > 0 && gap < 400 && ++frames > 20) { slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && sharp > 1) { sharp = Math.max(1, sharp - 0.5); slow = 0; fit(); } }
      pose(p, time / 1000);
      renderer.render(scene, camera);
    },
    stop() { size.disconnect(); renderer.dispose(); renderer.forceContextLoss(); },
  };
}
