// ─────────────────────────────────────────────────────────────
//  lo-fi café profile generator
//  Edit CONFIG below, then run:  node build.mjs
//  Writes pixel-art animated SVGs into ./assets
// ─────────────────────────────────────────────────────────────
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CONFIG = {
  name: 'FUJIMORI',
  username: 'morimelon',
  // chalkboard in the header
  boardTitle: 'NOW SERVING',
  specials: ['MELANCHOLY LATTE', 'CELESTIA COLD BREW', 'PIXELWEATHER MOCHA', 'TUNESHIFT ESPRESSO'],
  specialsNote: '* BREWED AFTER MIDNIGHT',
  nowPlaying: 'LO-FI BEATS AT 0.85X VIA TUNESHIFT',
  // the order receipt (your bio) — keep values short (~14 chars)
  orderNo: 'ORDER #0909',
  order: [
    ['NAME', 'FUJIMORI'],
    ['CLASS', 'NIGHT OWL'],
    ['ALIGN', 'CHAOTIC COZY'],
    ['BREWING', 'MELANCHOLY BOT'],
    ['STACK', 'TS · RUST · JAVA'],
    ['OFF DUTY', 'GAMES · ANIME'],
    ['FUEL', 'MIDNIGHT ENERGY'],
  ],
  total: '909 CONTRIBS',
  status: 'STILL AWAKE',
  footer: ['THANKS FOR STOPPING BY', 'COME BACK FOR A REFILL'],
  // ingredients shelf: [shelf label, sub label, [[monogram, caption, pastel bg, ink], ...]]
  shelves: [
    ['ESPRESSO', 'LANGUAGES', [
      ['ts', 'TYPESCRIPT'], ['js', 'JAVASCRIPT'], ['rust', 'RUST'], ['java', 'JAVA'], ['cs', 'C SHARP'],
      ['ruby', 'RUBY'], ['julia', 'JULIA'], ['html', 'HTML'], ['css', 'CSS'],
    ]],
    ['MILK & SYRUPS', 'FRAMEWORKS', [
      ['node', 'NODE.JS'], ['discord', 'DISCORD.JS'], ['react', 'REACT'], ['vite', 'VITE'], ['postgres', 'POSTGRES'],
    ]],
    ['THE MACHINE', 'TOOLS', [
      ['vscode', 'VS CODE'], ['git', 'GIT'], ['github', 'GITHUB'], ['actions', 'ACTIONS'], ['windows', 'WINDOWS'],
    ]],
  ],
};

const P = {
  wall: '#2E2130', wall2: '#33253A', wallDark: '#241A27',
  wood: '#6B4430', woodLight: '#8A5A3C', woodHi: '#A26E4A', woodDark: '#4A2E20', woodDeep: '#3A2419',
  sky1: '#121831', sky2: '#18203F', sky3: '#1F2A4E', sky4: '#27335E',
  city1: '#0E1326', city2: '#141B33', lit: '#FFD27A', lit2: '#FFB45E',
  rain: '#A9BCE8', cream: '#F4E4C8', paper: '#F7EEDC', ink: '#3B2A26', muted: '#9C8A78',
  board: '#1E2B27', chalk: '#EDE6D6', pink: '#F2A7A0', mint: '#A7D8C0', yellow: '#F6D47A',
  neon: '#FF8FA3', sage: '#6E9A5E', coffee: '#7A4A2E', lamp: '#FFD9A0',
};

