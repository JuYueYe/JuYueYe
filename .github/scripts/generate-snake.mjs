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
    snake: ['#61fff3', '#48caff', '#668aff', '#9565ff', '#bc82ff'],
    label: '#64748b',
  },
  light: {
    c0: '#ffffff', c1: '#eef4ff', border: '#2563eb', borderOp: 0.16,
    dots: ['#e3eaf6', '#bfdbfe', '#93c5fd', '#60a5fa', '#2563eb'],
    snake: ['#00af80', '#00ad9d', '#009fc0', '#148cd6', '#4275df'],
    label: '#64748b',
  },
};

async function fetchCalendar() {
  if (!TOKEN) throw new Error('GITHUB_TOKEN / GH_TOKEN is required');
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-snake' },
    body: JSON.stringify({
      query: `query($login:String!){ user(login:$login){ contributionsCollection{ contributionCalendar{ weeks{ contributionDays{ weekday contributionLevel } } } } } }`,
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


const food = new Map();
weeks.forEach(({ contributionDays }, x) => {
  for (const day of contributionDays) {
    const level = LEVEL[day.contributionLevel];
    if (level) food.set(day.weekday * COLS + x, level);
  }
});

// A simple orthogonal cycle has even length. Leave an empty corner out
// on odd calendars, or use the right inset as a return lane if all four are lit.
function makeRoute() {
  const corner = [6 * COLS + COLS - 1, 6 * COLS, COLS - 1, 0].find(i => !food.has(i));
  const extra = COLS % 2 && corner === undefined;
  const width = COLS + Number(extra);
  const even = width - width % 2;
  const route = [];
  const add = (x, y) => {
    if (corner % COLS === 0) x = width - 1 - x;
    if (corner < COLS) y = 6 - y;
    route.push([x, y]);
  };
  // Weave through the upper six rows, folding in pairs along the edges.
  for (let x = 0; x < even; x++) {
    for (let j = 0; j < 5; j++) {
      const y = x % 2 ? j : 4 - j;
      add(x, y);
      if (x === even - 1 && width > even && y % 2 === 0) {
        add(even, y);
        add(even, y + 1);
      }
    }
  }
  for (let x = even - 1; x >= 0; x -= 2) {
    add(x, 5);
    add(x, 6);
    add(x - 1, 6);
    add(x - 1, 5);
  }

  // Collapse empty U-turns, including those crossing the loop seam.
  const lit = ([x,y]) => x < COLS && food.has(y * COLS + x);
  const adjacent = ([x,y], [u,v]) => Math.abs(x-u) + Math.abs(y-v) === 1;
  let unchanged = 0;
  while (route.length > 32 && unchanged < route.length) {
    if (!lit(route[1]) && !lit(route[2]) && adjacent(route[0], route[3])) {
      route.splice(1, 2);
      unchanged = 0;
    } else {
      route.push(route.shift());
      unchanged++;
    }
  }
  if (route.filter(lit).length !== food.size ||
      route.some((p,i) => !adjacent(p,route[(i+1)%route.length])) ||
      new Set(route.map(String)).size !== route.length) throw Error('Invalid snake route');
  // Open a vertical edge on the left so entry and exit never cross food.
  const left = Math.min(...route.map(([x]) => x));
  const start = route.findIndex(([x],i) =>
    x === left && route[(i+route.length-1)%route.length][0] === left);
  if (start < 0) throw Error('Missing entry edge');
  return route.slice(start).concat(route.slice(0,start));
}

const route = makeRoute();
const step = 0.135;
const tail = 11;
const point = ([x,y]) => [PAD_X + CELL*x + 8, PAD_TOP + CELL*y + 8];
const entry = route[0][0] + 3; // start one cell beyond the left border
const travel = (2*entry + route.length - 1)*step;
const reset = travel + tail*step + 1;
const dur = Number((reset + 0.7).toFixed(3));
const timesFor = (...seconds) => seconds.map(t => (t/dur).toFixed(8)).join(';');
const track = 'M-16,' + point(route[0])[1] + ' L' + route.map(point).join(' L') +
  ' H-16';
const visits = new Map(route.map((p,i) => [String(p),i]));

function render(name) {
  const th = THEMES[name];
  const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution Snake">
<defs>
<linearGradient id="bg" x2="1" y2="1"><stop stop-color="${th.c0}"/><stop offset="1" stop-color="${th.c1}"/></linearGradient>
<path id="track" d="${track}"/>
</defs>
<rect width="${W}" height="${H}" rx="16" fill="url(#bg)"/>
<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="15" fill="none" stroke="${th.border}" opacity="${th.borderOp}"/>
<g font-family="Consolas,monospace" font-size="11" fill="${th.label}" letter-spacing="2">
<text x="26" y="22">CONTRIBUTIONS</text></g>`];
  th.dots.forEach((color,i) => svg.push(`<rect x="${W-72+i*10}" y="14" width="8" height="8" rx="2" fill="${color}"/>`));
  for (let y=0; y<ROWS; y++) for (let x=0; x<COLS; x++) {
    const [cx,cy] = point([x,y]);
    const level = food.get(y*COLS+x);
    const tile = color => `<rect x="-6" y="-6" width="${SIZE}" height="${SIZE}" rx="3" fill="${color}"/>`;
    svg.push(`<g transform="translate(${cx} ${cy})">${tile(th.dots[0])}`);
    if (level) {
      const hit = (entry + visits.get(String([x,y])))*step;
      const timing = `dur="${dur}s" repeatCount="indefinite"`;
      const times = timesFor(0, hit, hit+step, hit+3*step, reset, dur);
      svg.push(`<g>${tile(th.dots[level])}<animateTransform attributeName="transform" type="scale" values="1;1;0;0;0;1" keyTimes="${times}" ${timing}/><animate attributeName="opacity" values="1;1;0;0;0;1" keyTimes="${times}" ${timing}/></g>
<circle r="9" fill="none" stroke="${th.snake[0]}" opacity="0"><animate attributeName="opacity" values="0;0;.8;0;0;0" keyTimes="${times}" ${timing}/></circle>`);
    }
    svg.push('</g>');
  }
  for (let s=tail; s>=0; s--) {
    const size = s ? 15-s*.72 : 17;
    const position = s * 4 / tail;
    const index = Math.min(3, Math.floor(position));
    const color = '#' + [1,3,5].map(offset => {
      const channel = i => parseInt(th.snake[i].slice(offset, offset+2), 16);
      const value = channel(index) + (channel(index+1)-channel(index))*(position-index);
      return Math.round(value).toString(16).padStart(2,'0');
    }).join('');
    const [x,y] = point(route[(route.length-s)%route.length]);
    svg.push(`<g transform="translate(${x} ${y})">
<circle r="${size*.75}" fill="${color}" opacity=".16"/>
<rect x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" rx="${size*.38}" fill="${color}" stroke="${th.c1}" stroke-width=".8"/>`);
    if (!s) for (const eye of [-3.7,3.7]) {
      svg.push(`<circle cx="3" cy="${eye}" r="3" fill="white"/><circle cx="4" cy="${eye}" r="1.95" fill="#091833"/>`);
    }
    svg.push(`<animateTransform attributeName="transform" type="translate" values="0 0;0 0" dur="${dur}s" repeatCount="indefinite"/>
<animateMotion rotate="auto" calcMode="linear" keyPoints="0;1;1" keyTimes="${timesFor(0,travel,dur)}" dur="${dur}s" begin="-${(dur-s*step).toFixed(3)}s" repeatCount="indefinite"><mpath href="#track"/></animateMotion></g>`);
  }
  return svg.join('\n') + '\n</svg>\n';
}

for (const name of Object.keys(THEMES)) {
  fs.writeFileSync(path.join(OUT, 'snake-' + name + '.svg'), render(name));
}
console.log(food.size, 'active days,', route.length, 'steps');
