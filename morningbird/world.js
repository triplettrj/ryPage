// The moving pixel world at the top of the page: six systems send blocks of data to one dashboard, under the bird.
// Plain WebGL 2. Every block is one copy of the same cube; the picture is drawn at half size and scaled up to keep hard pixels.
{
const stage = document.getElementById('world'), canvas = stage.querySelector('canvas'), tags = document.getElementById('tags');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'low-power' });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

if (!gl) stage.classList.add('flat');
else {
  const VS = `#version 300 es
  in vec3 a, n; in vec4 p; in vec3 s, c;
  uniform vec4 cam; uniform vec4 fit; uniform float t; out vec3 col;
  void main() {
    float cy = cos(p.w), sy = sin(p.w);
    float k = clamp(t * 1.5 - length(p.xz) * .055, 0., 1.); k = 1. - pow(1. - k, 3.);
    vec3 q = a * s * k, N = vec3(cy * n.x + sy * n.z, n.y, cy * n.z - sy * n.x);
    q = vec3(cy * q.x + sy * q.z, q.y, cy * q.z - sy * q.x) + p.xyz; q.y -= (1. - k) * 14.;
    float x = cam.x * q.x - cam.y * q.z, z = cam.y * q.x + cam.x * q.z;
    gl_Position = vec4(x * fit.x + fit.z, (q.y * cam.z - z * cam.w) * fit.y + fit.w, -(q.y * cam.w + z * cam.z) * .012, 1.);
    float l = N.y > .5 ? 1. : N.y < -.5 ? .4 : .7 + .12 * dot(N, vec3(-.75, 0., .75));
    col = mix(vec3(.05, .19, .15), c, l);
  }`;
  const FS = `#version 300 es
  precision mediump float; in vec3 col; out vec4 o; void main() { o = vec4(col, 1.); }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  ['a', 'n', 'p', 's', 'c'].forEach((name, i) => gl.bindAttribLocation(prog, i, name));
  gl.linkProgram(prog); gl.useProgram(prog);
  const U = Object.fromEntries(['cam', 'fit', 't'].map(k => [k, gl.getUniformLocation(prog, k)]));

  const cube = [];
  for (let ax = 0; ax < 3; ax++) for (const d of [-1, 1]) for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
    const a = [0, 0, 0], n = [0, 0, 0]; a[ax] = d / 2; a[(ax + 1) % 3] = u / 2; a[(ax + 2) % 3] = v / 2; n[ax] = d; cube.push(...a, ...n);
  }
  const cubeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
  // A batch of blocks: ten numbers each (place, turn, size, colour).
  function batch(max) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer(), data = new Float32Array(max * 10); let n = 0;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    [[2, 4, 0], [3, 3, 16], [4, 3, 28]].forEach(([i, size, off]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(i, 1); });
    return {
      clear() { n = 0; },
      add(x, y, z, sx, sy, sz, c, turn = 0) { if (n < max) data.set([x, y, z, turn, sx, sy, sz, c[0], c[1], c[2]], n++ * 10); },
      send() { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 10); },
      draw() { gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n); },
    };
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const C = Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, rgb(v)]));
  const G = ['#d6eadb', '#cbe3d2', '#dff0e3'].map(rgb), LANE = rgb('#8dbb9c'), PAD = rgb('#f4faf5'), SOIL = ['#5f9a80', '#4a8069', '#3c6e59'].map(rgb), LEAF = ['#3c7d66', '#4f9379', '#2f6a55'].map(rgb);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* ---------- what stands still ---------- */
  const SYSTEMS = [
    { name: 'Bookings', at: [-13, -2], c: C.c, via: [[-5, -2]] },
    { name: 'Payments', at: [-13, 6], c: C.y, via: [[-3, 6]] },
    { name: 'Messages', at: [-5, 14], c: C.m, via: [[-5, 10], [-1, 10]] },
    { name: 'Staff', at: [5, 13], c: C.b, via: [[5, 10], [1, 10]] },
    { name: 'Stock', at: [12, 7], c: C.o, via: [[3, 7]] },
    { name: 'Accounts', at: [13, -1], c: C.v, via: [[5, -1]] },
  ];
  const WALL = -5, lane = new Set;
  SYSTEMS.forEach((s, i) => {
    s.bar = i * 2 - 5; s.path = [s.at, ...s.via, [s.bar, WALL + 1]]; s.level = 2 + i * 3 % 5; s.shown = 0; s.next = .9 + i * .35;
    s.path.slice(1).forEach(([x, z], k) => { let [a, b] = s.path[k]; while (a !== x || b !== z) { lane.add(a + ',' + b); a += Math.sign(x - a); b += Math.sign(z - b); } lane.add(x + ',' + z); });
  });
  const land = batch(3200);
  for (let x = -17; x <= 17; x++) for (let z = -17; z <= 17; z++) {
    const e = Math.max(Math.abs(x), Math.abs(z)), corner = Math.abs(x) + Math.abs(z);
    if (corner > 28 || (e === 17 && rnd() < .45)) continue;
    const onLane = lane.has(x + ',' + z), pad = SYSTEMS.some(s => Math.abs(x - s.at[0]) < 3 && Math.abs(z - s.at[1]) < 3);
    land.add(x, 0, z, 1, 1, 1, pad ? PAD : onLane ? LANE : G[rnd() * 3 | 0]);
    if (e >= 15 || corner > 26) { const h = 1 + (rnd() * 4 | 0); land.add(x, -.5 - h / 2, z, 1, h, 1, SOIL[rnd() * 2 | 0]); }
  }
  [[27, 2, -1.5], [21, 2, -3.5], [14, 2, -5.5], [7, 2, -7.5]].forEach(([w, h, y], i) => land.add(0, y, 0, w, h, w, SOIL[Math.min(2, i)]));
  const tree = (x, z, h) => { land.add(x, 1 + h / 2, z, 1, h, 1, C.o); for (const [dx, dy, dz] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [1, 0, 1], [0, 2, 0]]) land.add(x + dx, h + 1.5 + dy, z + dz, 1, 1, 1, LEAF[rnd() * 3 | 0]); };
  [[-11, -13, 3], [-15, -9, 2], [-5, -14, 2], [12, -12, 3], [15, -7, 2]].forEach(a => tree(...a));
  // the dashboard
  land.add(0, 1, WALL, 9, 1, 4, SOIL[1]); land.add(0, 8, WALL, 15, 13, 1.4, C.p); land.add(0, 14.9, WALL, 16, .8, 2, C.w); land.add(0, 1.6, WALL, 16, .8, 2, C.w);
  for (const x of [-7.7, 7.7]) land.add(x, 8.2, WALL, .8, 13, 2, C.w);
  [[-5, 3, C.w], [-1.5, 2, C.g], [5.5, 1, C.m]].forEach(([x, w, c]) => land.add(x, 13, WALL + .8, w, .7, .3, c));
  // the six systems
  const put = (i, list) => { const [X, Z] = SYSTEMS[i].at; list.forEach(([x, y, z, a, b, c, col]) => land.add(X + x, y + .5 + b / 2, Z + z, a, b, c, col)); };
  put(0, [[0, 0, -1, 5, 4.4, 1, C.w], [0, 4.4, -1, 5, 1.4, 1.2, C.c], [-1.5, 5.8, -1, .6, .7, .6, C.p], [1.5, 5.8, -1, .6, .7, .6, C.p], ...[-1.5, -.5, .5, 1.5].flatMap(x => [1, 2.3].map(y => [x, y, -.4, .6, .6, .3, x > 1 && y < 2 ? C.c : C.d]))]);
  put(1, [0, 1, 2, 3, 4].flatMap(k => [[-.8, k * .8, -.5, 2.8, .8, 2, k % 2 ? C.o : C.y], [-.8, k * .8, -.5, 2, .8, 2.8, k % 2 ? C.o : C.y]]).concat([[1.4, 0, 1, 1.6, .8, 1.6, C.y], [1.4, .8, 1, 1.6, .8, 1.6, C.o]]));
  put(3, [[-1.2, 0, C.b], [1.2, 1, C.w]].flatMap(([x, z, c]) => [[x, 0, z - .5, 1.3, 1.2, .8, C.p], [x, 1.2, z - .5, 1.7, 1.8, 1, c], [x, 3, z - .5, 1.2, 1.2, 1.1, C.o], [x, 4.2, z - .5, 1.3, .5, 1.2, C.h]]));
  put(4, [[-1, 0, -.6, 2, 2, 2, C.o], [1.2, 0, -.4, 2, 2, 2, C.o], [0, 2, -.6, 2, 2, 2, C.o], [-1, .7, .45, 2.05, .5, .1, C.l], [1.2, .7, .65, 2.05, .5, .1, C.l], [0, 2.7, .45, 2.05, .5, .1, C.l]]);
  put(5, [[0, 0, 0, 4, 1, 3, C.v], [.2, 1, 0, 3.7, .5, 2.8, C.w], [0, 1.5, 0, 4, 1, 3, C.g], [-.2, 2.5, 0, 3.6, 1, 2.8, C.v], [0, 3.5, 0, 3.4, .5, 2.6, C.w]]);
  land.send();

  /* ---------- what moves ---------- */
  const live = batch(900), blocks = [], drift = Array.from({ length: 16 }, () => ({ x: rnd() * 44 - 22, z: rnd() * 44 - 22, y: rnd() * 34, s: .4 + rnd() * .7, v: .5 + rnd() }));
  const legs = p => p.slice(1).map(([x, z], i) => Math.abs(x - p[i][0]) + Math.abs(z - p[i][1]));
  let hop = 0; const SNOW = [1.42, 1.38, 1.4];              // over full white, so its shaded front still reads as white
  const launch = (s, delay = 0) => blocks.push({ s, d: -delay * 9, len: legs(s.path).reduce((a, b) => a + b) });
  function where(s, d) {
    if (d < 0) return null;
    let i = 0; const l = legs(s.path); while (i < l.length && d > l[i]) d -= l[i++];
    if (i === l.length) return [s.bar, 1.2 + d, WALL + 1.2];
    const [a, b] = s.path[i], [x, z] = s.path[i + 1]; return [a + Math.sign(x - a) * d, 1.2, b + Math.sign(z - b) * d];
  }
  function build(T, dt) {
    live.clear();
    for (const s of SYSTEMS) {
      if ((s.next -= dt) < 0) { launch(s); s.next = 1.5 + Math.random() * 1.6; }
      s.shown += (s.level - s.shown) * Math.min(1, dt * 7);
      live.add(s.bar, 2.4 + s.shown * .7, WALL + .85, 1.3, Math.max(.1, s.shown * 1.4), .5, s.c);
    }
    for (let i = blocks.length - 1; i >= 0; i--) {
      const b = blocks[i]; b.d += dt * 9;
      const top = 1 + b.s.shown * 1.4;
      if (b.d - b.len > top) { blocks.splice(i, 1); b.s.level = b.s.level >= 6 ? 2 : b.s.level + 1; continue; }
      [[0, 1.1], [1.2, .75], [2.1, .45]].forEach(([back, size]) => { const q = where(b.s, b.d - back); if (q) live.add(...q, size, size, size, b.s.c); });
    }
    const [mx, mz] = SYSTEMS[2].at, bob = Math.sin(T * 2) * .3;   // messages: a bubble with typing dots
    live.add(mx, 3.6 + bob, mz - .5, 5, 3, 1.2, C.w); live.add(mx - 1.4, 1.8 + bob, mz - .5, 1, 1, 1, C.w);
    [-1.3, 0, 1.3].forEach((x, i) => live.add(mx + x, 3.6 + bob + Math.max(0, Math.sin(T * 5 - i)) * .4, mz + .2, .7, .7, .3, C.g));
    for (const f of drift) { f.y += dt * f.v; if (f.y > 34) f.y = 0; const k = f.s * Math.sin(f.y / 34 * Math.PI); live.add(f.x, f.y - 6, f.z, k, k, k, C.w); }
    // the bird faces the viewer, so its two halves always match
    hop *= Math.pow(.2, dt); const y0 = 25 + Math.sin(T * 1.6) * .6 + hop * 2, beat = Math.sin(T * (5 + hop * 5)) * .8 - .1, u = .62, r = Math.SQRT1_2;
    const face = Math.PI / 4 - sway;
    for (const [x, y] of BIRD_CELLS) {
      const w = Math.max(0, Math.abs(x) - 2), X = x * u;
      live.add(X * Math.cos(face), y0 - y * u - beat * w * .42 * u, WALL - X * Math.sin(face), u * 1.08, u * 1.08, w ? u : u * 2.4, SNOW, face);
    }
    live.send();
  }

  /* ---------- the view ---------- */
  let ticking = false, sway = 0, aim = 0, W = 0, H = 0, unit = 1, T = 0, age = 0, last = 0, shown = true, paused = false;
  const pitch = .56, cp = Math.cos(pitch), sp = Math.sin(pitch), LOOK = 5.2;
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; unit = Math.min(W / 50, H / 47);
    canvas.width = Math.ceil(W / 2); canvas.height = Math.ceil(H / 2); gl.viewport(0, 0, canvas.width, canvas.height); draw();
  }
  function draw() {
    const yaw = Math.PI / 4 - sway, c = Math.cos(yaw), s = Math.sin(yaw), fx = 2 * unit / W, fy = 2 * unit / H;
    gl.uniform4f(U.cam, c, s, cp, sp); gl.uniform4f(U.fit, fx, fy, 0, -LOOK * fy); gl.uniform1f(U.t, age);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); land.draw(); live.draw();
    SYSTEMS.forEach((q, i) => { const [x, z] = q.at, X = c * x - s * z, Z = s * x + c * z; const left = i < 3, tag = tags.children[i], at = W / 2 + (X - (left ? 3.4 : 0)) * unit;
      tag.style.transform = `translate(${left ? '-100%,-50%' : '-50%,0'}) translate(${(left ? Math.max(at, tag.offsetWidth + 4) : at).toFixed(1)}px,${(H / 2 - (left ? (i ? 2 : 5) * cp - Z * sp - LOOK : .5 * cp - (Z + 3) * sp - LOOK) * unit).toFixed(1)}px)`; });
  }
  gl.enable(gl.DEPTH_TEST);
  tags.replaceChildren(...SYSTEMS.map(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.name; b.onclick = () => { if (still) return; for (let i = 0; i < 4; i++) launch(s, i * .22); hop = 1; }; return b; }));

  function frame(now) {
    if (!shown || paused) { ticking = false; last = 0; return; }
    requestAnimationFrame(frame);
    if (last && now - last < 30) return;                         // about 30 pictures a second is plenty for pixel art
    const dt = Math.min(.06, last ? (now - last) / 1000 : .03); last = now; T += dt; age += dt;
    sway += ((aim || Math.sin(T * .35) * .1) - sway) * dt * 3;
    build(T, dt); draw();
  }
  const go = () => { if (!ticking && shown && !paused && !still) { ticking = true; requestAnimationFrame(frame); } };
  build(0, 0);
  if (still) { age = 9; SYSTEMS.forEach(s => { s.shown = s.level; launch(s, 0); blocks.at(-1).d = 6; }); build(.4, 0); stage.classList.add('ready'); }
  else setTimeout(() => stage.classList.add('ready'), 1500);
  new ResizeObserver(resize).observe(stage);
  let near = true;
  const see = () => { shown = near && !document.hidden; go(); };
  new IntersectionObserver(es => { near = es.at(-1).isIntersecting; see(); }).observe(stage);
  document.addEventListener('visibilitychange', see);
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim = (e.offsetX / W - .5) * .7 || .001; });
  stage.addEventListener('pointerleave', () => { aim = 0; });
  document.addEventListener('motion', e => { paused = !e.detail; go(); });
  canvas.addEventListener('webglcontextlost', () => stage.classList.add('flat'));
}
}