// ── 5×7 bitmap font ─────────────────────────────────────────
const F = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
  '.': ['.', '.', '.', '.', '.', '.', '#'],
  ',': ['..', '..', '..', '..', '..', '.#', '#.'],
  ':': ['.', '#', '.', '.', '.', '#', '.'],
  '!': ['#', '#', '#', '#', '#', '.', '#'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '-': ['...', '...', '...', '###', '...', '...', '...'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  "'": ['#', '#', '.', '.', '.', '.', '.'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.####'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '(': ['.#', '#.', '#.', '#.', '#.', '#.', '.#'],
  ')': ['#.', '.#', '.#', '.#', '.#', '.#', '#.'],
  '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
  '%': ['##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'],
  '~': ['.....', '.....', '.#...', '#.#.#', '...#.', '.....', '.....'],
  '_': ['....', '....', '....', '....', '....', '....', '####'],
  '=': ['....', '....', '####', '....', '####', '....', '....'],
  '>': ['#...', '.#..', '..#.', '...#', '..#.', '.#..', '#...'],
  '<': ['...#', '..#.', '.#..', '#...', '.#..', '..#.', '...#'],
  '·': ['.', '.', '.', '#', '.', '.', '.'],
  '|': ['#', '#', '#', '#', '#', '#', '#'],
  '{': ['..#', '.#.', '.#.', '#..', '.#.', '.#.', '..#'],
  '}': ['#..', '.#.', '.#.', '..#', '.#.', '.#.', '#..'],
  '♥': ['.......', '.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  '♪': ['..##.', '..#.#', '..#..', '..#..', '###..', '###..', '.....'],
};
const glyph = (c) => F[c.toUpperCase()] || F['?'];
const n = (v) => +(+v).toFixed(2);
const measure = (s) => Math.max(0, [...s].reduce((w, c) => w + glyph(c)[0].length + 1, 0) - 1);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// run-length bitmap → path data (one char selected)
function runs(rows, x, y, px, want) {
  let d = '';
  rows.forEach((row, ry) => {
    let rx = 0;
    while (rx < row.length) {
      if (row[rx] !== want) { rx++; continue; }
      let len = 1;
      while (row[rx + len] === want) len++;
      d += `M${n(x + rx * px)} ${n(y + ry * px)}h${n(len * px)}v${n(px)}h${n(-len * px)}z`;
      rx += len;
    }
  });
  return d;
}

function text(str, { x, y, px = 3, fill, anchor = 'start', maxW, cls = '', style = '' }) {
  const cells = measure(str);
  if (maxW && cells * px > maxW) px = Math.floor((maxW / cells) * 2) / 2;
  const w = cells * px;
  let cx = Math.round(anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x);
  let d = '';
  for (const c of str) {
    const g = glyph(c);
    d += runs(g, cx, y, px, '#');
    cx += (g[0].length + 1) * px;
  }
  return { svg: `<path${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''} fill="${fill}" d="${d}"/>`, w, px };
}
const T = (...a) => text(...a).svg;

function sprite(rows, x, y, px, pal, attrs = '') {
  const out = Object.entries(pal).map(([ch, col]) => {
    const d = runs(rows, x, y, px, ch);
    return d ? `<path fill="${col}" d="${d}"/>` : '';
  }).join('');
  return `<g${attrs}>${out}</g>`;
}

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const FINAL = process.env.FINAL === '1';
const svgWrap = (w, h, label, css, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" shape-rendering="crispEdges">
<defs>${defs}</defs>
<style>${css.replace(/\s+/g, ' ')}${FINAL ? '*{animation-delay:-30s!important;animation-play-state:paused!important}' : ''}</style>
${body}
</svg>
`;

// ── sprites ─────────────────────────────────────────────────
const S = {
  mug: ['.oooooooooo..', '.occcccccco..', '.owwwwwwwwooo', '.owwwwwwwwo.o', '.owwwwwwwwo.o', '.osswwwwwwooo', '.ossswwwwwo..', '..oooooooo...', 'oSSSSSSSSSSSo', '.ooooooooooo.'],
  mugPal: { o: P.ink, c: P.coffee, w: '#EADBC4', s: '#CDB89C', S: '#E0CDB0' },
  cat: ['..k.k...........', '.kpkpk..........', '.kkkkkk..kkkkk..', '.kekekkkkllllkk.', '.kkkkkkllllllkkk', '..kkkkkkkkkkkkkk', '...kkkkkkkkkkkk.', '............kkk.'],
  catPal: { k: '#D9883F', l: '#F2B36B', p: '#F2A7A0', e: '#5A3420' },
  leaves: ['....g..g....', '...gg.gg..g.', '.g.gGgG..gg.', '.ggGGgGGgg..', '..gGGGGGg...', '...gGGGg....', '....GGG.....'],
  pot: ['..tttttttt..', '..TTTTTTTT..', '...tttttt...', '...tttttt...', '...TTTTTT...', '....tttt....'],
  plantPal: { g: '#8DB377', G: '#5C8250', t: '#C4693F', T: '#9E4F2D' },
  radio: ['...........a....', '..........a.....', '.........a......', '.bbbbbbbbbbbbbb.', 'bbmmmmmmbbbbbbbb', 'bbmnmnmmbbdddbbb', 'bbmmnmnmbbbbbbbb', 'bbmnmnmmbbBBBbbb', 'bbmmmmmmbbbbbbbb', '.BBBBBBBBBBBBBB.'],
  radioPal: { a: '#9A8F86', b: '#8A5A3C', B: '#5E3B28', m: '#2A1F1C', n: '#45332C', d: P.yellow },
  shade: ['....YYYY....', '...yyyyyy...', '..yyyyyyyy..', '.yyyyyyyyyy.', 'YYYYYYYYYYYY', '....llll....'],
  shadePal: { y: '#C98A4A', Y: '#A06A36', l: '#FFE7B0' },
  cup: ['.wwwwwww..', '.wwwwwwwww', '.wwwwwww.w', '.wwwwwwwww', '..wwwww...', 'wwwwwwwww.'],
  bean: ['..bbb..', '.bbbBb.', 'bbbBbbb', 'bbBbbbb', 'bbbBbbb', 'bbBbbbb', '.bBbbb.', '..bbb..'],
  beanPal: { b: '#8A5A3C', B: '#4A2E20' },
  walkA: ['............k.k.', '...........kkkkk', 'k..........kekek', '.k.........kkkkk', '..kkkkkkkkkkkkk.', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '..k.k......k.k..', '..k.k......k.k..'],
  walkB: ['............k.k.', '...........kkkkk', '.k.........kekek', 'k..........kkkkk', '..kkkkkkkkkkkkk.', '..kkkkkkkkkkkk..', '..kkkkkkkkkkkk..', '...k.k....k.k...', '...k.k....k.k...'],
  walkPal: { k: '#D9883F', e: '#5A3420' },
};

// ── header scene ────────────────────────────────────────────
function header() {
  const U = 8, W = 1280, H = 480, rand = rng(11);
  const r = (x, y, w, h, f, e = '') => `<rect x="${n(x * U)}" y="${n(y * U)}" width="${n(w * U)}" height="${n(h * U)}" fill="${f}"${e}/>`;
  const dither = (x, y, w, f) => { let d = ''; for (let i = 0; i < w; i += 2) d += `M${(x + i + (y % 2)) * U} ${y * U}h${U}v${U}h-${U}z`; return `<path fill="${f}" d="${d}"/>`; };
  const s = [];

  // wall
  s.push(r(0, 0, 160, 60, P.wall));
  for (let x = 3; x < 160; x += 7) s.push(r(x, 0, 1, 44, P.wall2));
  s.push(dither(0, 0, 160, P.wallDark), dither(0, 1, 160, P.wallDark));

  // window interior: sky bands + dither seams
  const sky = [P.sky1, P.sky2, P.sky3, P.sky4];
  sky.forEach((c, i) => s.push(r(8, 10 + i * 7, 68, 7, c)));
  [1, 2, 3].forEach((i) => s.push(dither(8, 10 + i * 7, 68, sky[i - 1])));
  // moon + stars
  s.push(r(66, 13, 4, 4, P.cream), r(65, 14, 1, 2, P.cream), r(70, 14, 1, 2, P.cream), r(66, 13, 2, 2, '#E3D2B2'));
  for (let i = 0; i < 14; i++) {
    const x = 9 + Math.floor(rand() * 54), y = 11 + Math.floor(rand() * 10);
    s.push(`<rect class="tw" style="animation-delay:-${n(rand() * 4)}s" x="${x * U + 3}" y="${y * U + 3}" width="3" height="3" fill="${P.cream}"/>`);
  }
  // skyline
  let bx = 8;
  while (bx < 76) {
    const bw = Math.min(76 - bx, 4 + Math.floor(rand() * 6)), bh = 6 + Math.floor(rand() * 11), top = 40 - bh;
    s.push(r(bx, top, bw, bh, rand() > 0.5 ? P.city1 : P.city2));
    if (rand() > 0.7) s.push(r(bx + Math.floor(bw / 2), top - 2, 1, 2, P.city1));
    for (let yy = top + 1; yy < 39; yy += 2)
      for (let xx = bx + 1; xx < bx + bw - 1; xx += 2)
        if (rand() < 0.33) s.push(`<rect class="tw" style="animation-delay:-${n(rand() * 6)}s;animation-duration:${n(3 + rand() * 5)}s" x="${xx * U}" y="${yy * U}" width="${U}" height="${U}" fill="${rand() > 0.3 ? P.lit : P.lit2}"/>`);
    bx += bw;
  }
  // rain
  const drops = [];
  for (let i = 0; i < 46; i++) {
    drops.push(`<rect class="rain" style="animation-delay:-${n(rand() * 2)}s;animation-duration:${n(0.7 + rand() * 0.5)}s" x="${Math.floor(10 * U + rand() * 70 * U)}" y="80" width="2" height="12" fill="${P.rain}" opacity=".45"/>`);
  }
  s.push(`<g clip-path="url(#win)">${drops.join('')}</g>`);
  // neon OPEN sign
  s.push(`<g class="neon" filter="url(#glow)">${T('OPEN', { x: 12 * U, y: 13 * U, px: 4, fill: P.neon })}</g>`);
  s.push(`<rect x="${12 * U - 6}" y="${13 * U - 6}" width="${measure('OPEN') * 4 + 12}" height="40" fill="none" stroke="${P.neon}" stroke-opacity=".5" stroke-width="2"/>`);
  // window frame
  s.push(r(6, 8, 72, 2, P.wood), r(6, 40, 72, 2, P.wood), r(6, 8, 2, 34, P.wood), r(76, 8, 2, 34, P.wood));
  s.push(r(41, 10, 2, 30, P.wood), r(8, 24, 68, 1, P.wood), r(6, 8, 72, 1, P.woodHi));
  s.push(r(4, 42, 76, 2, P.woodLight), r(4, 42, 76, 1, P.woodHi));

  // string lights
  s.push(r(0, 3, 160, 1, '#1C141E'));
  const bulbCols = [P.yellow, P.pink, P.mint];
  for (let x = 4, i = 0; x < 160; x += 9, i++) {
    const c = bulbCols[i % 3];
    s.push(`<g class="bulb" style="animation-delay:${n((i % 4) * 0.6)}s"><rect x="${(x - 1) * U}" y="${3 * U}" width="${4 * U}" height="${4 * U}" fill="${c}" opacity=".12"/><rect x="${x * U}" y="${4 * U}" width="${2 * U}" height="${2 * U}" fill="${c}"/></g>`);
  }

  // pendant lamp + light cone
  s.push(r(90, 0, 1, 9, '#1C141E'));
  s.push(`<polygon class="cone" points="${85 * U},${15 * U} ${96 * U},${15 * U} ${108 * U},${44 * U} ${73 * U},${44 * U}" fill="${P.lamp}" opacity=".08"/>`);
  s.push(sprite(S.shade, 84.5 * U, 9 * U, U, S.shadePal));

  // chalkboard
  const bx0 = 102, bw0 = 54, by0 = 8, bh0 = 31;
  s.push(r(bx0, by0, bw0, bh0, P.wood), r(bx0, by0, bw0, 1, P.woodHi), r(bx0 + 2, by0 + 2, bw0 - 4, bh0 - 4, P.board));
  for (let i = 0; i < 10; i++) s.push(r(bx0 + 3 + Math.floor(rand() * 46), by0 + 3 + Math.floor(rand() * 24), 2 + Math.floor(rand() * 4), 1, P.chalk, ' opacity=".05"'));
  const cx = (bx0 + bw0 / 2) * U, inner = (bw0 - 8) * U;
  let y = (by0 + 3) * U + 2;
  s.push(T(`~ ${CONFIG.boardTitle} ~`, { x: cx, y, px: 2, fill: P.mint, anchor: 'middle' })); y += 26;
  const nm = text(CONFIG.name, { x: cx, y, px: 6, fill: P.chalk, anchor: 'middle', maxW: inner });
  s.push(`<g>${nm.svg}<rect class="write" x="${n(cx - nm.w / 2 - 4)}" y="${y - 2}" width="${n(nm.w + 8)}" height="${nm.px * 7 + 4}" fill="${P.board}" style="animation-timing-function:steps(${CONFIG.name.length})"/></g>`);
  y += nm.px * 7 + 14;
  let dash = ''; for (let x = cx - 150; x < cx + 150; x += 12) dash += `M${x} ${y}h6v2h-6z`;
  s.push(`<path fill="${P.chalk}" opacity=".35" d="${dash}"/>`); y += 14;
  s.push(T("TODAY'S SPECIAL", { x: cx, y, px: 2, fill: P.yellow, anchor: 'middle' })); y += 24;
  CONFIG.specials.forEach((sp, i) => s.push(T(sp, { x: cx, y, px: 3, fill: P.chalk, anchor: 'middle', maxW: inner, cls: 'sp', style: `animation-delay:${i * 3}s` })));
  y += 34;
  s.push(T(CONFIG.specialsNote, { x: cx, y, px: 2, fill: P.pink, anchor: 'middle' }));

  // counter
  s.push(r(0, 44, 160, 2, P.woodLight), r(0, 44, 160, 1, P.woodHi), r(0, 46, 160, 14, P.wood));
  for (let x = 12; x < 160; x += 14) s.push(r(x, 46, 1, 14, P.woodDark));
  // marquee
  const mq = `♪ NOW PLAYING: ${CONFIG.nowPlaying} ♪   ·   `;
  const mqW = (measure(mq) + 1) * 3;
  const reps = Math.ceil(1280 / mqW) + 1;
  let mqSvg = '';
  for (let i = 0; i < reps; i++) mqSvg += T(mq, { x: 4 * U + i * mqW + 8, y: 51 * U + 3, px: 3, fill: P.yellow });
  s.push(r(3, 50, 154, 5, P.woodDeep), r(3, 50, 154, 1, '#2A1A12'));
  s.push(`<g clip-path="url(#mq)"><g class="mq" style="animation-timing-function:steps(${mqW / 3})">${mqSvg}</g></g>`);

  // props
  const mugX = 16 * U, mugY = 44 * U - 80;
  s.push(sprite(S.mug, mugX, mugY, 8, S.mugPal));
  [0, 1, 2].forEach((i) => s.push(`<g class="steam" style="animation-delay:${i * 0.9}s" fill="${P.cream}" opacity="0"><rect x="${mugX + 20 + i * 20}" y="${mugY - 12}" width="8" height="8"/><rect x="${mugX + 28 + i * 20}" y="${mugY - 20}" width="8" height="8"/><rect x="${mugX + 20 + i * 20}" y="${mugY - 28}" width="8" height="8"/></g>`));
  s.push(sprite(S.leaves, 58 * U, 42 * U - 78, 6, S.plantPal, ' class="sway"'));
  s.push(sprite(S.pot, 58 * U, 42 * U - 36, 6, S.plantPal));
  const catX = 82 * U, catY = 44 * U - 56;
  s.push(sprite(S.cat, catX, catY, 7, S.catPal, ' class="breathe"'));
  s.push(T('Z', { x: catX + 8, y: catY - 22, px: 3, fill: P.chalk, cls: 'zz' }), T('Z', { x: catX + 22, y: catY - 38, px: 4, fill: P.chalk, cls: 'zz', style: 'animation-delay:1.2s' }));
  const radX = 138 * U, radY = 44 * U - 50;
  s.push(sprite(S.radio, radX, radY, 5, S.radioPal));
  [0, 1, 2].forEach((i) => s.push(T('♪', { x: radX + 10 + i * 10, y: radY - 10, px: 3, fill: [P.yellow, P.pink, P.mint][i], cls: 'note', style: `animation-delay:${i * 1.1}s` })));

  const css = `
    .tw{animation:tw 4s steps(1) infinite}@keyframes tw{50%{opacity:.2}}
    .rain{animation:rain 1s linear infinite}@keyframes rain{from{transform:translate(0,-40px)}to{transform:translate(-24px,280px)}}
    .neon{animation:neon 6s steps(1) infinite}@keyframes neon{0%,100%{opacity:1}61%{opacity:.25}63%{opacity:1}65%{opacity:.35}67%{opacity:1}}
    .bulb{animation:bulb 2.4s steps(1) infinite}@keyframes bulb{50%{opacity:.45}}
    .cone{animation:cone 5s ease-in-out infinite}@keyframes cone{50%{opacity:.04}}
    .write{transform-box:fill-box;transform-origin:right;animation:write 1.6s forwards .4s}@keyframes write{to{transform:scaleX(0)}}
    .sp{opacity:0;animation:sp 12s steps(1) infinite}@keyframes sp{0%{opacity:1}25%{opacity:0}100%{opacity:0}}
    .mq{animation:mq 28s infinite}@keyframes mq{to{transform:translateX(-${mqW}px)}}
    .steam{animation:steam 2.7s steps(6) infinite}@keyframes steam{0%{opacity:0;transform:translateY(0)}20%{opacity:.7}100%{opacity:0;transform:translateY(-30px)}}
    .sway{animation:sway 3s steps(1) infinite}@keyframes sway{50%{transform:translateX(5px)}}
    .breathe{transform-box:fill-box;transform-origin:bottom;animation:breathe 3.2s steps(1) infinite}@keyframes breathe{50%{transform:scaleY(1.06)}}
    .zz{opacity:0;animation:zz 2.4s steps(6) infinite}@keyframes zz{0%{opacity:0;transform:translate(0,0)}25%{opacity:1}100%{opacity:0;transform:translate(10px,-24px)}}
    .note{opacity:0;animation:note 3.3s steps(8) infinite}@keyframes note{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(-20px,-36px)}}
  `;
  const defs = `<clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
    <clipPath id="win"><rect x="${8 * U}" y="${10 * U}" width="${68 * U}" height="${30 * U}"/></clipPath>
    <clipPath id="mq"><rect x="${3 * U}" y="${50 * U}" width="${154 * U}" height="${5 * U}"/></clipPath>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return svgWrap(W, H, `${CONFIG.name} — lo-fi café`, css, `<g clip-path="url(#card)">${s.join('\n')}</g>`, defs);
}

// ── order receipt (bio) ────────────────────────────────────
function receipt() {
  const RW = 560, RX = 40, W = RW + 80, pad = 36, rand = rng(5);
  const L = RX + pad, R = RX + RW - pad, inner = R - L, cx = RX + RW / 2;
  const items = [];
  let y = 70;
  const dashed = () => { let d = ''; for (let x = L; x < R; x += 12) d += `M${x} ${y}h6v2h-6z`; items.push(`<path fill="${P.muted}" d="${d}"/>`); y += 22; };
  const row = (left, right, colL = P.ink, colR = P.ink) => {
    const lw = measure(left) * 3, rw = measure(right) * 3;
    let px = 3;
    if (lw + rw + 30 > inner) px = Math.floor(((inner - 30) / (measure(left) + measure(right))) * 2) / 2;
    items.push(T(left, { x: L, y, px, fill: colL }), T(right, { x: R, y, px, fill: colR, anchor: 'end' }));
    let d = ''; const a = L + measure(left) * px + 10, b = R - measure(right) * px - 10;
    for (let x = a; x < b; x += 9) d += `M${n(x)} ${n(y + 6 * px)}h3v3h-3z`;
    items.push(`<path fill="${P.muted}" opacity=".6" d="${d}"/>`);
    y += 7 * px + 16;
  };
  items.push(sprite(S.cup, cx - 25, y, 5, { w: P.ink })); y += 44;
  items.push(T('LO-FI CAFE', { x: cx, y, px: 5, fill: P.ink, anchor: 'middle' })); y += 47;
  items.push(T('EST. 2026 · OPEN LATE', { x: cx, y, px: 2, fill: P.muted, anchor: 'middle' })); y += 30;
  dashed();
  row(CONFIG.orderNo, 'TO GO', P.ink, P.muted);
  dashed();
  CONFIG.order.forEach(([k, v]) => row(`1X ${k}`, v));
  dashed();
  row('TOTAL', CONFIG.total);
  row('STATUS', CONFIG.status, P.ink, P.sage);
  dashed();
  let bars = ''; for (let x = L + 40; x < R - 40;) { const w = 2 + Math.floor(rand() * 3) * 2; if (rand() > 0.35) bars += `M${x} ${y}h${w}v48h-${w}z`; x += w + 3; }
  items.push(`<path fill="${P.ink}" d="${bars}"/>`); y += 62;
  items.push(T('THANK YOU, COME AGAIN ♥', { x: cx, y, px: 2, fill: P.ink, anchor: 'middle' })); y += 34;
  const RH = y;
  let zig = `M${RX} 36V${RH}`;
  for (let x = RX; x < RX + RW; x += 16) zig += `h8v8h8v-8`;
  zig += `V36Z`;
  const H = RH + 60;

  // counter background
  const bg = [`<rect width="${W}" height="${H}" fill="${P.wood}"/>`];
  for (let y2 = 0; y2 < H; y2 += 64) bg.push(`<rect y="${y2}" width="${W}" height="4" fill="${P.woodDark}"/>`);
  for (let i = 0; i < 90; i++) bg.push(`<rect x="${Math.floor(rand() * 160) * 8}" y="${Math.floor(rand() * (H / 8)) * 8}" width="${8 + Math.floor(rand() * 4) * 8}" height="4" fill="${rand() > 0.5 ? P.woodLight : P.woodDark}" opacity=".5"/>`);

  const css = `
    .print{animation:print 3s steps(24) forwards .3s;transform:translateY(-${RH}px)}@keyframes print{to{transform:translateY(0)}}
          `;
  const defs = `<clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath><clipPath id="slot"><rect x="0" y="36" width="${W}" height="${H}"/></clipPath>`;
  const body = `<g clip-path="url(#card)">${bg.join('')}
    <g clip-path="url(#slot)"><g class="print">
      <path d="${zig}" transform="translate(8 8)" fill="#000" opacity=".2"/>
      <path d="${zig}" fill="${P.paper}"/>
      ${items.join('\n')}
    </g></g>
    <rect x="${RX - 30}" y="20" width="${RW + 60}" height="18" fill="#1C141E"/><rect x="${RX - 30}" y="20" width="${RW + 60}" height="4" fill="#3A2C30"/><rect x="${RX - 10}" y="32" width="${RW + 20}" height="4" fill="#000"/>
  </g>`;
  return svgWrap(W, H, `Order receipt: ${CONFIG.order.map((o) => o.join(' ')).join(', ')}`, css, body, defs);
}

// ── footer ─────────────────────────────────────────────────
function footer() {
  const U = 8, W = 1280, H = 240, rand = rng(3);
  const r = (x, y, w, h, f, e = '') => `<rect x="${x * U}" y="${y * U}" width="${w * U}" height="${h * U}" fill="${f}"${e}/>`;
  const s = [r(0, 0, 160, 30, P.wall)];
  for (let x = 3; x < 160; x += 7) s.push(r(x, 0, 1, 25, P.wall2));
  s.push(r(0, 25, 160, 1, P.woodDeep), r(0, 26, 160, 4, P.wood), r(0, 26, 160, 1, P.woodLight));
  // small rainy window
  s.push(r(4, 5, 18, 16, P.wood), r(5, 6, 16, 14, P.sky2), r(5, 14, 16, 6, P.sky3));
  const drops = []; for (let i = 0; i < 14; i++) drops.push(`<rect class="rain" style="animation-delay:-${n(rand() * 2)}s;animation-duration:${n(0.7 + rand() * 0.4)}s" x="${Math.floor(5 * U + rand() * 15 * U)}" y="48" width="2" height="10" fill="${P.rain}" opacity=".5"/>`);
  s.push(`<g clip-path="url(#w)">${drops.join('')}</g>`, r(12.5, 6, 1, 14, P.wood), r(5, 12.5, 16, 1, P.wood));
  // plant
  s.push(sprite(S.leaves, 1150, 200 - 84, 6, S.plantPal, ' class="sway"'), sprite(S.pot, 1150, 200 - 42, 6, S.plantPal));
  // text
  s.push(T(CONFIG.footer[0], { x: 640, y: 48, px: 5, fill: P.cream, anchor: 'middle', maxW: 780 }));
  s.push(T(`${CONFIG.footer[1]} ♥`, { x: 640, y: 102, px: 3, fill: P.pink, anchor: 'middle' }));
  s.push(T(`@${CONFIG.username}`, { x: 640, y: 140, px: 2, fill: P.muted, anchor: 'middle' }));
  // lights
  s.push(r(0, 1, 160, 1, '#1C141E'));
  for (let x = 6, i = 0; x < 160; x += 11, i++) s.push(`<rect class="bulb" style="animation-delay:${(i % 3) * 0.7}s" x="${x * U}" y="${2 * U}" width="${U * 1.5}" height="${U * 1.5}" fill="${[P.yellow, P.pink, P.mint][i % 3]}"/>`);
  // walking cat
  s.push(`<g class="walk">${sprite(S.walkA, 0, 200 - 36, 4, S.walkPal, ' class="fa"')}${sprite(S.walkB, 0, 200 - 36, 4, S.walkPal, ' class="fb"')}</g>`);
  const css = `
    .rain{animation:rain 1s linear infinite}@keyframes rain{from{transform:translate(0,-20px)}to{transform:translate(-10px,120px)}}
    .bulb{animation:bulb 2.1s steps(1) infinite}@keyframes bulb{50%{opacity:.4}}
    .sway{animation:sway 3s steps(1) infinite}@keyframes sway{50%{transform:translateX(6px)}}
    .walk{animation:walk 22s steps(220) infinite}@keyframes walk{from{transform:translateX(-80px)}to{transform:translateX(1360px)}}
    .fa{animation:fa .5s steps(1) infinite}.fb{animation:fa .5s steps(1) infinite reverse;opacity:0}@keyframes fa{0%{opacity:1}50%{opacity:0}}
  `;
  const defs = `<clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath><clipPath id="w"><rect x="${5 * U}" y="${6 * U}" width="${16 * U}" height="${14 * U}"/></clipPath>`;
  return svgWrap(W, H, `${CONFIG.footer.join(' — ')}`, css, `<g clip-path="url(#card)">${s.join('\n')}</g>`, defs);
}

// ── 16×16 pastel pixel logos ───────────────────────────────
function grid() {
  const g = Array.from({ length: 16 }, () => Array(16).fill('.'));
  const set = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && x < 16 && y >= 0 && y < 16) g[y][x] = c; };
  const fill = (fn, c) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (fn(x + 0.5, y + 0.5)) g[y][x] = c; };
  const rect = (x, y, w, h, c) => fill((px, py) => px > x && px < x + w && py > y && py < y + h, c);
  const circle = (cx, cy, r, c) => fill((px, py) => Math.hypot(px - cx, py - cy) <= r, c);
  const ring = (cx, cy, r, c, t = 1.3) => fill((px, py) => { const d = Math.hypot(px - cx, py - cy); return d <= r && d > r - t; }, c);
  const line = (x0, y0, x1, y1, c, t = 1) => {
    const m = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) || 1;
    for (let i = 0; i <= m; i++) { const x = x0 + ((x1 - x0) * i) / m, y = y0 + ((y1 - y0) * i) / m; for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) set(x + a, y + b, c); }
  };
  const stamp = (str, x, y, c) => { let cx = x; for (const ch of str) { const gl = glyph(ch); gl.forEach((row, ry) => [...row].forEach((v, rx) => { if (v === '#') set(cx + rx, y + ry, c); })); cx += gl[0].length + 1; } };
  const roundSq = (c) => { rect(0, 0, 16, 16, c); [[0, 0], [15, 0], [0, 15], [15, 15]].forEach(([x, y]) => (g[y][x] = '.')); };
  const hex = (c, h = 7, s = 7.6) => fill((x, y) => { const dx = Math.abs(x - 8), dy = Math.abs(y - 8); return dx <= h && dy <= s - dx * 0.5; }, c);
  const shield = (c, c2) => { const f = (x, y) => { const dx = Math.abs(x - 8); if (y < 1) return false; if (y < 12) return dx <= 6.6; return dx <= 6.6 - (y - 12) * 1.9; }; fill(f, c); fill((x, y) => f(x, y) && x > 8, c2); };
  return { g, set, fill, rect, circle, ring, line, stamp, roundSq, hex, shield, rows: () => g.map((r) => r.join('')) };
}
const ICONS = {
  ts() { const G = grid(); G.roundSq('a'); G.rect(1, 1, 14, 1, 'h'); G.stamp('TS', 4, 7, 'w'); return { rows: G.rows(), pal: { a: '#9EC1EE', h: '#BCD5F4', w: '#F7FAFF' } }; },
  js() { const G = grid(); G.roundSq('a'); G.rect(1, 1, 14, 1, 'h'); G.stamp('JS', 4, 7, 'k'); return { rows: G.rows(), pal: { a: '#F6E39A', h: '#FAEFC0', k: '#4A4030' } }; },
  rust() {
    const G = grid();
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + Math.PI / 8; G.circle(8 + 6.6 * Math.cos(a), 8 + 6.6 * Math.sin(a), 1.4, 'a'); }
    G.circle(8, 8, 6.2, 'a'); G.circle(8, 8, 4.7, 'b'); G.stamp('R', 6, 5, 'k');
    return { rows: G.rows(), pal: { a: '#E9A88C', b: '#F8DCCB', k: '#7A3522' } };
  },
  java() {
    const G = grid();
    [5, 8].forEach((sx) => { G.set(sx, 7, 'c'); G.set(sx + 1, 6, 'c'); G.set(sx, 5, 'c'); G.set(sx + 1, 4, 'c'); G.set(sx, 3, 'c'); });
    G.set(11, 6, 'c'); G.set(10, 5, 'c'); G.set(11, 4, 'c');
    G.rect(3, 9, 8, 4, 'a'); G.rect(4, 13, 6, 1, 'a'); G.rect(11, 10, 2, 1, 'a'); G.rect(12, 11, 1, 1, 'a'); G.rect(11, 12, 2, 1, 'a');
    G.rect(4, 10, 1, 2, 'h'); G.rect(2, 14, 11, 1, 'b');
    return { rows: G.rows(), pal: { a: '#A9C6E8', b: '#86A9D6', h: '#D6E6F7', c: '#F2A7A0' } };
  },
  cs() { const G = grid(); G.hex('a'); G.fill((x, y) => Math.abs(x - 8) <= 7 && y > 8 && Math.abs(y - 8) <= 7.6 - Math.abs(x - 8) * 0.5, 'b'); G.stamp('C#', 3, 5, 'w'); return { rows: G.rows(), pal: { a: '#C8B0EE', b: '#B69BE6', w: '#FFFFFF' } }; },
  ruby() {
    const G = grid();
    const gem = (x, y) => { const dx = Math.abs(x - 8); if (y < 2 || y > 15) return false; if (y < 6) return dx <= 3.6 + (y - 2); return dx <= 7.6 - (y - 6) * 0.82; };
    G.fill(gem, 'a'); G.fill((x, y) => gem(x, y) && y < 6, 'b'); G.fill((x, y) => gem(x, y) && y >= 6 && Math.abs(x - 8) <= (15 - y) * 0.42, 'h');
    G.line(1, 6, 15, 6, 'c'); G.set(5, 3, 'w'); G.set(6, 3, 'w'); G.set(4, 4, 'w');
    return { rows: G.rows(), pal: { a: '#EE97A3', b: '#F7C3CA', h: '#F4B0BA', c: '#D9788A', w: '#FFFFFF' } };
  },
  julia() {
    const G = grid();
    [[8, 4.4, 'r'], [4.2, 11.2, 'g'], [11.8, 11.2, 'p']].forEach(([x, y, c]) => { G.circle(x, y, 3.4, c); G.set(x - 1.5, y - 1.5, 'w'); });
    return { rows: G.rows(), pal: { r: '#F2A7A0', g: '#A9D9A0', p: '#C9B0EE', w: '#FFFFFF' } };
  },
  html() { const G = grid(); G.shield('a', 'b'); G.stamp('5', 6, 3, 'w'); return { rows: G.rows(), pal: { a: '#F2A585', b: '#F7C2A8', w: '#FFFFFF' } }; },
  css() { const G = grid(); G.shield('a', 'b'); G.stamp('3', 6, 3, 'w'); return { rows: G.rows(), pal: { a: '#94BFEC', b: '#B7D5F4', w: '#FFFFFF' } }; },
  node() { const G = grid(); G.hex('a'); G.hex('b', 5.2, 5.8); G.stamp('N', 6, 5, 'k'); return { rows: G.rows(), pal: { a: '#9FD490', b: '#C9EABD', k: '#2F6626' } }; },
  discord() {
    const G = grid();
    G.fill((x, y) => { const dx = Math.abs(x - 8); if (y < 3 || y > 13) return false; let w = 7; if (y < 5) w = 7 - (5 - y) * 1.6; if (y > 11) w = 7 - (y - 11) * 1.2; if (y > 11 && dx < 3) return false; return dx <= w; }, 'a');
    G.rect(4, 7, 3, 3, 'k'); G.rect(9, 7, 3, 3, 'k'); G.set(4, 7, 'a'); G.set(11, 7, 'a'); G.set(5, 7, 'w'); G.set(10, 7, 'w');
    return { rows: G.rows(), pal: { a: '#C4C0F5', k: '#2E2A6B', w: '#FFFFFF' } };
  },
  react() {
    const G = grid();
    [0, 60, 120].forEach((deg) => { const a = (deg * Math.PI) / 180; for (let t = 0; t < Math.PI * 2; t += 0.04) { const x = 7 * Math.cos(t), y = 2.7 * Math.sin(t); G.set(8 + x * Math.cos(a) - y * Math.sin(a), 8 + x * Math.sin(a) + y * Math.cos(a), 'a'); } });
    G.circle(8, 8, 1.7, 'b');
    return { rows: G.rows(), pal: { a: '#9FE0EC', b: '#6CCADD' } };
  },
  vite() {
    const G = grid();
    G.fill((x, y) => y > 1 && Math.abs(x - 8) <= 7.4 - (y - 1) * 0.52, 'a'); G.fill((x, y) => y > 1 && x < 8 && Math.abs(x - 8) <= 7.4 - (y - 1) * 0.52, 'h');
    G.line(9.6, 2.5, 6.6, 7.5, 'y', 2); G.rect(6, 8, 4, 1, 'y'); G.line(9, 8.5, 7, 13, 'y', 2);
    return { rows: G.rows(), pal: { a: '#C3A8F0', h: '#D6C3F6', y: '#F6D47A' } };
  },
  postgres() {
    const G = grid();
    G.circle(8.8, 7, 5.3, 'a'); G.circle(4.4, 6.2, 3.2, 'b'); G.rect(9, 11, 2, 3, 'a'); G.rect(11, 13, 2, 1, 'a'); G.set(12, 12, 'a');
    G.set(10, 5, 'k'); G.set(11, 10, 'w'); G.set(7, 3, 'h'); G.set(8, 3, 'h');
    return { rows: G.rows(), pal: { a: '#B5CDE8', b: '#93B3DA', k: '#22405E', w: '#FFFFFF', h: '#D8E6F5' } };
  },
  vscode() {
    const G = grid();
    G.line(11.5, 2, 2.5, 9.5, 'a', 2); G.line(2.5, 6, 11.5, 13, 'a', 2); G.rect(11, 1, 3, 14, 'b'); G.rect(11, 1, 1, 14, 'h');
    return { rows: G.rows(), pal: { a: '#A8D4F5', b: '#78B4EA', h: '#9CCBF2' } };
  },
  git() {
    const G = grid();
    G.fill((x, y) => Math.abs(x - 8) + Math.abs(y - 8) <= 7.6, 'a');
    G.line(7, 4, 7, 11.5, 'w'); G.line(7, 6, 10.2, 9.2, 'w'); G.circle(7.5, 4.5, 1.3, 'w'); G.circle(7.5, 11.5, 1.3, 'w'); G.circle(10.6, 9.8, 1.3, 'w');
    return { rows: G.rows(), pal: { a: '#F2A08C', w: '#FFF4EF' } };
  },
  github() {
    const G = grid();
    G.circle(8, 8, 7.7, 'a'); G.circle(8, 7.6, 3.7, 'k');
    [[5, 3], [5, 4], [6, 4], [10, 3], [10, 4], [9, 4]].forEach(([x, y]) => G.set(x, y, 'k'));
    G.rect(6, 11, 4, 4, 'k'); G.line(3.6, 10, 5.4, 12.4, 'k'); G.set(6, 8, 'a'); G.set(9, 8, 'a');
    return { rows: G.rows(), pal: { a: '#D3CFE0', k: '#3A3446' } };
  },
  actions() {
    const G = grid();
    G.ring(4, 4, 3, 'a'); G.ring(4, 12, 3, 'a'); G.ring(12, 12, 3, 'a');
    G.line(4, 7, 4, 9, 'a'); G.line(7, 12, 9, 12, 'a'); G.line(6, 6, 9.5, 9.5, 'a');
    G.set(3, 3, 'b'); G.set(3, 4, 'b'); G.set(4, 4, 'b'); G.set(3, 5, 'b');
    G.set(10, 12, 'b'); G.set(11, 13, 'b'); G.set(12, 12, 'b'); G.set(13, 11, 'b');
    return { rows: G.rows(), pal: { a: '#9EBDF0', b: '#F6D47A' } };
  },
  windows() {
    const G = grid();
    [[1, 1], [9, 1], [1, 9], [9, 9]].forEach(([x, y]) => { G.rect(x, y, 6, 6, 'a'); G.rect(x, y, 6, 1, 'h'); });
    return { rows: G.rows(), pal: { a: '#9FD3F2', h: '#C7E6F8' } };
  },
};

