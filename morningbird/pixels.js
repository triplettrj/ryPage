// Pixel drawings, written as rows of characters. Each letter is a colour in INK, a dot is empty.
const INK = { w: '#ffffff', p: '#17392e', g: '#3c7d66', m: '#7fc4a2', s: '#a9ccb2', c: '#e8a78f', y: '#efd37a', b: '#8fb8d8', o: '#c98f63', v: '#b9b3e0', h: '#0f2720', d: '#6f9a84', l: '#e4efe6' };

// The bird: each row lists the filled columns to the right of the middle. The left half is the same rows mirrored.
const BIRD = [[[0, 0]], [[0, 1]], [[0, 1], [8, 11]], [[0, 1], [5, 11]], [[0, 10]], [[0, 8]], [[0, 5]], [[0, 2]], [[0, 1]], [[0, 1]], [[0, 2]], [[0, 3]]];
const FLAP = [BIRD,
  [[[0, 0]], [[0, 1]], [[0, 1]], [[0, 1]], [[0, 11]], [[0, 10]], [[0, 6]], [[0, 2]], [[0, 1]], [[0, 1]], [[0, 2]], [[0, 3]]],
  [[[0, 0]], [[0, 1]], [[0, 1]], [[0, 4]], [[0, 7]], [[0, 9]], [[0, 2], [4, 10]], [[0, 2], [7, 11]], [[0, 1], [9, 11]], [[0, 1]], [[0, 2]], [[0, 3]]]];
const cells = rows => rows.flatMap((row, y) => row.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)).flatMap(x => x ? [[x, y], [-x, y]] : [[0, y]]));
const BIRD_CELLS = cells(BIRD);

const svgOf = (w, h, body, cls = '') => `<svg class="px ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" shape-rendering="crispEdges">${body}</svg>`;
const flyingBird = () => `<span class="flap">${FLAP.map(f => svgOf(23, 12, `<path fill="currentColor" d="${cells(f).map(([x, y]) => `M${x + 11} ${y}h1v1h-1z`).join('')}"/>`)).join('')}</span>`;

function sprite(rows, cls) {
  const by = {};
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') (by[ch] ??= []).push(`M${x} ${y}h1v1h-1z`); }));
  return svgOf(rows[0].length, rows.length, Object.entries(by).map(([ch, d]) => `<path fill="${INK[ch]}" d="${d.join('')}"/>`).join(''), cls);
}

const DESK = ['dddddddddddddddd', 'dddddddddddddddd', '.dd..........dd.', '.dd..........dd.'];
const TORSO = ['....hhhhhh......', '...hhhhhhhh.....', '...hhoooooo.....', '...hooooooo.....', '....oooooo......', '.....oooo.......', '...cccccccc.....', '..cccccccccc....', '..cccccccccc....'];
const WORKER = [
  [...TORSO, '..cc.cccc.llllll', '..oo.cccc.llllll', '...ooooo..llllll', ...DESK],
  [...TORSO, '..cc.cccc.llllll', '..ccocccc.llllll', '....ooooo.llllll', ...DESK],
];

const ICONS = {
  Payments: ['..yyyyy..', '.yyyyyyy.', 'yyyyoyyyy', 'yyyoooyyy', 'yyyoyyyyy', 'yyyoooyyy', 'yyyyoyyyy', '.yyyyyyy.', '..yyyyy..'],
  Bookings: ['.p.....p.', 'ccccccccc', 'ccccccccc', 'lllllllll', 'lplplplpl', 'lllllllll', 'lplplclpl', 'lllllllll', '.........'],
  Messages: ['.mmmmmmm.', 'mmmmmmmmm', 'mmmmmmmmm', 'mpmmpmmpm', 'mmmmmmmmm', '.mmmmmmm.', '.mmm.....', '.mm......', '.m.......'],
  Staff: ['...ooo...', '...ooo...', '...ooo...', '..bbbbb..', '.bbbbbbb.', '.bbbbbbb.', '.obbbbbo.', '..bb.bb..', '..bb.bb..'],
  Stock: ['.........', '..ooooo..', '..oolooo.'.slice(0, 7) + '..', '..ooooo..', 'oooo.oooo', 'oolo.oolo', 'oooo.oooo', 'oooo.oooo', '.........'],
  Accounts: ['.vvvvvvv.', '.vlllllv.', '.vvvvvvv.', '.vpppvvv.', '.vvvvvvv.', '.vppppvv.', '.vvvvvvv.', '.lllllll.', '.vvvvvvv.'],
};
