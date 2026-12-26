// MorningBird's own globe, running live. Copied from public/morningbird/ (bird.js, pace.js, world.js), minus the big bird
// at the end of that page. If the globe changes there, copy it again.
/* The MorningBird bird, seen from the front, on a 100 by 100 grid: sitting, wings folded, plump from eating all the data.
   It is a small circle sunk into a wide one, with two arcs for the wings and the beak left open, the same on both sides.
   The logo draws it in points of light set in rings (inline in both index.html files), the globe gathers into it at the
   end of the page, and tab-plump.svg is a bolder version for small sizes. */
const BIRD = 'M32.1 20.1L34.4 17L37.4 14.2L40.7 12.2L44.5 10.7L48.3 10.1L52.2 10.1L56.2 10.9L58.6 11.9L61.1 13.2L63.2 14.7L65.1 16.4L67.8 19.9L70.6 25.6L72.8 28.8L75.1 31.2L78.8 34L81.2 36.2L83.1 38.2L85.2 40.9L87 43.9L88.5 46.9L89.8 50.1L90.7 53.5L91.3 56.8L91.5 60.3L91.4 63.7L91 67.1L90.2 70.5L89.1 73.7L87.7 76.8L86 79.8L84 82.6L81.8 85.2L79.3 87.6L76.6 89.7L72.9 91.9L69.2 93.6L65.7 94.8L61.8 95.6L56.6 96L42.8 96L38.5 95.6L34.9 94.9L31.6 93.9L28.4 92.6L24.9 90.6L22.1 88.7L19.5 86.4L17.1 84L14.8 81.1L12.7 77.6L11.1 74.3L9.8 70.5L9 66.9L8.5 62.8L8.5 59.2L8.9 55.7L9.7 51.8L10.8 48.5L11.9 45.9L13.4 43.1L15.3 40.2L17.5 37.6L19.5 35.6L24.9 31.2L26.6 29.5L28.7 26.7zM44 32.4L49.4 40L50 40.3L50.6 40L56 32.4L56.1 32L55.8 31.4L50 27.9L44.2 31.4L43.9 31.9zM32.6 39.9L33.1 39.2L32.8 38.2L32 37.7L31.1 37.8L28.9 39.5L26.9 41.3L23.4 45.3L21.2 48.8L19.6 52.5L18.4 56.3L17.8 60.3L17.7 63.1L18 67.1L18.8 71L19.6 73.6L21.3 77.3L23.4 80.7L26 83.9L27 84.9L27.7 85.2L28.3 85.1L28.9 84.7L29.1 84L29.1 83.4L26.3 80.2L24.2 77.1L22.5 73.8L21.3 70.4L20.4 65.5L20.4 60.6L20.7 58.1L21.6 54.6L23 51.1L24.1 48.9L25.5 46.9L27.8 44L30.5 41.5zM70.4 42.3L72.2 44L74.5 46.9L77 51.1L78.7 55.7L79.3 58.1L79.7 61.8L79.4 66.7L78.4 71.5L77 75L75.2 78.2L73.7 80.2L70.9 83.4L70.9 84L71.1 84.6L71.5 85L72.2 85.2L73.1 84.8L76.6 80.7L78.1 78.4L79.9 74.9L80.8 72.3L81.8 68.4L82.2 65.7L82.3 61.7L82 59L81.2 55L79.9 51.2L78.1 47.6L75.8 44.3L72.2 40.4L68.9 37.8L68.1 37.7L67.5 37.9L66.9 38.7L67.1 39.7z';
/* Its body, for every bird on the page. The outline is blown up like a balloon: thick where it is wide, thin at the edges. u is the
   thickness squared, on a 100 by 100 grid: the shape a stretched skin takes over the outline, which over a circle is exactly a ball.
   skin gives the depth at a place and which way it faces, on the near side (1) or the far one (-1) */
