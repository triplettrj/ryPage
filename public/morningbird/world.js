/* The sphere. Thousands of points of light make a calm globe around one source, a small MorningBird. When something happens
   in a system, its own patch of the globe lights up with its name, one light leaves that patch and glides in, and the bird
   turns to watch it come. Every few lights it chirps, and then all the systems send one in turn. In between it looks about and cocks its head.
   Further down the page the same points gather into the MorningBird bird, plump from the start, just as alive, its belly glowing once it has been fed, under a sky that swirls round it. Plain WebGL, no library: every point's place
   is worked out on the graphics chip from the time, so the page itself has almost nothing to do. */
{
/* Each system owns a patch of the globe: [name, where round the edge its patch sits, in degrees from the right, how big] */
const SYSTEMS = [['Booking', -92, .74], ['POS', -30, .6], ['Online shop', 27, .72], ['Payroll', 86, .6], ['Maintenance', 146, .66], ['Accounting', 211, .8]]
  .map(([name, deg, size]) => { const way = deg * Math.PI / 180, out = .74; return { name, size, x: Math.cos(way) * out, y: Math.sin(way) * out, z: Math.sqrt(1 - out * out), dots: [] }; });
const world = document.getElementById('world'), tags = document.getElementById('tags'), finale = document.getElementById('finale');
const canvas = world.querySelector('canvas'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl = canvas.getContext('webgl', { antialias: false, alpha: false });

const VERTEX = `
attribute vec4 a;   // -1 to -6 for a system's patch of the globe, 0 for the rest of it, 6 for the source, 7 for the far sky, 8-13 for the light each system sends, 14 for the extra points of the bird, 15 for the sky that swirls round it, 16 for the stars that fall into it; then three random numbers
attribute vec4 b;   // place in the bird (x, y), and two more random numbers
attribute vec4 c;   // for the bird: how far its skin is in front of the middle, and which way the skin faces there (x, y, z). See BODY in bird.js
uniform vec2 size, at, pull; uniform vec3 pose; uniform float unit, dpr, t, turn, tilt, gather, bird, fed, since, textEdge, pulse, gain, live; uniform float sent[6]; uniform vec2 left[6];
varying vec3 tint; varying float glow;
const float TAU = 6.2831853, TRIP = 2.8;
void body(out vec3 p, out vec3 n) {                    // where a point of the bird is, and which way its skin faces: turned from side to side, then nodded, then its head cocked
  float cs = cos(pose.x), ss = sin(pose.x), ct = cos(pose.y), st = sin(pose.y);
  p = vec3(b.x * cs - c.x * ss, b.y, c.x * cs + b.x * ss); n = vec3(c.y * cs - c.w * ss, c.z, c.w * cs + c.y * ss);
  p = vec3(p.x, p.y * ct - p.z * st, p.y * st + p.z * ct); n = vec3(n.x, n.y * ct - n.z * st, n.y * st + n.z * ct);
  p.x *= 1. + .3 * abs(ss);                            // as plump from the side as from the front
  p.xy = mat2(cos(pose.z), sin(pose.z), -sin(pose.z), cos(pose.z)) * p.xy;
}
void main() {
  float shine = .5 + .5 * sin(t * (.6 + b.z * 1.8) + b.w * TAU), light, dot = 1.;
  float puff = live * (.5 + .5 * sin(t * 1.5)), gulp = live * pulse;      // on a computer the bird sits large and still beside the words, so it breathes and swells more than on a phone, and never gets thinner than it is
  vec2 spot; float near = 1.; tint = mix(vec3(.55, .95, .68), vec3(.93, 1., .95), step(.55, b.w));
  if (a.x < .5) {                                      // the globe: hollow, swaying a little, a few points straying from it
    float up = a.w * 2. - 1., round_ = sqrt(1. - up * up), spin = a.z * TAU + turn, deep = sin(spin) * round_, front = up * sin(tilt) + deep * cos(tilt);
    float shell = .74 + .5 * pow(b.w, 14.) + (1. - gather) * (.25 + .9 * a.y);
    near = 1. / (1. - .16 * front);
    spot = at + vec2(cos(spin) * round_, up * cos(tilt) - deep * sin(tilt)) * shell * unit * near;
    float lit = 0., mine = step(a.x, -.5);
    for (int i = 0; i < 6; i++) if (abs(a.x + 1. + float(i)) < .5 && sent[i] >= 0.) lit = smoothstep(0., .4, sent[i]) * (1. - smoothstep(TRIP - .1, TRIP + .9, sent[i]));
    light = mix(.05, 1., smoothstep(.17, .32, length(spot - at) / unit)) * (.4 + .3 * front) * (.4 + .9 * b.z) * (.75 + .4 * shine) * gather * mix(.5, 1.05, mine) * (1. + 1.5 * lit); dot = .75 + .95 * b.z + .5 * lit;
    tint = mix(tint, vec3(.5, 1., .66), lit * .75);
  } else if (a.x < 6.5) {                              // the source: a small MorningBird in the middle, gathering as the page opens
    float way = a.z * TAU; vec3 p, n; body(p, n);
    float sun = max(0., -.5 * n.x - .62 * n.y + .6 * n.z), rim = pow(1. - clamp(n.z, 0., 1.), 3.), facing = smoothstep(-.05, .12, n.z);      // lit from the upper left; its far side is hidden
    spot = at + (p.xy / (1. - .2 * p.z) * (1. + sin(t * 1.2) * .012 + vec2(.05, .02) * puff + .12 * pulse) * .2 + vec2(0., -.02) + vec2(cos(way), sin(way)) * (1. - gather) * (.3 + .5 * a.y)) * unit;
    light = ((.36 + 1.35 * sun * sun + .25 * rim + .3 * shine * b.z) * (1. + 1.5 * pulse) + .4 * pulse) * facing * gather; dot = .36 + .18 * b.z + .1 * sun + .28 * pulse;      // it lights up all over when a light gets there, then fades
    tint = mix(tint * vec3(.62, .95, .74), tint, clamp(sun * 1.5 + pulse, 0., 1.));
  } else if (a.x < 7.5) {                              // the far sky, fine dots turning slowly
    float way = t * .006 * (.4 + b.z);
    light = .2 + .35 * shine * b.z; dot = .7 + b.z * .8;
    spot = at + mat2(cos(way), sin(way), -sin(way), cos(way)) * (vec2(a.y, a.z) * size - at) * (1. + .05 * sin(t * .13 + b.w * TAU));
  } else if (a.x > 14.5) {                             // the sky round the bird: layers of fine dots, circling and slowly drawn in
    float depth = b.z, reach = length(size) * .52, out_ = fract(a.y - t * (.004 + .012 * depth)), r = mix(unit * .8, reach, sqrt(out_));
    float way = a.z * TAU + t * (.05 + .1 * depth) * (1.6 - out_) + sin(t * .2 + b.w * TAU) * .05;
    float wave = since < 0. ? 0. : exp(-pow((r - unit * (.6 + since * 1.5)) / (unit * .28), 2.)) * exp(-since * .7);      // the burst passing through
    spot = at + vec2(cos(way), sin(way) * .86) * (r + wave * unit * .16) + pull * (8. + 40. * depth * depth);
    light = (.4 + .95 * depth * depth) * (.35 + .65 * shine) * smoothstep(0., .1, out_) * smoothstep(1., .85, out_) * (.25 + .75 * bird) + wave * .7; dot = .7 + 1.1 * depth + wave * .5;
  } else {                                             // a single light on its way in, and the short tail behind it
    float since = -1., k = a.x - 8.; vec2 home = vec2(0.);
    for (int i = 0; i < 6; i++) if (abs(k - float(i)) < .5) { since = sent[i]; home = left[i]; }
    float along = since / TRIP - a.y * .13, on = step(0., since) * step(0., along) * step(along, 1.);
    along = clamp(along, 0., 1.); float ease = along * along * (2.2 - 1.2 * along);
    float way = home.y + ease * 1.5;
    spot = at + vec2(cos(way), sin(way)) * home.x * (1. - ease) * unit;
    float head = 1. - a.y; tint = mix(vec3(.45, .95, .62), vec3(1.), head * head);
    light = on * (a.y < .001 ? 1.6 : .55 * head * head) * smoothstep(0., .06, along); dot = a.y < .001 ? 5.2 : .8 + 2.4 * head;
  }
  // the bird: every point of the globe and the source takes a place in it
  float join = max(step(a.x, 6.5), step(13.5, a.x) * step(a.x, 14.5)) * smoothstep(0., 1., clamp(bird * 1.7 - a.w * .7, 0., 1.));
  vec3 p, n; body(p, n); float sun = max(0., -.5 * n.x - .62 * n.y + .6 * n.z), rim = pow(1. - clamp(n.z, 0., 1.), 3.), facing = smoothstep(-.05, .12, n.z); p.xy /= 1. - .2 * p.z;
  float low = smoothstep(-.62, -.2, b.y), breath = sin(t * 1.2) * .012, belly = 1. - smoothstep(.1, .56, length(b.xy - vec2(0., .1)));
  float surge = since < 0. ? 0. : smoothstep(0., .14, since) * exp(-2.4 * max(0., since - .14));      // the light going in: one soft swell
  vec2 perch = at + vec2(p.x * (1. - low * (.03 - (.03 + .1 * surge + .03 * pulse) * fed - breath) + low * (.035 * puff + .05 * gulp)), .8 + (p.y - .8) * (1. + .025 * puff - .035 * gulp) - low * breath * .4) * unit + pull * 7. + vec2(sin(t * .9 + a.y * 50.), cos(t * .8 + a.z * 50.)) * max(1.4, unit * .009);
  spot = mix(spot, perch, join);
  light = mix(light * (1. - .6 * step(.01, bird) * step(a.x, 6.5) * bird), (.3 + 1.05 * sun * sun + .25 * rim + .35 * shine * b.z) * facing * (1. + .8 * belly * fed + (.7 + 1.6 * belly) * surge + (.3 + 1.3 * belly) * pulse), join); dot = mix(dot, (.55 + .35 * b.z) * (1. + .2 * live) + .25 * surge + .14 * pulse * (.4 + belly), join);
  tint = mix(tint, tint * vec3(.62, .95, .74), join * (1. - clamp(sun * 1.5 + pulse + surge, 0., 1.)));
  if (a.x > 13.5 && a.x < 14.5 && a.y < .4 && since >= 0.) {         // some of the points are thrown out, fade away, and quietly come back
    float k = clamp(since / (1.3 + .9 * b.z), 0., 1.), far = 1. - pow(1. - k, 3.), way = atan(b.y - .1, b.x) + (a.z - .5) * .9;
    spot = perch + vec2(cos(way), sin(way)) * far * (.18 + .95 * a.w * a.w + .25 * b.w) * unit + vec2(0., k * k * 16.);
    light = k < 1. ? 1.5 * pow(1. - k, 1.4) * smoothstep(0., .06, since) : light * smoothstep(2.2, 3.4, since); dot = mix(dot, 1.05 + .5 * b.z, 1. - k);
  }
  if (a.x > 15.5) {                                                    // stars that come loose now and then and fall into the middle of the bird, each time from somewhere else. landings() below works out the same times, so the bird pulses as each one gets there
    float every = 12. + 10. * b.z, c = t / every + b.w, turnNo = floor(c), took = 2.8 + 2. * a.w, age = fract(c) * every - a.z * .4, k = clamp(age / took, 0., 1.), e = pow(k, 2.6);
    float r1 = fract(sin(turnNo * 12.9898 + a.y * 78.233) * 43758.5453), r2 = fract(sin(turnNo * 39.346 + a.y * 11.135) * 24634.6345), side = r2 > .5 ? 1. : -1.;
    float way = mix(1.5708, 0., step(1., textEdge)) + (r1 * 2. - 1.) * mix(1.3, 1.95, step(1., textEdge)) + side * (e * 1.1 + age * .03);      // never from behind the words
    spot = at + vec2(cos(way), sin(way)) * (1.45 + 1.1 * r2) * (1. - e) * unit + (vec2(0., .1) * unit + pull * 7.) * e;
    float head = 1. - a.z, land = (age - took) / .9, on = step(0., age) * smoothstep(0., .25, k);
    light = k < 1. ? on * (a.z < .001 ? 1.3 : .5 * head * head * k) : a.z < .001 && land < 1. ? .8 * pow(1. - land, 2.) : 0.; dot = a.z < .001 ? (k < 1. ? 1.7 + 1.3 * e : 3. + 7. * sqrt(clamp(land, 0., 1.))) : .8 + 1.1 * head;
    light *= smoothstep(.5, 1., bird); tint = mix(vec3(.6, 1., .72), vec3(1.), head * .7);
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
/* a faint sunrise behind the bird at the end: wide and low, brightest along the line it sits on. The grain keeps the fade smooth */
const SUN_P = `precision mediump float; varying vec2 v; uniform float power; void main() {
  float up = -v.y + .1, side = exp(-v.x * v.x * 4.5) * (1. - v.x * v.x), k = up > 0. ? .38 * exp(-up * 3.2) + .62 * exp(-up * 15.) : exp(-up * up * 900.);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  gl_FragColor = vec4(max(vec3(0.), mix(vec3(1., .3, .2), vec3(1., .66, .55), k) * side * k * smoothstep(1., .6, abs(v.y)) * power + grain * .008 * step(.001, power * side * k)), 1.); }`;

function program(v, f) {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.bindAttribLocation(p, 2, 'c'); gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
const stars = gl && program(VERTEX, PIXEL), glow = stars && program(GLOW_V, GLOW_P), sun = glow && program(GLOW_V, SUN_P);
if (!sun) { world.classList.add('flat'); finale.classList.add('flat'); }
else {
  const U = {}; for (const n of ['size', 'at', 'pull', 'pose', 'unit', 'dpr', 't', 'turn', 'tilt', 'gather', 'bird', 'fed', 'since', 'textEdge', 'pulse', 'gain', 'live', 'sent', 'left']) U[n] = gl.getUniformLocation(stars, n);
  const G = {}, D = {}; for (const n of ['size', 'at', 'reach', 'power']) { G[n] = gl.getUniformLocation(glow, n); D[n] = gl.getUniformLocation(sun, n); }

  /* The points. The random numbers are seeded, so the still picture is the same every time */
  const small = Math.min(innerWidth, innerHeight) < 700, GLOBE = small ? 5400 : 9000, CORE = small ? 5200 : 9500, SKY = small ? 220 : 620, TAIL = 44, EXTRA = small ? 4200 : 9200, SWIRL = small ? 2000 : 6500, FALL = 10, FALLING = 18 * FALL;   // the bird is made of finer points, so it takes more of them
  const count = GLOBE + CORE + SKY + TAIL * 6, data = new Float32Array((count + EXTRA + SWIRL + FALLING) * 8);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pen = document.createElement('canvas').getContext('2d'), shape = new Path2D(BIRD);
  /* beside the beak or the line of a wing, which stay open: extra points there keep them easy to see */
  const { outline, skin } = BODY, lip = (x, y) => [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].some(([a, b]) => pen.isPointInPath(outline, x + a, y + b) && !pen.isPointInPath(shape, x + a, y + b));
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
      data[i * 8 + 4] = (x - 50) / 50; data[i * 8 + 5] = (y - 56) / 50; solid.set(s, i * 4);
    }
    else if (i < GLOBE || i >= count && i < count + EXTRA) solid.set(skin(x, y, i % 7 ? 1 : -1), i * 4);
    if (i < GLOBE) {
      const [, , lon, lat, , , , stray] = data.subarray(i * 8, i * 8 + 8), up = lat * 2 - 1, flat = Math.sqrt(1 - up * up), way = lon * Math.PI * 2, who = owner(Math.cos(way) * flat, up, Math.sin(way) * flat);
      if (who >= 0) { data[i * 8] = -1 - who; if (stray < .8 && Math.hypot(Math.cos(way) * flat, up) > .6) SYSTEMS[who].dots.push([way, up, flat]); }
    }
  }
  for (let i = 0, one; i < FALLING; i++) {                                    // one star and the tail behind it, FALL points in all
    if (i % FALL === 0) { let x, y; do { x = rnd() * 100; y = rnd() * 100; } while (!pen.isPointInPath(shape, x, y)); one = [16, rnd(), 0, rnd(), (x - 50) / 50, (y - 56) / 50, rnd(), rnd()]; }
    data.set(one.with(2, i % FALL / FALL), (count + EXTRA + SWIRL + i) * 8);
  }
  /* On a slow device each kind of point is thinned out alike (pace.js): [first, how many, always all of them] */
  const RUNS = [[0, GLOBE], [GLOBE, CORE], [GLOBE + CORE, SKY], [count - TAIL * 6, TAIL * 6, true], [count, EXTRA], [count + EXTRA, SWIRL], [count + EXTRA + SWIRL, still ? 0 : FALLING, true]];
  const points = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const bodies = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bodies); gl.bufferData(gl.ARRAY_BUFFER, solid, gl.STATIC_DRAW);
  const square = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  let W = 0, H = 0, dpr = 1, at = [0, 0], unit = 1, edge = 0, home = world;
  let t = 20, turn = 0, lean = 0, aim = 0, tilt = 0, nod = 0, pull = [0, 0], mouse = [0, 0], gather = still ? 1 : 0, bird = 0, fed = 0, full = false, since = -1, paused = false, ticking = false, last = 0, next = 2.4, until = 2, hit = 0, kick = 0, pulse = 0, from = -1;
  const sent = new Float32Array(6).fill(-1), left = new Float32Array(12), TRIP = 2.8;
  const tip = (y, z) => [y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];      // the globe nodding: height and depth after the tilt
  const place = ([way, up, flat], spin) => { const [y, z] = tip(up, Math.sin(way + spin) * flat), near = .74 / (1 - .16 * z); return [Math.cos(way + spin) * flat * near, y * near]; };

  tags.replaceChildren(...SYSTEMS.map(({ name }, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.onclick = () => send(i); return b; }));
  /* one dot of the patch sets off, from wherever it is now */
  const depart = i => { const dots = SYSTEMS[i].dots, [x, y] = place(dots[Math.random() * dots.length | 0], turn + lean); left[i * 2] = Math.hypot(x, y); left[i * 2 + 1] = Math.atan2(y, x); sent[i] = 0; };
  const send = i => { if (still || sent[i] >= 0 && sent[i] < TRIP) return; depart(i); if (t > busy) later(.8, () => face(i)); };

  /* The bird is alive: how it is turned (yaw, nod, roll), how it wants to be, and what it has to do. It never leaves its place */
  const me = { yaw: 0, nod: 0, roll: 0, want: [0, 0, 0], fidget: 1 };
  let todo = [], busy = 0;
  const later = (secs, job) => todo.push([t + secs, job]);
  const face = i => { const way = left[i * 2 + 1]; me.want = [-Math.cos(way) * .6, -Math.sin(way) * .24, Math.cos(way) * .1]; me.fidget = 2.4; };      // turns to the side the light comes from
  const peck = () => { me.want = [me.want[0], -.3, 0]; later(.14, () => { me.want = [me.want[0], .05, 0]; }); };
  const chirp = () => { me.want = [0, .1, -.18]; for (const [secs, tip] of [[.16, .2], [.32, -.18], [.48, .2]]) later(secs, () => { me.want = [0, .1, tip]; }); };
  function live(dt) {
    const due = todo.filter(j => j[0] <= t); todo = todo.filter(j => j[0] > t); for (const [, job] of due) job();
    if ((me.fidget -= dt) < 0) { const r = Math.random; me.want = [(r() - .5) * .9, (r() - .5) * .22, (r() - .5) * .36]; me.fidget = .9 + r() * 1.8; }      // nothing to do: looks about, cocks its head
    const quick = 1 - Math.exp(-11 * dt); ['yaw', 'nod', 'roll'].forEach((k, i) => { me[k] += (me.want[i] - me[k]) * quick; });
  }
  /* its round: a chirp, then a light from each system in turn, clockwise, and it turns to each as it comes in */
  function rounds() {
    const first = Math.random() * 6 | 0, GAP = .75; busy = t + .8 + GAP * 5 + TRIP + 1.2; chirp();
    for (let n = 0; n < 6; n++) { const i = (first + n) % 6; later(.8 + n * GAP, () => send(i)); later(.8 + n * GAP + TRIP - .62, () => face(i)); }
  }

  /* how many falling stars reach the middle of the bird between two moments: the same sums as in VERTEX */
  const landings = (a, b) => { let n = 0; for (let i = count + EXTRA + SWIRL; i < count + EXTRA + SWIRL + FALLING; i += FALL) { const w = data[i * 8 + 3], every = 12 + 10 * data[i * 8 + 6], shift = data[i * 8 + 7] - (2.8 + 2 * w) / every; n += Math.floor(b / every + shift) - Math.floor(a / every + shift); } return n; };
  const beat = () => { kick = Math.min(1.25, kick + .8); };      // several at once make one stronger pulse, up to a limit
  const take = () => { kick = Math.min(1.5, kick + 1.3); peck(); };      // a light it was waiting for: it lights up and dips its head

  function resize() {
    W = home.clientWidth; H = home.clientHeight; if (!W || !H) return;
    dpr = Math.min(devicePixelRatio || 1, PACE.sharp); canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    const wide = innerWidth > 900;
    if (home === world) {
      const words = document.querySelector('.pitch').getBoundingClientRect(), room = wide ? W - words.right : W;
      at = wide ? [words.right + room * .5, H * .5] : [W / 2, H * .5];
      unit = wide ? Math.min(room * .5, H * .52) : Math.min(W, H) * .48; edge = wide ? words.right : 0;
    } else { at = wide ? [W * .72, H * .5] : [W / 2, H - W * .46]; unit = wide ? Math.min(W * .19, H * .37) : W * .4; edge = wide ? W * .44 : 0; }
    draw();
  }
  function draw() {
    if (home === world && world.closest('.hero').style.opacity === '0.000') return;      // faded out: nothing to see
    const spin = turn + lean, here = home === world, pose = [turn * .6 + (here ? lean * 1.7 : -pull[0] * .3) + me.yaw * (here ? .85 : .5), (here ? tilt * 1.7 : -pull[1] * .3) + me.nod * (here ? 1 : .7), me.roll * (here ? 1 : .55)];
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glow); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(G.size, W, H); gl.uniform2f(G.at, ...at); gl.uniform1f(G.reach, unit * (.62 + .6 * bird));
    gl.uniform1f(G.power, gather * gather * (here ? .16 + .5 * pulse : 1 - (.75 - .3 * fed) * bird) * (.8 + .05 * Math.sin(t * 1.3) + (.5 + 1.6 * bird) * hit + 1.5 * bird * pulse + (since < 0 ? 0 : 1.6 * Math.min(1, since / .14) * Math.exp(-2.4 * Math.max(0, since - .14))))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (home === finale && bird > .01) { gl.useProgram(sun); gl.uniform2f(D.size, W, H); gl.uniform2f(D.at, at[0], at[1] + unit * .72); gl.uniform1f(D.reach, unit * 2.3); gl.uniform1f(D.power, .6 * bird * (.55 + .45 * fed)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.useProgram(stars); gl.bindBuffer(gl.ARRAY_BUFFER, points); gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.bindBuffer(gl.ARRAY_BUFFER, bodies); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(U.size, W, H); gl.uniform2f(U.at, ...at); gl.uniform1f(U.unit, unit); gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.t, t); gl.uniform1f(U.turn, spin); gl.uniform1f(U.tilt, tilt);
    gl.uniform1f(U.gather, gather); gl.uniform1f(U.bird, bird); gl.uniform1f(U.fed, still ? 1 : fed); gl.uniform1f(U.since, since); gl.uniform2f(U.pull, ...pull); gl.uniform3f(U.pose, ...pose); gl.uniform1f(U.textEdge, edge); gl.uniform1f(U.pulse, pulse); gl.uniform1f(U.gain, 1 + (1 - PACE.keep) * .5); gl.uniform1f(U.live, innerWidth > 900 && !still ? 1 : 0); gl.uniform1fv(U.sent, sent); gl.uniform2fv(U.left, left);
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
    if (home === finale) { const r = finale.getBoundingClientRect(), to = Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(r.height, innerHeight) * 1.7 - .55)); bird += Math.max(-dt * .8, Math.min(dt * .8, to - bird)); fed += ((full ? 1 : 0) - fed) * dt * 2.4; if (since >= 0 && (since += dt) > 4) since = -1; live(dt); }   // and gathers the bird, which lights up once it is fed
    if (home === finale && bird > .8 && landings(t - dt, t)) beat();
    kick *= Math.exp(-2.6 * dt); pulse += (kick - pulse) * (1 - Math.exp(-13 * dt)); hit = Math.max(0, hit - dt * 1.6);
    for (let i = 0; i < 6; i++) if (sent[i] >= 0) { const was = sent[i]; sent[i] += dt; if (was < TRIP && sent[i] >= TRIP) { hit = 1; if (home === world) take(); } if (sent[i] > TRIP + 1) sent[i] = -1; }
    if (home !== world) busy = 0;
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
    if (to && canvas.parentNode !== to) { to.prepend(canvas); bird = to === finale && still ? 1 : 0; gather = 1; todo = []; home = to; resize(); }
    if (home !== to) todo = []; home = to; go();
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
  document.addEventListener('landed', take);      // a system picked in the last section has arrived
  document.addEventListener('feast', e => { full = e.detail.fed; since = full && e.detail.burst ? 0 : -1; if (!e.detail.burst) fed = full ? 1 : 0; else if (full) peck(); });      // thread.js: the travelling light has been eaten
  document.addEventListener('pick', e => { if (!e.detail.on || home !== finale) return; const b = e.detail.from.getBoundingClientRect(), r = finale.getBoundingClientRect(), x = b.left + b.width / 2 - r.left - at[0], y = b.top + b.height / 2 - r.top - at[1], far = Math.hypot(x, y) || 1; me.want = [-x / far * .55, -y / far * .3, -x / far * .12]; me.fidget = 1.6; });      // pick.js: it looks over at what you tapped
  document.addEventListener('motion', e => { paused = !e.detail; go(); });
  canvas.addEventListener('webglcontextlost', () => { world.classList.add('flat'); finale.classList.add('flat'); });
  if (still) { left[2] = .62; left[3] = -.5; sent[1] = 1.75; }
  resize(); world.classList.add('ready'); go();
}
}
