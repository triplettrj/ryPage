/* The galaxy. Six systems sit at the ends of six arms, and their points of light spiral into one source, the dashboard.
   Further down the page the same points gather into the MorningBird bird. Plain WebGL, no library: every point's place
   is worked out on the graphics chip from the time, so the page itself has almost nothing to do. */
{
const SYSTEMS = ['Booking', 'POS', 'Online shop', 'Payroll', 'Maintenance', 'Accounting'];
const world = document.getElementById('world'), tags = document.getElementById('tags'), finale = document.getElementById('finale');
const canvas = world.querySelector('canvas'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = canvas.getContext('webgl', { antialias: false, alpha: false });

const VERTEX = `
attribute vec4 a;   // arm (0-5), or 6 for the core and 7 for the far sky; then three random numbers
attribute vec4 b;   // place in the bird (x, y), and two more random numbers
uniform vec2 size, at; uniform float unit, dpr, t, turn, tilt, gather, bird, textEdge; uniform float sent[6];
varying vec3 tint; varying float glow, disc;
const float TAU = 6.2831853;
void main() {
  float shine = .5 + .5 * sin(t * (.6 + b.z * 1.8) + b.w * TAU), light, dot = 1.;
  vec3 p; tint = mix(vec3(.55, .95, .68), vec3(.93, 1., .95), step(.55, b.w));
  if (a.x < 5.5) {
    float life = fract(a.y + t * (.018 + .012 * a.z)), r = 1.04 * pow(1. - life, .8) + .02;
    float loose = (a.w - .5) * (b.z < .3 ? 1.9 : .62) * (.35 + .65 * r);
    float way = a.x * TAU / 6. + turn + 1.75 * log(r + .06) + loose;
    float thick = (fract(b.w * 17.3) - .5) * .16 * (1.1 - r * .6);
    p = vec3(cos(way) * r, thick, sin(way) * r);
    light = smoothstep(0., .1, life) * (.3 + .55 * shine) * (.55 + .75 * (1. - r)) * (b.z < .3 ? .6 : 1.);
    dot = .8 + 1.5 * pow(b.z, 5.);
    float since = -1.;
    for (int i = 0; i < 6; i++) if (abs(a.x - float(i)) < .5) since = sent[i];
    float wave = since < 0. ? 0. : exp(-pow((r - 1.02 + since / 2.2) / .07, 2.)) * step(.3, b.z);
    light += wave * .9; dot += wave * .5; tint = mix(tint, vec3(.8, 1., .86), wave);
  } else if (a.x < 6.5) {
    float r = .2 * pow(a.y, 2.2), way = a.z * TAU + turn * 3. + t * .25 / (.3 + r * 6.), up = (a.w - .5) * 1.5;
    p = vec3(cos(way) * r, up * r, sin(way) * r); light = .5 + .4 * shine; dot = 1. + b.z;
  } else { p = vec3(0.); float big = pow(b.z, 9.); light = .2 + .35 * shine * b.z - big * .22; dot = .7 + b.z * .8 + big * 4.6; }   // a few large, faint ones sit close to you
  disc = smoothstep(2., 4., dot) * step(6.5, a.x);

  float c = cos(tilt), s = sin(tilt), depth = p.z * c - p.y * s, near = 1. / (1. - .24 * depth);
  vec2 spot = at + vec2(p.x, p.z * s + -p.y * c) * near * unit;
  vec2 sky = vec2(a.y, a.z) * size;
  if (a.x > 6.5) { vec2 out_ = sky - at; float way = t * .006 * (.4 + b.z); spot = at + mat2(cos(way), sin(way), -sin(way), cos(way)) * out_ * (1. + .05 * sin(t * .13 + b.w * TAU)); near = 1.; }
  // on arrival the points form a hollow globe, which unwinds into the galaxy
  float in_ = smoothstep(0., 1., clamp(gather * 1.7 - .15 - a.w * .55, 0., 1.));
  float up = a.w * 2. - 1., round_ = sqrt(1. - up * up), spin = a.z * TAU + t * .25 + in_ * 1.6, front = sin(spin) * round_;
  float shell = .74 + .5 * pow(b.w, 14.);
  vec2 from = at + vec2(cos(spin) * round_, up) * shell * unit / (1. - .16 * front);
  spot = mix(from, spot, a.x > 6.5 ? 1. : in_);
  if (a.x < 6.5) { light = mix((.35 + .3 * front) * (.4 + .9 * b.z), light, in_); dot = mix(.7 + .9 * b.z, dot, in_); }
  // the bird: most points take a place in it, the rest keep circling behind
  float join = step(a.x, 6.5) * step(.16, a.z) * smoothstep(0., 1., clamp(bird * 1.7 - a.w * .7, 0., 1.));
  float beat = sin(t * 1.5) * .1 * b.x * b.x;
  vec2 perch = at + vec2(b.x * (1. - abs(beat) * .3), b.y - beat) * unit * 1.02 + vec2(sin(t * .9 + a.y * 50.), cos(t * .8 + a.z * 50.)) * 1.4;
  spot = mix(spot, perch, join);
  light = mix(light * (1. - .6 * step(.01, bird) * step(a.x, 6.5) * bird), .34 + .5 * shine * b.z, join); dot = mix(dot, .8 + .7 * b.z, join);
  light *= mix(1., .16 + .84 * smoothstep(textEdge - 60., textEdge + 130., spot.x), step(1., textEdge));   // quiet behind the words
  glow = light;
  gl_Position = vec4(spot / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = dot * near * dpr * 3.1;
}`;
const PIXEL = `precision mediump float; varying vec3 tint; varying float glow, disc;
void main() { float d = length(gl_PointCoord - .5) * 2.; float k = max(0., 1. - d); gl_FragColor = vec4(tint * glow * mix(k * k * 1.1 + smoothstep(.5, .1, d) * .7, smoothstep(1., .8, d), disc), 1.); }`;
const GLOW_V = `attribute vec2 a; uniform vec2 size, at; uniform float reach; varying vec2 v; void main() { v = a; gl_Position = vec4((at + a * reach) / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const GLOW_P = `precision mediump float; varying vec2 v; uniform float power; void main() { float d = length(v), k = max(0., 1. - d); float g = (.02 / (d * d + .02)) * k * .62 + k * k * k * .16; gl_FragColor = vec4(mix(vec3(.32, .85, .5), vec3(.94, 1., .96), g) * g * power, 1.); }`;

function program(v, f) {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
const stars = gl && program(VERTEX, PIXEL), glow = stars && program(GLOW_V, GLOW_P);
if (!glow) { world.classList.add('flat'); finale.classList.add('flat'); }
else {
  const U = {}; for (const n of ['size', 'at', 'unit', 'dpr', 't', 'turn', 'tilt', 'gather', 'bird', 'textEdge', 'sent']) U[n] = gl.getUniformLocation(stars, n);
  const G = {}; for (const n of ['size', 'at', 'reach', 'power']) G[n] = gl.getUniformLocation(glow, n);

  /* The points. The random numbers are seeded, so the still picture is the same every time */
  const small = Math.min(innerWidth, innerHeight) < 700, ARM = small ? 900 : 1500, CORE = small ? 500 : 800, SKY = small ? 220 : 620;
  const count = ARM * 6 + CORE + SKY, data = new Float32Array(count * 8);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pen = document.createElement('canvas').getContext('2d'), shape = new Path2D(BIRD);
  for (let i = 0; i < count; i++) {
    let x, y; do { x = rnd() * 100; y = rnd() * 56; } while (!pen.isPointInPath(shape, x, y));
    data.set([i < ARM * 6 ? i % 6 : i < ARM * 6 + CORE ? 6 : 7, rnd(), rnd(), rnd(), (x - 50) / 50, (y - 28) / 50, rnd(), rnd()], i * 8);
  }
  const points = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const square = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  let W = 0, H = 0, dpr = 1, at = [0, 0], unit = 1, edge = 0, home = world;
  let t = 20, turn = .35, lean = 0, aim = 0, gather = still ? 1 : 0, bird = 0, paused = false, ticking = false, last = 0, next = 3;
  const sent = new Float32Array(6).fill(-1), TILT = .5;

  tags.replaceChildren(...SYSTEMS.map((name, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => send(i); return b; }));
  const send = i => { if (!still) sent[i] = 0; };

  function resize() {
    W = home.clientWidth; H = home.clientHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const wide = innerWidth > 900;
    if (home === world) {
      const words = document.querySelector('.pitch').getBoundingClientRect(), room = wide ? W - words.right : W;
      at = wide ? [words.right + room * .5, H * .5] : [W / 2, H * .5];
      unit = wide ? Math.min(room * .42, H * .62) : Math.min(W * .4, H * .62); edge = wide ? words.right : 0;
    } else { at = wide ? [W * .72, H * .5] : [W / 2, H - W * .36]; unit = wide ? Math.min(W * .2, H * .62) : W * .4; edge = wide ? W * .44 : 0; }
    draw();
  }
  function draw() {
    const tilt = TILT + (still ? 0 : Math.sin(t * .11) * .05), spin = turn + lean;
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glow); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(G.size, W, H); gl.uniform2f(G.at, ...at); gl.uniform1f(G.reach, unit * (.75 + .5 * bird));
    gl.uniform1f(G.power, gather * gather * (1 - .75 * bird) * (.92 + .08 * Math.sin(t * 1.3))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(stars); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.uniform2f(U.size, W, H); gl.uniform2f(U.at, ...at); gl.uniform1f(U.unit, unit); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.t, t); gl.uniform1f(U.turn, spin);
    gl.uniform1f(U.tilt, tilt); gl.uniform1f(U.gather, gather); gl.uniform1f(U.bird, bird); gl.uniform1f(U.textEdge, edge); gl.uniform1fv(U.sent, sent);
    gl.drawArrays(gl.POINTS, 0, count);
    if (home !== world) return;
    [...tags.children].forEach((b, i) => {
      const way = i * Math.PI / 3 + spin + 1.75 * Math.log(1.1), z = Math.sin(way) * 1.04, near = 1 / (1 - .24 * z * Math.cos(tilt)), half = b.offsetWidth / 2 + 6;
      const x = at[0] + Math.cos(way) * 1.04 * near * unit, y = at[1] + z * Math.sin(tilt) * near * unit;
      b.style.transform = `translate(-50%,-50%) translate(${Math.max(edge + half, Math.min(W - half, x)).toFixed(1)}px,${y.toFixed(1)}px)`;
      b.classList.toggle('lit', sent[i] >= 0 && sent[i] < .7);
    });
  }
  function frame(now) {
    if (!home || paused || document.hidden) { ticking = false; last = 0; return; }
    requestAnimationFrame(frame);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    t += dt; turn += dt * .045; lean += (aim - lean) * dt * 2.5; gather = Math.min(1, gather + dt / 4.2);
    if (home === finale) bird = Math.min(1, bird + dt / 3.4);
    for (let i = 0; i < 6; i++) if (sent[i] >= 0 && (sent[i] += dt) > 2.6) sent[i] = -1;
    if (home === world && (next -= dt) < 0) { send(Math.random() * 6 | 0); next = 1.6; }                 // every so often a system sends something in
    draw();
  }
  const go = () => { if (!ticking && home && !paused && !still && !document.hidden) { ticking = true; requestAnimationFrame(frame); } };

  /* One canvas serves both places: it moves to whichever is on screen, and stops when neither is */
  const seen = new Map([[world, true], [finale, false]]);
  const watch = (place, threshold) => new IntersectionObserver(es => {
    seen.set(place, es.at(-1).isIntersecting);
    const to = seen.get(finale) ? finale : seen.get(world) ? world : null;
    if (to && canvas.parentNode !== to) { to.prepend(canvas); bird = to === finale && still ? 1 : 0; gather = 1; home = to; resize(); }
    home = to; go();
  }, { threshold }).observe(place);
  watch(world, .02); watch(finale, .3);                                  // the bird waits until enough of its place shows
  new ResizeObserver(() => { if (home) resize(); }).observe(world);
  document.fonts.ready.then(() => { if (home) resize(); });
  document.addEventListener('visibilitychange', go);
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim = (e.clientX / innerWidth - .5) * .5; });
  hero.addEventListener('pointerleave', () => { aim = 0; });
  document.addEventListener('motion', e => { paused = !e.detail; go(); });
  canvas.addEventListener('webglcontextlost', () => { world.classList.add('flat'); finale.classList.add('flat'); });
  resize(); world.classList.add('ready'); go();
}
}