const BODY = (() => {
  const pen = document.createElement('canvas').getContext('2d'), outline = new Path2D(BIRD.slice(0, BIRD.indexOf('M', 1))), u = new Float32Array(10000), inner = [];
  if (pen) for (let i = 101; i < 9899; i++) if (pen.isPointInPath(outline, i % 100 + .5, (i / 100 | 0) + .5)) inner.push(i);
  for (let round = 0; round < 160; round++) for (const i of inner) u[i] += 1.92 * ((u[i - 1] + u[i + 1] + u[i - 100] + u[i + 100] + .0016) / 4 - u[i]);
  const at = (x, y) => { const X = x - .5, Y = y - .5, i = (Y | 0) * 100 + (X | 0), fx = X % 1, fy = Y % 1; return (u[i] * (1 - fx) + u[i + 1] * fx) * (1 - fy) + (u[i + 100] * (1 - fx) + u[i + 101] * fx) * fy; };
  const skin = (x, y, side = 1) => { const z = Math.sqrt(at(x, y)), nx = -(at(x + 1, y) - at(x - 1, y)) / .08, ny = -(at(x, y + 1) - at(x, y - 1)) / .08, long = Math.hypot(nx, ny, z) || 1; return [z * side, nx / long, ny / long, z / long * side]; };
  return { outline, skin };
})();
/* Keeping up on a slower computer or phone. The page is always the same story at the same speed; a device that struggles just gets
   fewer points of light. The two things that draw on every frame (world.js and race.js) say when they do: beat(time). If the
   usual gap between frames stays long for a couple of seconds, PACE.keep (the share of the points drawn) glides down and
   PACE.sharp (the most screen dots per point of the page) drops. On a machine that keeps up nothing changes, and the
   check is one subtraction per frame. It never goes back up while the page is open, so it can't flicker between the two. */
const PACE = { level: 0, keep: 1, sharp: 2 };
{
const STEPS = [null, { keep: .55, sharp: 1.25, over: 27 }, { keep: .3, sharp: 1, over: 40 }];      // over: milliseconds between frames that count as struggling. A phone saving its battery runs at a steady 33, so it stops at the first step
let last = 0, gaps = [], slow = 0;
PACE.beat = time => {
  const gap = time - last; last = time; if (gap <= 0) return;                       // both of them in the same frame
  const goal = STEPS[PACE.level]?.keep ?? 1; if (PACE.keep > goal) PACE.keep = Math.max(goal, PACE.keep - Math.min(gap, 100) / 4000);      // thinning out over a second or two, not all at once
  if (PACE.level === STEPS.length - 1 || time < 1500 || gap > 400) return;          // still opening, or it had stopped for a while
  gaps.push(gap); if (gaps.length < 24) return;
  const usual = gaps.sort((a, b) => a - b)[12]; gaps = [];                          // the middle one, so a single hiccup doesn't count
  slow = usual > STEPS[PACE.level + 1].over ? slow + 1 : 0; if (slow < 3) return;
  slow = 0; PACE.level++; PACE.sharp = STEPS[PACE.level].sharp; document.dispatchEvent(new CustomEvent('lighter'));
};
}

