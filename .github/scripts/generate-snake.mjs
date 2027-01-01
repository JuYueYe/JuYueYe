// Generates a 100% inside-the-grid contribution snake SVG (dark & light themes).
// Zero dependencies. Strictly traverses all 53x7 cells via a serpentine path so the
// snake never leaves the grid and is never clipped.
import fs from 'node:fs';
import path from 'node:path';

const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || 'JuYueYe';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const OUT = path.resolve('assets/cards');
fs.mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: {
    c0: '#15203a', c1: '#0d1426', border: '#7dd3fc', borderOp: 0.17,
    dots: ['#1c2742', '#1e3a5f', '#2563eb', '#60a5fa', '#bae6fd'],
    snake: ['#e0f2fe', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0284c7'],
    label: '#64748b',
  },
  light: {
    c0: '#ffffff', c1: '#eef4ff', border: '#2563eb', borderOp: 0.16,
    dots: ['#e3eaf6', '#bfdbfe', '#93c5fd', '#60a5fa', '#2563eb'],
    snake: ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'],
    label: '#64748b',
  },
};

async function fetchCalendar() {
  if (!TOKEN) throw new Error('GITHUB_TOKEN / GH_TOKEN is required');
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-snake' },
    body: JSON.stringify({
      query: `query($login:String!){ user(login:$login){ contributionsCollection{ contributionCalendar{ weeks{ contributionDays{ contributionLevel } } } } } }`,
      variables: { login: LOGIN },
    }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data.user.contributionsCollection.contributionCalendar.weeks;
}

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

const weeks = await fetchCalendar();
const COLS = weeks.length; // typically 53
const ROWS = 7;
const CELL = 16;
const SIZE = 12;
const PAD_X = 24;
const PAD_TOP = 34;
const PAD_BOT = 24;
const W = PAD_X * 2 + COLS * CELL;
const H = PAD_TOP + ROWS * CELL + PAD_BOT;

// Build serpentine path strictly inside [0..COLS-1] x [0..ROWS-1]
const pathPts = [];
for (let r = 0; r < ROWS; r++) {
  if (r % 2 === 0) {
    for (let c = 0; c < COLS; c++) pathPts.push([c, r]);
  } else {
    for (let c = COLS - 1; c >= 0; c--) pathPts.push([c, r]);
  }
}

function render(themeName) {
  const th = THEMES[themeName];
  const N = pathPts.length;
  const dur = 28; // seconds per full loop

  // Map each (c, r) to its index along the serpentine path so cells get eaten on contact
  const visitIdx = new Map();
  pathPts.forEach(([c, r], i) => visitIdx.set(`${c},${r}`, i));

  let gridRects = '';
  for (let c = 0; c < COLS; c++) {
    const days = weeks[c].contributionDays;
    for (let r = 0; r < days.length; r++) {
      const lv = LEVEL[days[r].contributionLevel] ?? 0;
      const x = PAD_X + c * CELL + 2;
      const y = PAD_TOP + r * CELL + 2;
      if (lv > 0) {
        const idx = visitIdx.get(`${c},${r}`) ?? 0;
        const eatAt = Math.min(0.985, Math.max(0.005, idx / N));
        const after = Math.min(0.995, eatAt + 0.006);
        const orig = th.dots[lv];
        const empty = th.dots[0];
        gridRects += `<rect x="${x}" y="${y}" width="${SIZE}" height="${SIZE}" rx="3" fill="${orig}"><animate attributeName="fill" values="${orig};${orig};${empty};${empty};${orig}" keyTimes="0;${eatAt.toFixed(4)};${after.toFixed(4)};0.98;1" dur="${dur}s" repeatCount="indefinite"/></rect>`;
      } else {
        gridRects += `<rect x="${x}" y="${y}" width="${SIZE}" height="${SIZE}" rx="3" fill="${th.dots[0]}"/>`;
      }
    }
  }

  // Convert grid coords to pixel coords for snake segments
  const keyTimes = [];
  const xs = [];
  const ys = [];
  for (let i = 0; i < N; i++) {
    const [c, r] = pathPts[i];
    keyTimes.push((i / N).toFixed(4));
    xs.push(PAD_X + c * CELL + 2);
    ys.push(PAD_TOP + r * CELL + 2);
  }
  keyTimes.push('1');
  xs.push(xs[0]);
  ys.push(ys[0]);

  const ktStr = keyTimes.join(';');

  let snake = '';
  const segCount = 5;
  for (let s = segCount - 1; s >= 0; s--) {
    const segSize = s === 0 ? 12 : Math.max(8, 12 - s * 0.9);
    const offset = (12 - segSize) / 2;
    const begin = (-(s * dur) / N).toFixed(3);
    snake += `<g>
      <rect width="${segSize.toFixed(1)}" height="${segSize.toFixed(1)}" x="${offset.toFixed(1)}" y="${offset.toFixed(1)}" rx="${(segSize * 0.35).toFixed(1)}" fill="${th.snake[s]}"${s === 0 ? ' filter="url(#sglow)"' : ''}/>
      <animateTransform attributeName="transform" type="translate" values="${xs.map((vx, i) => `${vx},${ys[i]}`).join(';')}" keyTimes="${ktStr}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
    </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Contribution Snake">
<defs>
  <linearGradient id="sbg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${th.c0}"/>
    <stop offset="1" stop-color="${th.c1}"/>
  </linearGradient>
  <filter id="sglow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="2.5" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<rect width="${W}" height="${H}" rx="16" fill="url(#sbg)"/>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="15.25" fill="none" stroke="${th.border}" stroke-opacity="${th.borderOp}" stroke-width="1.5"/>
<text x="${PAD_X}" y="22" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" font-weight="600" fill="${th.label}" letter-spacing="2.8">CONTRIBUTIONS · ${COLS}×${ROWS} GRID</text>
${gridRects}
${snake}
</svg>
`;
}

for (const name of ['dark', 'light']) {
  const out = path.join(OUT, `snake-${name}.svg`);
  fs.writeFileSync(out, render(name), 'utf8');
  console.log('wrote', out);
}
