/* The sphere. Thousands of points of light make a calm globe, and a small MorningBird works inside it. When something happens in a system,
   its own patch of the globe lights up with its name, one light leaves that patch, and the bird flits over to fetch it.
   Every few lights it does its round: a chirp, then all the systems in turn, one light from each. It is a helper, so it is kept small,
   busy and off the middle, with no halo and nothing that makes it look worshipped.
   That small bird is a solid thing too: rounded like a ball where it is wide, lit from the upper left, and turning with the globe.
   At the end of the page the same points gather into the same bird, close up: it looks about, and pecks up each system you pick. Plain WebGL, no library: every point's place
   is worked out on the graphics chip from the time, so the page itself has almost nothing to do. */
{
/* Each system owns a patch of the globe: [name, where round the edge its patch sits, in degrees from the right, how big] */
const SYSTEMS = [['Booking', -92, .74], ['POS', -30, .6], ['Online shop', 27, .72], ['Payroll', 86, .6], ['Maintenance', 146, .66], ['Accounting', 211, .8]]
  .map(([name, deg, size]) => { const way = deg * Math.PI / 180, out = .74; return { name, size, x: Math.cos(way) * out, y: Math.sin(way) * out, z: Math.sqrt(1 - out * out), dots: [] }; });
const world = document.getElementById('world'), tags = document.getElementById('tags'), finale = document.getElementById('finale');
const canvas = world.querySelector('canvas'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = canvas.getContext('webgl', { antialias: false, alpha: false });

const VERTEX = `
attribute vec4 a;   // -1 to -6 for a system's patch of the globe, 0 for the rest of it, 6 for the source, 7 for the far sky, 8-13 for the light each system sends, 14 for the extra points of the bird, 15 for the sky round it; then three random numbers
attribute vec4 b;   // place in the bird (x, y), and two more random numbers
attribute vec4 c;   // for the source: how far its skin is in front of the middle, and which way the skin faces there (x, y, z)
uniform vec2 size, at, pull, nudge; uniform vec4 pose; uniform float unit, dpr, t, turn, tilt, gather, bird, textEdge, pulse, gain; uniform float sent[6]; uniform vec2 left[6];
varying vec3 tint; varying float glow;
const float TAU = 6.2831853, TRIP = 2.8, SIZE = .155;
void body(out vec3 p, out vec3 n) {                    // where a point of the bird is, and which way its skin faces
    float cs = cos(pose.x), ss = sin(pose.x), ct = cos(pose.y), st = sin(pose.y);      // turned from side to side, then nodded, as the globe is, then its head cocked
    vec2 q = b.xy, shoulder = vec2(sign(b.x) * .4, -.34);
    if (a.x > 6.1 && a.x < 6.5) { float up = -sign(b.x) * pose.w; q = shoulder + mat2(cos(up), sin(up), -sin(up), cos(up)) * (q - shoulder); }      // a wing, lifted from the shoulder in flight
    p = vec3(q.x * cs - c.x * ss, q.y, c.x * cs + q.x * ss); n = vec3(c.y * cs - c.w * ss, c.z, c.w * cs + c.y * ss);
    p = vec3(p.x, p.y * ct - p.z * st, p.y * st + p.z * ct); n = vec3(n.x, n.y * ct - n.z * st, n.y * st + n.z * ct);
}
void main() {
  float shine = .5 + .5 * sin(t * (.6 + b.z * 1.8) + b.w * TAU), light, dot = 1.;
  vec2 spot; float near = 1.; tint = mix(vec3(.55, .95, .68), vec3(.93, 1., .95), step(.55, b.w));
  if (a.x < .5) {                                      // the globe: hollow, swaying a little, a few points straying from it
    float up = a.w * 2. - 1., round_ = sqrt(1. - up * up), spin = a.z * TAU + turn, deep = sin(spin) * round_, front = up * sin(tilt) + deep * cos(tilt);
    float shell = .74 + .5 * pow(b.w, 14.) + (1. - gather) * (.25 + .9 * a.y);
    near = 1. / (1. - .16 * front);
    spot = at + vec2(cos(spin) * round_, up * cos(tilt) - deep * sin(tilt)) * shell * unit * near;
    float lit = 0., mine = step(a.x, -.5);
    for (int i = 0; i < 6; i++) if (abs(a.x + 1. + float(i)) < .5 && sent[i] >= 0.) lit = smoothstep(0., .4, sent[i]) * (1. - smoothstep(TRIP - .1, TRIP + .9, sent[i]));
    light = mix(.03, 1., smoothstep(.13, .3, length(spot - at - nudge) / unit)) * (.4 + .3 * front) * (.4 + .9 * b.z) * (.75 + .4 * shine) * gather * mix(.5, 1.05, mine) * (1. + 1.5 * lit); dot = .75 + .95 * b.z + .5 * lit;
    tint = mix(tint, vec3(.5, 1., .66), lit * .75);
  } else if (a.x < 6.5) {                              // the source: a small MorningBird in the middle, gathering as the page opens
    float way = a.z * TAU;
    vec3 p, n; body(p, n);
    near = 1. / (1. - .2 * p.z); p.xy = mat2(cos(pose.z), sin(pose.z), -sin(pose.z), cos(pose.z)) * p.xy;
    spot = at + nudge + (p.xy * near * (1. + sin(t * 1.2) * .012 + .1 * pulse) * SIZE + vec2(cos(way), sin(way)) * (1. - gather) * (.3 + .5 * a.y)) * unit;
    float sun = max(0., -.5 * n.x - .62 * n.y + .6 * n.z), rim = pow(1. - clamp(n.z, 0., 1.), 3.);
    light = (.24 + 1.35 * sun * sun + .25 * rim + .3 * shine * b.z) * smoothstep(-.05, .12, n.z) * gather * (1. + .5 * pulse); dot = .34 + .18 * b.z + .1 * sun + .1 * pulse;      // its far side is hidden. A small pulse when a light gets there
    tint = mix(tint * vec3(.62, .95, .74), tint, clamp(sun * 1.5, 0., 1.));
  } else if (a.x < 7.5) {                              // the far sky, fine dots turning slowly
    float way = t * .006 * (.4 + b.z);
    light = .2 + .35 * shine * b.z; dot = .7 + b.z * .8;
    spot = at + mat2(cos(way), sin(way), -sin(way), cos(way)) * (vec2(a.y, a.z) * size - at) * (1. + .05 * sin(t * .13 + b.w * TAU));
  } else if (a.x > 14.5) {                             // the sky round the bird: layers of fine dots, circling and slowly drawn in
    float depth = b.z, reach = length(size) * .52, out_ = fract(a.y - t * (.004 + .012 * depth)), r = mix(unit * .8, reach, sqrt(out_));
    float way = a.z * TAU + t * (.05 + .1 * depth) * (1.6 - out_) + sin(t * .2 + b.w * TAU) * .05;
    spot = at + vec2(cos(way), sin(way) * .86) * r + pull * (8. + 40. * depth * depth);
    light = (.4 + .95 * depth * depth) * (.35 + .65 * shine) * smoothstep(0., .1, out_) * smoothstep(1., .85, out_) * (.25 + .75 * bird) * .5; dot = .7 + 1.1 * depth;
  } else {                                             // a single light on its way in, and the short tail behind it
    float since = -1., k = a.x - 8.; vec2 home = vec2(0.);
    for (int i = 0; i < 6; i++) if (abs(k - float(i)) < .5) { since = sent[i]; home = left[i]; }
    float along = since / TRIP - a.y * .13, on = step(0., since) * step(0., along) * step(along, 1.);
    along = clamp(along, 0., 1.); float ease = along * along * (2.2 - 1.2 * along);
    float way = home.y + ease * 1.5;
    spot = at + nudge * ease + vec2(cos(way), sin(way)) * home.x * (1. - ease) * unit;      // to wherever the bird has drifted
    float head = 1. - a.y; tint = mix(vec3(.45, .95, .62), vec3(1.), head * head);
    light = on * (a.y < .001 ? 1.6 : .55 * head * head) * smoothstep(0., .06, along); dot = a.y < .001 ? 5.2 : .8 + 2.4 * head;
  }
  // the bird: every point of the globe and the source takes a place in it
  float join = max(step(a.x, 6.5), step(13.5, a.x) * step(a.x, 14.5)) * smoothstep(0., 1., clamp(bird * 1.7 - a.w * .7, 0., 1.));
  if (join > 0.) {
    vec3 p, n; body(p, n); float close = 1. / (1. - .2 * p.z), sun = max(0., -.5 * n.x - .62 * n.y + .6 * n.z), rim = pow(1. - clamp(n.z, 0., 1.), 3.);
    p.xy = mat2(cos(pose.z), sin(pose.z), -sin(pose.z), cos(pose.z)) * p.xy;
    vec2 perch = at + p.xy * close * (1. + sin(t * 1.2) * .012) * unit + pull * 7. + vec2(sin(t * .9 + a.y * 50.), cos(t * .8 + a.z * 50.)) * .8;
    spot = mix(spot, perch, join); near = mix(near, 1., join);
    light = mix(light * (1. - .6 * bird), (.24 + 1.1 * sun * sun + .25 * rim + .3 * shine * b.z) * smoothstep(-.05, .12, n.z) * (1. + .35 * pulse), join); dot = mix(dot, .5 + .3 * b.z + .1 * sun, join);
    tint = mix(tint, tint * vec3(.62, .95, .74), join * (1. - clamp(sun * 1.5, 0., 1.)));
  }
  light *= mix(1., .16 + .84 * smoothstep(textEdge - 60., textEdge + 130., spot.x), step(1., textEdge));   // quiet behind the words
  glow = light * gain;
  gl_Position = vec4(spot / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = dot * near * dpr * 3.1;
}`;
const PIXEL = `precision mediump float; varying vec3 tint; varying float glow;
void main() { float d = length(gl_PointCoord - .5) * 2.; float k = max(0., 1. - d); gl_FragColor = vec4(tint * glow * (k * k * 1.1 + smoothstep(.5, .1, d) * .7), 1.); }`;
const GLOW_V = `attribute vec2 a; uniform vec2 size, at; uniform float reach; varying vec2 v; void main() { v = a; gl_Position = vec4((at + a * reach) / size * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const GLOW_P = `precision mediump float; varying vec2 v; uniform float power; void main() { float d = length(v), k = max(0., 1. - d); float g = (.02 / (d * d + .02)) * k * .62 + k * k * k * .16; gl_FragColor = vec4(mix(vec3(.32, .85, .5), vec3(.94, 1., .96), g) * g * power, 1.); }`;

function program(v, f) {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.bindAttribLocation(p, 2, 'c'); gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
const stars = gl && program(VERTEX, PIXEL), glow = stars && program(GLOW_V, GLOW_P);
if (!glow) { world.classList.add('flat'); finale.classList.add('flat'); }
else {
  const U = {}; for (const n of ['size', 'at', 'pull', 'nudge', 'pose', 'unit', 'dpr', 't', 'turn', 'tilt', 'gather', 'bird', 'textEdge', 'pulse', 'gain', 'sent', 'left']) U[n] = gl.getUniformLocation(stars, n);
  const G = {}; for (const n of ['size', 'at', 'reach', 'power']) G[n] = gl.getUniformLocation(glow, n);

  /* The points. The random numbers are seeded, so the still picture is the same every time */
  const small = Math.min(innerWidth, innerHeight) < 700, GLOBE = small ? 5400 : 9000, CORE = small ? 5200 : 9500, SKY = small ? 220 : 620, TAIL = 44, EXTRA = small ? 4200 : 9200, SWIRL = small ? 2000 : 6500;   // the bird is made of finer points, so it takes more of them
  const count = GLOBE + CORE + SKY + TAIL * 6, data = new Float32Array((count + EXTRA + SWIRL) * 8);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pen = document.createElement('canvas').getContext('2d'), shape = new Path2D(BIRD);
  /* beside the beak or the line of a wing, which stay open: extra points there keep them easy to see */
  const { outline, skin } = BODY, lip = (x, y) => [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([a, b]) => pen.isPointInPath(outline, x + a, y + b) && !pen.isPointInPath(shape, x + a, y + b));
  const wing = (x, y) => { if (y < 38 || y > 87) return false; for (let d = 0, way = x < 50 ? 1 : -1; Math.abs(x + d - 50) > 10 && (x + d - 50) * way < 0; d += way) if (!pen.isPointInPath(shape, x + d, y)) return true; return false; };      // outside the line of the wing
  const solid = new Float32Array(data.length / 2);
  /* which system a point of the globe belongs to: the nearest, with wavering edges and a thin gap between neighbours */
  const owner = (x, y, z) => {
    const waver = .1 * Math.sin(x * 7 + y * 4) + .09 * Math.sin(y * 9 - z * 5) + .05 * Math.sin(x * 17 + z * 11);
    const near = SYSTEMS.map((q, i) => [Math.acos(Math.min(1, q.x * x + q.y * y + q.z * z)) / q.size + waver * (i % 2 ? 1 : -1) + rnd() * .07, i]).sort((a, b) => a[0] - b[0]);
    return near[0][0] < .95 && near[1][0] - near[0][0] > .13 ? near[0][1] : -1;
  };
  for (let i = 0; i < count + EXTRA + SWIRL; i++) {
    let x, y; do { x = rnd() * 100; y = rnd() * 100; } while (!pen.isPointInPath(shape, x, y));
    data.set(i >= count ? [i < count + EXTRA ? 14 : 15, rnd(), rnd(), rnd(), (x - 50) / 50, (y - 56) / 50, rnd(), rnd()] : i >= count - TAIL * 6 ? [8 + i % 6, Math.floor((i - count + TAIL * 6) / 6) / TAIL, 0, 0, 0, 0, 0, 0] : [i < GLOBE ? 0 : i < GLOBE + CORE ? 6 : 7, rnd(), rnd(), rnd(), (x - 50) / 50, (y - 56) / 50, rnd(), rnd()], i * 8);
    if (i >= GLOBE && i < GLOBE + CORE) {      // spread evenly over the skin, so they crowd together towards the edge, as on the globe
      const edge = i % 13 === 0; let s; do { do { x = rnd() * 100; y = rnd() * 100; } while (!pen.isPointInPath(shape, x, y) || edge && !lip(x, y)); s = skin(x, y, edge || rnd() < .7 ? 1 : -1); } while (rnd() > .3 / Math.max(.3, Math.abs(s[3])));
      data[i * 8 + 4] = (x - 50) / 50; data[i * 8 + 5] = (y - 56) / 50; solid.set(s, i * 4); if (wing(x, y)) data[i * 8] = 6.2;
    }
    else if (i < GLOBE || i >= count && i < count + EXTRA) solid.set(skin(x, y, i % 7 ? 1 : -1), i * 4);
    if (i < GLOBE) {
      const [, , lon, lat, , , , stray] = data.subarray(i * 8, i * 8 + 8), up = lat * 2 - 1, flat = Math.sqrt(1 - up * up), way = lon * Math.PI * 2, who = owner(Math.cos(way) * flat, up, Math.sin(way) * flat);
      if (who >= 0) { data[i * 8] = -1 - who; if (stray < .8 && Math.hypot(Math.cos(way) * flat, up) > .6) SYSTEMS[who].dots.push([way, up, flat]); }
    }
  }
  /* On a slow device each kind of point is thinned out alike (pace.js): [first, how many, always all of them] */
  const RUNS = [[0, GLOBE], [GLOBE, CORE], [GLOBE + CORE, SKY], [count - TAIL * 6, TAIL * 6, true], [count, EXTRA], [count + EXTRA, SWIRL]];
  const points = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const bodies = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bodies); gl.bufferData(gl.ARRAY_BUFFER, solid, gl.STATIC_DRAW);
  const square = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  let W = 0, H = 0, dpr = 1, at = [0, 0], unit = 1, edge = 0, home = world;
  let t = 20, turn = 0, lean = 0, aim = 0, tilt = 0, nod = 0, pull = [0, 0], mouse = [0, 0], gather = still ? 1 : 0, bird = 0, paused = false, ticking = false, last = 0, next = 2.4, until = 2, hit = 0, kick = 0, pulse = 0, from = -1;
  const sent = new Float32Array(6).fill(-1), left = new Float32Array(12), TRIP = 2.8;
  const tip = (y, z) => [y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];      // the globe nodding: height and depth after the tilt
  const place = ([way, up, flat], spin) => { const [y, z] = tip(up, Math.sin(way + spin) * flat), near = .74 / (1 - .16 * z); return [Math.cos(way + spin) * flat * near, y * near]; };

  tags.replaceChildren(...SYSTEMS.map(({ name }, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => send(i); return b; }));
  /* one dot of the patch sets off, from wherever it is now */
  const depart = i => { const dots = SYSTEMS[i].dots, [x, y] = place(dots[Math.random() * dots.length | 0], turn + lean); left[i * 2] = Math.hypot(x, y); left[i * 2 + 1] = Math.atan2(y, x); sent[i] = 0; };
  const send = i => { if (still || sent[i] >= 0 && sent[i] < TRIP) return; depart(i); if (t > busy) later(.8, () => collect(i)); };

  /* The small bird: where it is (in globe units from the middle), how it is turned, and what it has to do. Quick and a bit restless, as small birds are */
  const me = { x: 0, y: .1, yaw: 0, nod: 0, roll: 0, wing: 0, want: [0, 0, 0], fly: null, fidget: 1 };
  let todo = [], busy = 0;
  const later = (secs, job) => todo.push([t + secs, job]);
  const flit = (x, y) => { const far = Math.hypot(x - me.x, y - me.y); me.fly = { x: me.x, y: me.y, dx: x - me.x, dy: y - me.y, far, k: 0, secs: .3 + far * .55 }; };
  const collect = i => { const way = left[i * 2 + 1]; flit(Math.cos(way) * .4, Math.sin(way) * .4); me.fidget = 2.2; };      // over to the side the light comes from
  const peck = () => { me.want = [me.want[0], -.3, 0]; later(.14, () => { me.want = [me.want[0], .05, 0]; }); };
  const chirp = () => { me.want = [0, .1, -.18]; for (const [secs, tip] of [[.16, .2], [.32, -.18], [.48, .2]]) later(secs, () => { me.want = [0, .1, tip]; flit(me.x, me.y - .001); }); };
  function live(dt) {
    const due = todo.filter(j => j[0] <= t); todo = todo.filter(j => j[0] > t); for (const [, job] of due) job();
    let bank = 0, wing = 0, yaw = me.want[0], nod = me.want[1];
    if (me.fly) {
      const f = me.fly; f.k = Math.min(1, f.k + dt / f.secs); const e = f.k * f.k * (3 - 2 * f.k), up = Math.sin(Math.PI * f.k);
      me.x = f.x + f.dx * e; me.y = f.y + f.dy * e - up * (.025 + .1 * f.far);
      if (f.far > .05) { yaw = -Math.sign(f.dx) * Math.min(.55, Math.abs(f.dx) * 3); nod = -f.dy * .5; bank = Math.sign(f.dx) * Math.min(.28, Math.abs(f.dx)) * up; wing = up ** .5 * (.45 + .4 * Math.sin(t * 38)); me.want = [yaw * .6, 0, 0]; }
      if (f.k === 1) me.fly = null;
    } else if ((me.fidget -= dt) < 0) {      // nothing to do: looks about, cocks its head, shuffles along
      const r = Math.random; me.want = [(r() - .5) * 1.1, (r() - .5) * .25, (r() - .5) * .5]; me.fidget = .5 + r() * 1.3;
      if (r() < .4 && t > busy && home === world) { const far = Math.hypot(me.x, me.y) > .22 ? .55 : 1; flit(me.x * far + (r() - .5) * .16, me.y * far + (r() - .5) * .1); }
    }
    const quick = 1 - Math.exp(-15 * dt); me.yaw += (yaw - me.yaw) * quick; me.nod += (nod - me.nod) * quick; me.roll += (me.want[2] * (me.fly?.far > .05 ? 0 : 1) + bank - me.roll) * quick; me.wing += (wing - me.wing) * (1 - Math.exp(-40 * dt));
  }
  /* its round: a chirp, then a light from each system in turn, clockwise, and it is there for each as it comes in */
  function rounds() {
    const first = Math.random() * 6 | 0, GAP = .75; busy = t + .8 + GAP * 5 + TRIP + 1.2; chirp();
    for (let n = 0; n < 6; n++) { const i = (first + n) % 6; later(.8 + n * GAP, () => send(i)); later(.8 + n * GAP + TRIP - .62, () => collect(i)); }
  }

  const beat = () => { kick = Math.min(1.25, kick + .8); };      // several at once make one stronger pulse, up to a limit

  function resize() {
    W = home.clientWidth; H = home.clientHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, PACE.sharp); canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const wide = innerWidth > 900;
    if (home === world) {
      const words = document.querySelector('.pitch').getBoundingClientRect(), room = wide ? W - words.right : W;
      at = wide ? [words.right + room * .5, H * .5] : [W / 2, H * .5];
      unit = wide ? Math.min(room * .5, H * .52) : Math.min(W, H) * .48; edge = wide ? words.right : 0;
    } else { at = wide ? [W * .72, H * .5] : [W / 2, H - W * .38]; unit = wide ? Math.min(W * .15, H * .3) : W * .31; edge = wide ? W * .44 : 0; }
    draw();
  }
  function draw() {
    if (home === world && world.closest('.hero').style.opacity === '0.000') return;      // faded out: nothing to see
    const spin = turn + lean, here = home === world, nudge = here ? [(me.x - lean * .3) * unit, (me.y - tilt * .35) * unit] : [0, 0], pose = [turn * .6 + (here ? lean * 1.7 : -pull[0] * .3) + me.yaw * (here ? 1 : .6), (here ? tilt * 1.7 : -pull[1] * .3) + me.nod, me.roll, me.wing];
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glow); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(G.size, W, H); gl.uniform2f(G.at, at[0] + nudge[0], at[1] + nudge[1]); gl.uniform1f(G.reach, unit * (.62 + .6 * bird));
    gl.uniform1f(G.power, gather * gather * (home === world ? .07 : 1 - .85 * bird) * (.8 + .05 * Math.sin(t * 1.3) + .5 * hit + .5 * bird * pulse)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.useProgram(stars); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.bindBuffer(gl.ARRAY_BUFFER, bodies); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(U.size, W, H); gl.uniform2f(U.at, ...at); gl.uniform1f(U.unit, unit); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.t, t); gl.uniform1f(U.turn, spin); gl.uniform1f(U.tilt, tilt);
    gl.uniform1f(U.gather, gather); gl.uniform1f(U.bird, bird); gl.uniform2f(U.pull, ...pull); gl.uniform2f(U.nudge, ...nudge); gl.uniform4f(U.pose, ...pose); gl.uniform1f(U.textEdge, edge); gl.uniform1f(U.pulse, pulse); gl.uniform1f(U.gain, 1 + (1 - PACE.keep) * .5); gl.uniform1fv(U.sent, sent); gl.uniform2fv(U.left, left);
    for (const [from, n, all] of RUNS) if (n && (home === finale || from < count)) gl.drawArrays(gl.POINTS, from, all ? n : Math.ceil(n * PACE.keep));
    if (home !== world) return;
    [...tags.children].forEach((b, i) => {
      const q = SYSTEMS[i], way = Math.atan2(tip(q.y, q.x * Math.sin(spin) + q.z * Math.cos(spin))[0], q.x * Math.cos(spin) - q.z * Math.sin(spin)), c = Math.cos(way), half = b.offsetWidth / 2, side = Math.max(-1, Math.min(1, c * 1.8));   // beside its patch
      const x = at[0] + c * .8 * unit + side * half, y = at[1] + Math.sin(way) * (.88 - .08 * Math.abs(side)) * unit;
      b.style.transform = `translate(-50%,-50%) translate(${Math.max(edge + half + 4, Math.min(W - half - 4, x)).toFixed(1)}px,${y.toFixed(1)}px)`;
      b.classList.toggle('lit', sent[i] >= 0 && sent[i] < TRIP);
    });
  }
  function frame(now) {
    if (!home || paused || document.hidden) { ticking = false; last = 0; return; }
    requestAnimationFrame(frame); PACE.beat(now);
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    t += dt; turn = Math.sin(t * .3) * .16; lean += (aim - lean) * dt * 2.5; tilt += (nod - tilt) * dt * 2.5; pull = pull.map((p, i) => p + (mouse[i] - p) * dt * 2.5); gather = Math.min(1, gather + dt / 1.8);
    if (home === finale) { const r = finale.getBoundingClientRect(), to = Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(r.height, innerHeight) * 1.7 - .55)); bird += Math.max(-dt * .8, Math.min(dt * .8, to - bird)); live(dt); }   // and gathers the bird
    kick *= Math.exp(-2.6 * dt); pulse += (kick - pulse) * (1 - Math.exp(-13 * dt)); hit = Math.max(0, hit - dt * 1.6);
    for (let i = 0; i < 6; i++) if (sent[i] >= 0) { const was = sent[i]; sent[i] += dt; if (was < TRIP && sent[i] >= TRIP) { hit = 1; if (home === world) { kick = Math.min(.8, kick + .55); peck(); } } if (sent[i] > TRIP + 1) sent[i] = -1; }
    if (home !== world) { busy = 0; if (me.fly) { me.fly = null; todo = []; } }
    else {
      live(dt);
      if (t > busy && sent.every(x => x < 0 || x >= TRIP) && (next -= dt) < 0) {          // one light at a time, each from another system, and after a few of them a round of all
        if (until-- > 0) { from = (from + 1 + (Math.random() * 5 | 0)) % 6; send(from); } else { rounds(); until = 4; }
        next = .7;
      }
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
  document.addEventListener('lighter', () => { if (home) resize(); });
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim = (e.clientX / innerWidth - .5) * -.36; nod = (e.clientY / innerHeight - .5) * -.24; } });
  hero.addEventListener('pointerleave', () => { aim = nod = 0; });
  const ending = document.getElementById('start');
  ending.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5].map(v => v * 1.6); });
  ending.addEventListener('pointerleave', () => { mouse = [0, 0]; });
  document.addEventListener('landed', () => { kick = Math.min(1, kick + .6); peck(); });      // a system picked in the last section has arrived
  document.addEventListener('feast', e => { if (e.detail.fed && e.detail.burst) peck(); });      // thread.js: the travelling light has been eaten
  document.addEventListener('pick', e => { if (e.detail.on) { me.want = [.55, .05, .12]; me.fidget = 1.6; } });      // pick.js: it looks over at what you tapped
  document.addEventListener('motion', e => { paused = !e.detail; go(); });
  canvas.addEventListener('webglcontextlost', () => { world.classList.add('flat'); finale.classList.add('flat'); });
  if (still) { left[2] = .62; left[3] = -.5; sent[1] = 1.75; }
  resize(); world.classList.add('ready'); go();
}
}
