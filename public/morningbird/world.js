/* The sphere. Thousands of points of light make a calm globe around one source, the dashboard. When something happens
   in a system, a single light leaves the globe beside that system's name and glides in to the source, one at a time.
   Further down the page the same points gather into the MorningBird bird. Plain WebGL, no library: every point's place
   is worked out on the graphics chip from the time, so the page itself has almost nothing to do. */
{
const SYSTEMS = ['Booking', 'POS', 'Online shop', 'Payroll', 'Maintenance', 'Accounting'];
const world = document.getElementById('world'), tags = document.getElementById('tags'), finale = document.getElementById('finale');
const canvas = world.querySelector('canvas'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = canvas.getContext('webgl', { antialias: false, alpha: false });

const VERTEX = `
attribute vec4 a;   // 0 for the globe, 6 for the source, 7 for the far sky, 8-13 for the light each system sends; then three random numbers
attribute vec4 b;   // place in the bird (x, y), and two more random numbers
uniform vec2 size, at; uniform float unit, dpr, t, turn, gather, bird, textEdge; uniform float sent[6];
varying vec3 tint; varying float glow, disc;
const float TAU = 6.2831853, TRIP = 2.8;
void main() {
  float shine = .5 + .5 * sin(t * (.6 + b.z * 1.8) + b.w * TAU), light, dot = 1.;
  vec2 spot; float near = 1.; tint = mix(vec3(.55, .95, .68), vec3(.93, 1., .95), step(.55, b.w));
  if (a.x < .5) {                                      // the globe: hollow, slowly turning, a few points straying from it
    float up = a.w * 2. - 1., round_ = sqrt(1. - up * up), spin = a.z * TAU + turn, front = sin(spin) * round_;
    float shell = .74 + .5 * pow(b.w, 14.) + (1. - gather) * (.25 + .9 * a.y);
    near = 1. / (1. - .16 * front);
    spot = at + vec2(cos(spin) * round_, up) * shell * unit * near;
    light = (.4 + .3 * front) * (.4 + .9 * b.z) * (.75 + .4 * shine) * gather; dot = .75 + .95 * b.z;
  } else if (a.x < 6.5) {                              // the source
    float r = .085 * pow(a.y, 1.7), way = a.z * TAU + turn * 2. + t * .3;
    spot = at + vec2(cos(way), sin(way)) * r * unit; light = (.45 + .4 * shine) * gather; dot = .9 + b.z;
  } else if (a.x < 7.5) {                              // the far sky, turning slowly; a few large, faint ones sit close to you
    float big = pow(b.z, 9.), way = t * .006 * (.4 + b.z);
    light = .2 + .35 * shine * b.z - big * .22; dot = .7 + b.z * .8 + big * 4.6;
    spot = at + mat2(cos(way), sin(way), -sin(way), cos(way)) * (vec2(a.y, a.z) * size - at) * (1. + .05 * sin(t * .13 + b.w * TAU));
  } else {                                             // a single light on its way in, and the short tail behind it
    float since = -1., k = a.x - 8.;
    for (int i = 0; i < 6; i++) if (abs(k - float(i)) < .5) since = sent[i];
    float along = since / TRIP - a.y * .13, on = step(0., since) * step(0., along) * step(along, 1.);
    along = clamp(along, 0., 1.); float ease = along * along * (2.2 - 1.2 * along);
    float way = k * TAU / 6. - TAU / 4. + ease * 1.7;
    spot = at + vec2(cos(way), sin(way)) * .74 * (1. - ease) * unit;
    float head = 1. - a.y; tint = mix(vec3(.45, .95, .62), vec3(1.), head * head);
    light = on * (a.y < .001 ? 1.6 : .55 * head * head) * smoothstep(0., .06, along); dot = a.y < .001 ? 5.2 : .8 + 2.4 * head;
  }
  disc = smoothstep(2., 4., dot) * step(6.5, a.x) * step(a.x, 7.5);
  // the bird: most points take a place in it, the rest keep circling behind
  float join = step(a.x, 6.5) * step(.12, fract(a.z * 57.3)) * smoothstep(0., 1., clamp(bird * 1.7 - a.w * .7, 0., 1.));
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
  const U = {}; for (const n of ['size', 'at', 'unit', 'dpr', 't', 'turn', 'gather', 'bird', 'textEdge', 'sent']) U[n] = gl.getUniformLocation(stars, n);
  const G = {}; for (const n of ['size', 'at', 'reach', 'power']) G[n] = gl.getUniformLocation(glow, n);

  /* The points. The random numbers are seeded, so the still picture is the same every time */
  const small = Math.min(innerWidth, innerHeight) < 700, GLOBE = small ? 5400 : 9000, CORE = small ? 260 : 420, SKY = small ? 220 : 620, TAIL = 44;
  const count = GLOBE + CORE + SKY + TAIL * 6, data = new Float32Array(count * 8);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pen = document.createElement('canvas').getContext('2d'), shape = new Path2D(BIRD);
  for (let i = 0; i < count; i++) {
    let x, y; do { x = rnd() * 100; y = rnd() * 56; } while (!pen.isPointInPath(shape, x, y));
    data.set(i >= count - TAIL * 6 ? [8 + i % 6, Math.floor((i - count + TAIL * 6) / 6) / TAIL, 0, 0, 0, 0, 0, 0] : [i < GLOBE ? 0 : i < GLOBE + CORE ? 6 : 7, rnd(), rnd(), rnd(), (x - 50) / 50, (y - 28) / 50, rnd(), rnd()], i * 8);
  }
  const points = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const square = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  let W = 0, H = 0, dpr = 1, at = [0, 0], unit = 1, edge = 0, home = world;
  let t = 20, turn = .35, lean = 0, aim = 0, gather = still ? 1 : 0, bird = 0, paused = false, ticking = false, last = 0, next = 2.4, hit = 0, from = -1, rolled = scrollY;
  const sent = new Float32Array(6).fill(-1), TRIP = 2.8;

  tags.replaceChildren(...SYSTEMS.map((name, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => send(i); return b; }));
  const send = i => { if (!still && (sent[i] < 0 || sent[i] >= TRIP)) sent[i] = 0; };

  function resize() {
    W = home.clientWidth; H = home.clientHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const wide = innerWidth > 900;
    if (home === world) {
      const words = document.querySelector('.pitch').getBoundingClientRect(), room = wide ? W - words.right : W;
      at = wide ? [words.right + room * .5, H * .5] : [W / 2, H * .5];
      unit = wide ? Math.min(room * .5, H * .52) : Math.min(W, H) * .48; edge = wide ? words.right : 0;
    } else { at = wide ? [W * .72, H * .5] : [W / 2, H - W * .36]; unit = wide ? Math.min(W * .2, H * .62) : W * .4; edge = wide ? W * .44 : 0; }
    draw();
  }
  function draw() {
    const spin = turn + lean;
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glow); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(G.size, W, H); gl.uniform2f(G.at, ...at); gl.uniform1f(G.reach, unit * (.62 + .6 * bird));
    gl.uniform1f(G.power, gather * gather * (1 - .75 * bird) * (.8 + .05 * Math.sin(t * 1.3) + .5 * hit)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(stars); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.uniform2f(U.size, W, H); gl.uniform2f(U.at, ...at); gl.uniform1f(U.unit, unit); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.t, t); gl.uniform1f(U.turn, spin);
    gl.uniform1f(U.gather, gather); gl.uniform1f(U.bird, bird); gl.uniform1f(U.textEdge, edge); gl.uniform1fv(U.sent, sent);
    gl.drawArrays(gl.POINTS, 0, count);
    if (home !== world) return;
    [...tags.children].forEach((b, i) => {
      const way = i * Math.PI / 3 - Math.PI / 2, c = Math.cos(way), half = b.offsetWidth / 2, side = Math.abs(c) > .1 ? Math.sign(c) : 0;
      const x = at[0] + c * .8 * unit + side * half, y = at[1] + Math.sin(way) * (side ? .8 : .88) * unit;
      b.style.transform = `translate(-50%,-50%) translate(${Math.max(edge + half + 4, Math.min(W - half - 4, x)).toFixed(1)}px,${y.toFixed(1)}px)`;
      b.classList.toggle('lit', sent[i] >= 0 && sent[i] < TRIP * .55);
    });
  }
  function frame(now) {
    if (!home || paused || document.hidden) { ticking = false; last = 0; return; }
    requestAnimationFrame(frame);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    t += dt; turn += dt * .16; lean += (aim - lean) * dt * 2.5; gather = Math.min(1, gather + dt / 1.8);
    turn += (scrollY - rolled) * .0009; rolled = scrollY;                                            // scrolling rolls the globe
    if (home === finale) { const r = finale.getBoundingClientRect(), to = Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(r.height, innerHeight) * 1.7 - .55)); bird += Math.max(-dt * .8, Math.min(dt * .8, to - bird)); }   // and gathers the bird
    hit = Math.max(0, hit - dt * 1.6);
    for (let i = 0; i < 6; i++) if (sent[i] >= 0) { const was = sent[i]; sent[i] += dt; if (was < TRIP && sent[i] >= TRIP) hit = 1; if (sent[i] > TRIP * 1.2) sent[i] = -1; }
    if (home === world && sent.every(x => x < 0 || x >= TRIP) && (next -= dt) < 0) {          // one light at a time, each from another system
      from = (from + 1 + (Math.random() * 5 | 0)) % 6; send(from); next = .5;
    }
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
  watch(world, .02); watch(finale, .08);
  new ResizeObserver(() => { if (home) resize(); }).observe(world);
  document.fonts.ready.then(() => { if (home) resize(); });
  document.addEventListener('visibilitychange', go);
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aim = (e.clientX / innerWidth - .5) * .5; });
  hero.addEventListener('pointerleave', () => { aim = 0; });
  document.addEventListener('motion', e => { paused = !e.detail; go(); });
  canvas.addEventListener('webglcontextlost', () => { world.classList.add('flat'); finale.classList.add('flat'); });
  if (still) { sent[1] = 1.75; turn = 1; }
  resize(); world.classList.add('ready'); go();
}
}