// ── ingredients shelf (pastel pixel tech icons) ────────────
function ingredients() {
  const W = 1280, ROW = 160, TOP = 28, H = TOP + CONFIG.shelves.length * ROW + 4;
  const C = 4, TILE = 16 * C, SLOT = 112, X0 = 252;
  const s = [`<rect width="${W}" height="${H}" fill="${P.wall}"/>`];
  for (let x = 24; x < W; x += 56) s.push(`<rect x="${x}" y="0" width="8" height="${H}" fill="${P.wall2}"/>`);
  let k = 0;
  CONFIG.shelves.forEach(([label, sub, items], row) => {
    const top = TOP + row * ROW;
    // label
    s.push(T(label, { x: 40, y: top + 30, px: 3, fill: P.cream, maxW: 190 }));
    s.push(T(sub, { x: 40, y: top + 58, px: 2, fill: P.muted }));
    // shelf plank + brackets
    const shelfY = top + 116;
    s.push(`<rect x="232" y="${shelfY}" width="${W - 256}" height="12" fill="${P.woodLight}"/><rect x="232" y="${shelfY}" width="${W - 256}" height="4" fill="${P.woodHi}"/><rect x="232" y="${shelfY + 12}" width="${W - 256}" height="4" fill="${P.woodDeep}"/>`);
    [260, W - 52].forEach((bx) => s.push(`<rect x="${bx}" y="${shelfY + 16}" width="8" height="16" fill="${P.woodDark}"/><rect x="${bx - 8}" y="${shelfY + 16}" width="24" height="4" fill="${P.woodDark}"/>`));
    items.forEach(([key, cap], i) => {
      const cx = X0 + i * SLOT + SLOT / 2, ix = cx - TILE / 2, iy = top + 14;
      const ic = ICONS[key]();
      s.push(`<rect x="${cx - 24}" y="${iy + TILE + 2}" width="48" height="4" fill="#000" opacity=".25"/>`);
      s.push(`<g class="hop" style="animation-delay:${n(k * 0.12)}s">${sprite(ic.rows, ix, iy, C, ic.pal)}${ic.rows[2][2] !== '.' ? `<rect x="${ix + 2 * C}" y="${iy + 2 * C}" width="${C}" height="${C}" fill="#fff" opacity=".9" class="tw" style="animation-delay:${n((k * 0.37) % 3)}s"/>` : ''}</g>`);
      s.push(T(cap, { x: cx, y: top + 96, px: 2, fill: P.cream, anchor: 'middle', maxW: SLOT - 8 }));
      k++;
    });
    // café props fill the empty end of short shelves
    const free0 = X0 + items.length * SLOT + 30, free1 = W - 60;
    const props = free1 - free0 < 200 ? [] : row % 2 ? ['plant', 'mug', 'beans'] : ['cat', 'radio', 'plant'];
    const slot = (free1 - free0) / Math.max(1, props.length);
    props.forEach((p, i) => {
      const mid = free0 + slot * i + slot / 2;
      if (p === 'plant') s.push(sprite(S.leaves, mid - 30, shelfY - 65, 5, S.plantPal, ' class="sway"'), sprite(S.pot, mid - 30, shelfY - 30, 5, S.plantPal));
      if (p === 'mug') {
        const x = mid - 32, y = shelfY - 50;
        s.push(sprite(S.mug, x, y, 5, S.mugPal));
        [0, 1, 2].forEach((j) => s.push(`<g class="steam" style="animation-delay:${j * 0.9}s" fill="${P.cream}" opacity="0"><rect x="${x + 12 + j * 12}" y="${y - 8}" width="5" height="5"/><rect x="${x + 17 + j * 12}" y="${y - 13}" width="5" height="5"/><rect x="${x + 12 + j * 12}" y="${y - 18}" width="5" height="5"/></g>`));
      }
      if (p === 'beans') s.push(sprite(S.bean, mid - 30, shelfY - 40, 5, S.beanPal), sprite(S.bean, mid + 10, shelfY - 32, 4, S.beanPal));
      if (p === 'cat') {
        const x = mid - 48, y = shelfY - 48;
        s.push(sprite(S.cat, x, y, 6, S.catPal, ' class="breathe"'));
        s.push(T('Z', { x: x + 8, y: y - 18, px: 2, fill: P.cream, cls: 'zz' }), T('Z', { x: x + 20, y: y - 32, px: 3, fill: P.cream, cls: 'zz', style: 'animation-delay:1.2s' }));
      }
      if (p === 'radio') {
        const x = mid - 40, y = shelfY - 50;
        s.push(sprite(S.radio, x, y, 5, S.radioPal));
        [0, 1, 2].forEach((j) => s.push(T('♪', { x: x + 14 + j * 12, y: y - 8, px: 3, fill: [P.yellow, P.pink, P.mint][j], cls: 'note', style: `animation-delay:${j * 1.1}s` })));
      }
    });
  });
  const css = `
    .hop{animation:hop 3.6s steps(1) infinite}@keyframes hop{0%,12%,100%{transform:translateY(0)}6%{transform:translateY(-6px)}}
    .tw{animation:tw 2.4s steps(1) infinite}@keyframes tw{50%{opacity:.1}}
    .steam{animation:steam 2.7s steps(6) infinite}@keyframes steam{0%{opacity:0;transform:translateY(0)}20%{opacity:.7}100%{opacity:0;transform:translateY(-24px)}}
    .sway{animation:sway 3s steps(1) infinite}@keyframes sway{50%{transform:translateX(4px)}}
    .breathe{transform-box:fill-box;transform-origin:bottom;animation:breathe 3.2s steps(1) infinite}@keyframes breathe{50%{transform:scaleY(1.06)}}
    .zz{opacity:0;animation:zz 2.4s steps(6) infinite}@keyframes zz{0%{opacity:0;transform:translate(0,0)}25%{opacity:1}100%{opacity:0;transform:translate(10px,-20px)}}
    .note{opacity:0;animation:note 3.3s steps(8) infinite}@keyframes note{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(-16px,-28px)}}
  `;
  const defs = `<clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>`;
  const alt = CONFIG.shelves.map(([l, , it]) => `${l}: ${it.map((x) => x[1]).join(', ')}`).join('; ');
  return svgWrap(W, H, alt, css, `<g clip-path="url(#card)">${s.join('\n')}</g>`, defs);
}

// ── write ──────────────────────────────────────────────────
const OUT = process.env.OUT || join(dirname(fileURLToPath(import.meta.url)), 'assets');
mkdirSync(OUT, { recursive: true });
const files = { header: header(), receipt: receipt(), ingredients: ingredients(), footer: footer() };
for (const [f, svg] of Object.entries(files)) {
  writeFileSync(join(OUT, `${f}.svg`), svg);
  console.log(`assets/${f}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
}