export function mount(host) {
/* Each system owns a patch of the globe: [name, where round the edge its patch sits, in degrees from the right, how big] */
const SYSTEMS = [['Booking', -92, .74], ['POS', -30, .6], ['Online shop', 27, .72], ['Payroll', 86, .6], ['Maintenance', 146, .66], ['Accounting', 211, .8]]
  .map(([name, deg, size]) => { const way = deg * Math.PI / 180, out = .74; return { name, size, x: Math.cos(way) * out, y: Math.sin(way) * out, z: Math.sqrt(1 - out * out), dots: [] }; });
const world = host, tags = document.createElement('div'), finale = document.createElement('div'), eyes = [];      // the finale, further down MorningBird's own page, is left out here
tags.className = 'tags'; world.append(document.createElement('canvas'), tags);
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

function program(v, f) {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
  gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.bindAttribLocation(p, 2, 'c'); gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
const stars = gl && program(VERTEX, PIXEL), glow = stars && program(GLOW_V, GLOW_P);
if (!glow) throw new Error('No WebGL');
{
  const U = {}; for (const n of ['size', 'at', 'pull', 'pose', 'unit', 'dpr', 't', 'turn', 'tilt', 'gather', 'bird', 'fed', 'since', 'textEdge', 'pulse', 'gain', 'live', 'sent', 'left']) U[n] = gl.getUniformLocation(stars, n);
  const G = {}; for (const n of ['size', 'at', 'reach', 'power']) G[n] = gl.getUniformLocation(glow, n);

  /* The points. The random numbers are seeded, so the still picture is the same every time */
  const small = Math.min(innerWidth, innerHeight) < 700, GLOBE = small ? 5400 : 9000, CORE = small ? 5200 : 9500, SKY = small ? 220 : 620, TAIL = 44, EXTRA = 0, SWIRL = 0, FALL = 10, FALLING = 0;      // the last three are the finale's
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
      const beside = innerWidth > 1150 && innerWidth > innerHeight;
      at = beside ? [W * .735, H * .49] : [W / 2, H * .5];
      unit = beside ? Math.min(W * .25, H * .5) : Math.min(W, H) * .48; edge = 0;
      /* beside the words, the circle and its names never reach them */
      if (beside) { const words = [...home.parentNode.querySelectorAll('h2, .say p')], r = home.getBoundingClientRect().left, end = Math.max(0, ...words.map(e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().right - r; })); unit = Math.min(unit, Math.max(120, (at[0] - end - 150) / .8)); }
    } else { at = wide ? [W * .72, H * .5] : [W / 2, H - W * .46]; unit = wide ? Math.min(W * .19, H * .37) : W * .4; edge = wide ? W * .44 : 0; }
    draw();
  }
  function draw() {
    const spin = turn + lean, here = home === world, pose = [turn * .6 + (here ? lean * 1.7 : -pull[0] * .3) + me.yaw * (here ? .85 : .5), (here ? tilt * 1.7 : -pull[1] * .3) + me.nod * (here ? 1 : .7), me.roll * (here ? 1 : .55)];
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(glow); gl.bindBuffer(gl.ARRAY_BUFFER, square); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(G.size, W, H); gl.uniform2f(G.at, ...at); gl.uniform1f(G.reach, unit * (.62 + .6 * bird));
    gl.uniform1f(G.power, gather * gather * (here ? .16 + .5 * pulse : 1 - (.75 - .3 * fed) * bird) * (.8 + .05 * Math.sin(t * 1.3) + (.5 + 1.6 * bird) * hit + 1.5 * bird * pulse + (since < 0 ? 0 : 1.6 * Math.min(1, since / .14) * Math.exp(-2.4 * Math.max(0, since - .14))))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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
  const watch = (place, threshold) => { const eye = new IntersectionObserver(es => {
    seen.set(place, es.at(-1).isIntersecting);
    const to = seen.get(finale) ? finale : seen.get(world) ? world : null;
    if (to && canvas.parentNode !== to) { to.prepend(canvas); bird = to === finale && still ? 1 : 0; gather = 1; todo = []; home = to; resize(); }
    if (home !== to) todo = []; home = to; go();
  }, { threshold }); eye.observe(place); eyes.push(eye); };
  watch(world, .02);
  const size = new ResizeObserver(() => { if (home) resize(); }); size.observe(world); eyes.push(size);
  document.fonts.ready.then(() => { if (home) resize(); });
  document.addEventListener('visibilitychange', go);
  document.addEventListener('lighter', () => { if (home) resize(); });
  const hero = world.parentNode;
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim = (e.clientX / innerWidth - .5) * -.36; nod = (e.clientY / innerHeight - .5) * -.24; } });
  hero.addEventListener('pointerleave', () => { aim = nod = 0; });
  canvas.addEventListener('webglcontextlost', () => { if (!paused) world.classList.add('flat'); });
  if (still) { left[2] = .62; left[3] = -.5; sent[1] = 1.75; }
  resize(); world.classList.add('ready'); go();
  /* The home page holds the globe still while you scroll, and each system sends its light in turn as you go */
  let told = 0;
  const tell = p => {
    const now = p <= .02 ? 0 : Math.min(6, 1 + Math.floor(p * 6.4));
    if (now === told) return;
    for (let i = told; i < now; i++) send(i);
    told = now; next = 2.5; todo = []; busy = 0;
    [...tags.children].forEach((b, i) => b.classList.toggle('in', i < now));
  };
  return { tell, stop() { paused = true; eyes.forEach(e => e.disconnect()); gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
}
