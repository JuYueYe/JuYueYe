// Generates the profile's deep-blue SVG cards (stats, activity, intro, projects).
// Zero dependencies. Needs GITHUB_TOKEN (or GH_TOKEN) to read the GraphQL API.
import fs from 'node:fs';
import path from 'node:path';

const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || 'JuYueYe';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const OUT = path.resolve('assets/cards');
fs.mkdirSync(OUT, { recursive: true });

const FONT = `'Segoe UI', Inter, 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, 'Courier New', monospace`;
const PALETTE = ['#38bdf8', '#818cf8', '#2dd4bf', '#60a5fa', '#a78bfa', '#94a3b8'];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => Number(n).toLocaleString('en-US');
const f1 = (n) => Number(n).toFixed(1);

function text(x, y, content, o = {}) {
  const { size = 14, weight = 400, fill = '#e2e8f0', anchor = 'start', spacing = 0, family = FONT, extra = '' } = o;
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" ${extra}>${content}</text>`;
}

function starField(w, h) {
  // deterministic twinkling stars
  let seed = w * 31 + h;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let out = '';
  const n = Math.round((w * h) / 9000);
  for (let i = 0; i < n; i++) {
    const x = f1(rnd() * w);
    const y = f1(rnd() * h);
    const r = (0.6 + rnd() * 1.1).toFixed(1);
    const dur = (2 + rnd() * 3).toFixed(1);
    const begin = (rnd() * 3).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#e0f2fe" opacity=".2"><animate attributeName="opacity" values=".1;.85;.1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
  }
  return out;
}

function frame(w, h, inner, extraDefs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0b101d"/><stop offset=".6" stop-color="#101a30"/><stop offset="1" stop-color="#14213d"/>
  </linearGradient>
  <radialGradient id="glow" cx="0.92" cy="0.08" r="0.65">
    <stop offset="0" stop-color="#38bdf8" stop-opacity=".2"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glow2" cx="0.05" cy="1" r="0.5">
    <stop offset="0" stop-color="#818cf8" stop-opacity=".14"/><stop offset="1" stop-color="#818cf8" stop-opacity="0"/>
  </radialGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0H0V32" fill="none" stroke="#94a3b8" stroke-opacity=".05"/>
  </pattern>
  <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#38bdf8"/><stop offset="1" stop-color="#818cf8"/>
  </linearGradient>
  <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#7dd3fc" stop-opacity="0"/><stop offset=".5" stop-color="#7dd3fc" stop-opacity=".09"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/>
  </linearGradient>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <clipPath id="clip"><rect width="${w}" height="${h}" rx="18"/></clipPath>
  ${extraDefs}
</defs>
<g clip-path="url(#clip)">
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <rect width="${w}" height="${h}" fill="url(#grid)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <rect width="${w}" height="${h}" fill="url(#glow2)"/>
  ${starField(w, h)}
  ${inner}
  <rect x="-200" y="0" width="120" height="${h}" fill="url(#sweep)" transform="skewX(-20)" opacity=".9">
    <animate attributeName="x" values="-200;${w + 200};${w + 200}" keyTimes="0;.35;1" dur="7s" repeatCount="indefinite"/>
  </rect>
</g>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="17.5" fill="none" stroke="#7dd3fc" stroke-opacity=".16" stroke-width="1.5"/>
</svg>
`;
}

const sectionLabel = (x, y, label) =>
  `<line x1="${x}" y1="${y - 4}" x2="${x + 26}" y2="${y - 4}" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>` +
  text(x + 38, y, esc(label), { size: 12, weight: 600, fill: '#64748b', spacing: 3, family: MONO });

const fadeIn = (delay) => `<animate attributeName="opacity" from="0" to="1" dur=".7s" begin="${delay}s" fill="freeze"/>`;

/* ------------------------------ data ------------------------------ */
async function gql(query, variables) {
  if (!TOKEN) throw new Error('GITHUB_TOKEN / GH_TOKEN is required');
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

const data = await gql(
  `query($login:String!){ user(login:$login){
    followers{ totalCount }
    repositories(first:100, ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC){
      totalCount
      nodes{ stargazerCount languages(first:8, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } }
    }
    contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  } }`,
  { login: LOGIN },
);
const user = data.user;
const days = user.contributionsCollection.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .sort((a, b) => a.date.localeCompare(b.date));
const totalYear = user.contributionsCollection.contributionCalendar.totalContributions;

// streaks
let longest = 0;
let run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}
let current = 0;
{
  let i = days.length - 1;
  // today may still be empty; don't break the streak for it
  if (i >= 0 && days[i].contributionCount === 0) i--;
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
}

const repos = user.repositories.nodes;
const stars = repos.reduce((s, r) => s + r.stargazerCount, 0);
const langMap = new Map();
for (const r of repos) for (const e of r.languages.edges) langMap.set(e.node.name, (langMap.get(e.node.name) || 0) + e.size);
const langTotal = [...langMap.values()].reduce((a, b) => a + b, 0) || 1;
const langs = [...langMap.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)
  .map(([name, size]) => ({ name, pct: (size / langTotal) * 100 }));

const I18N = {
  zh: {
    stats: ['近一年贡献', '当前连续', '最长连续', '公开仓库', '获得 Star', '关注者'],
    unit: '天',
    statsTitle: 'GITHUB 数据',
    langTitle: '常用语言',
    actTitle: '近 30 天活跃度',
    actTotal: (n) => `共 ${fmt(n)} 次贡献`,
    peak: '峰值',
    hello: ['你好，我是 JuYueYe 🌙', 'AI 工具插件 · WebAR / MR · WebGL 交互', '把折腾的灵感，写成顺手好用的工具'],
  },
  en: {
    stats: ['Contributions · 1y', 'Current streak', 'Longest streak', 'Public repos', 'Stars earned', 'Followers'],
    unit: 'days',
    statsTitle: 'GITHUB STATS',
    langTitle: 'TOP LANGUAGES',
    actTitle: 'ACTIVITY · LAST 30 DAYS',
    actTotal: (n) => `${fmt(n)} contributions`,
    peak: 'PEAK',
    hello: ["Hi, I'm JuYueYe 🌙", 'AI tooling · WebAR / MR · WebGL', 'Turning curiosity into handy tools'],
  },
};

/* ------------------------------ stats card ------------------------------ */
function statsCard(t) {
  const W = 880;
  const H = 350;
  const values = [totalYear, current, longest, user.repositories.totalCount, stars, user.followers.totalCount];
  const cols = [56, 336, 616];
  const rows = [112, 198];
  let inner = sectionLabel(40, 46, t.statsTitle);
  values.forEach((v, i) => {
    const x = cols[i % 3];
    const y = rows[Math.floor(i / 3)];
    const isStreak = i === 1 || i === 2;
    inner += `<g opacity="0">${fadeIn(0.1 + i * 0.12)}
      <rect x="${x - 16}" y="${y - 32}" width="3" height="52" rx="1.5" fill="url(#accent)"/>
      ${text(x, y, `${fmt(v)}${isStreak ? `<tspan font-size="15" font-weight="600" fill="#7dd3fc" dx="6">${esc(t.unit)}</tspan>` : ''}`, { size: 38, weight: 800, fill: '#f8fafc', spacing: -0.5 })}
      ${text(x, y + 26, esc(t.stats[i]), { size: 13, fill: '#94a3b8', spacing: 0.5 })}
    </g>`;
  });
  inner += `<line x1="40" y1="246" x2="${W - 40}" y2="246" stroke="#94a3b8" stroke-opacity=".12"/>`;
  inner += sectionLabel(40, 278, t.langTitle);

  const barX = 40;
  const barW = W - 80;
  const barY = 292;
  let cx = barX;
  let segs = '';
  let legend = '';
  let lx = 40;
  const gap = 3;
  langs.forEach((l, i) => {
    const color = PALETTE[i % PALETTE.length];
    const w = Math.max(6, (barW * l.pct) / 100 - gap);
    segs += `<rect x="${f1(cx)}" y="${barY}" width="0" height="10" fill="${color}"><animate attributeName="width" from="0" to="${f1(w)}" dur="1.1s" begin="${0.3 + i * 0.08}s" fill="freeze"/></rect>`;
    cx += w + gap;
    const label = `${l.name} ${l.pct.toFixed(1)}%`;
    legend += `<circle cx="${lx + 5}" cy="325" r="5" fill="${color}"/>` + text(lx + 17, 329.5, esc(label), { size: 13, fill: '#cbd5e1' });
    lx += 17 + label.length * 7.4 + 26;
  });
  if (!langs.length) legend = text(40, 329, 'No language data yet', { size: 13, fill: '#64748b' });
  inner += `<clipPath id="barclip"><rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5"/></clipPath>
    <rect x="${barX}" y="${barY}" width="${barW}" height="10" rx="5" fill="#1e293b"/>
    <g clip-path="url(#barclip)">${segs}</g>${legend}`;
  return frame(W, H, inner);
}

/* ------------------------------ activity card ------------------------------ */
function smoothPath(pts, yTop, yBot) {
  const clamp = (v) => Math.min(yBot, Math.max(yTop, v));
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const k = 0.18;
    const c1x = p1[0] + (p2[0] - p0[0]) * k;
    const c1y = clamp(p1[1] + (p2[1] - p0[1]) * k);
    const c2x = p2[0] - (p3[0] - p1[0]) * k;
    const c2y = clamp(p2[1] - (p3[1] - p1[1]) * k);
    d += ` C${f1(c1x)},${f1(c1y)} ${f1(c2x)},${f1(c2y)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
}

function activityCard(t) {
  const W = 880;
  const H = 270;
  const last = days.slice(-30);
  const total = last.reduce((s, d) => s + d.contributionCount, 0);
  const max = Math.max(5, ...last.map((d) => d.contributionCount));
  const x0 = 64;
  const x1 = W - 44;
  const yTop = 92;
  const yBot = 204;
  const pts = last.map((d, i) => [x0 + (i * (x1 - x0)) / (last.length - 1), yBot - (d.contributionCount / max) * (yBot - yTop)]);
  const line = smoothPath(pts, yTop, yBot);
  const area = `${line} L${f1(x1)},${yBot} L${f1(x0)},${yBot} Z`;

  let inner = sectionLabel(40, 46, t.actTitle);
  inner += text(W - 40, 46, esc(t.actTotal(total)), { size: 12, weight: 600, fill: '#7dd3fc', anchor: 'end', spacing: 1, family: MONO });

  for (let i = 0; i <= 4; i++) {
    const y = yBot - (i * (yBot - yTop)) / 4;
    inner += `<line x1="${x0}" y1="${f1(y)}" x2="${x1}" y2="${f1(y)}" stroke="#94a3b8" stroke-opacity="${i === 0 ? 0.28 : 0.1}" stroke-dasharray="${i === 0 ? '0' : '3 5'}"/>`;
    inner += text(x0 - 12, y + 4, Math.round((i * max) / 4), { size: 11, fill: '#64748b', anchor: 'end', family: MONO });
  }
  last.forEach((d, i) => {
    if (i % 6 === 0 || i === last.length - 1) {
      inner += text(pts[i][0], yBot + 24, d.date.slice(5).replace('-', '/'), { size: 11, fill: '#64748b', anchor: 'middle', family: MONO });
    }
  });

  inner += `<path d="${area}" fill="url(#areaFill)" opacity="0"><animate attributeName="opacity" from="0" to="1" dur="1.2s" begin=".6s" fill="freeze"/></path>`;
  inner += `<path d="${line}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#soft)" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.8s" begin=".2s" fill="freeze"/></path>`;
  last.forEach((d, i) => {
    if (d.contributionCount > 0) inner += `<circle cx="${f1(pts[i][0])}" cy="${f1(pts[i][1])}" r="2.6" fill="#e0f2fe"/>`;
  });

  const peakIdx = last.reduce((b, d, i) => (d.contributionCount > last[b].contributionCount ? i : b), 0);
  if (last[peakIdx].contributionCount > 0) {
    const [px, py] = pts[peakIdx];
    const lx = Math.min(Math.max(px, x0 + 50), x1 - 50);
    inner += `<circle cx="${f1(px)}" cy="${f1(py)}" r="6" fill="none" stroke="#7dd3fc" stroke-width="1.5"><animate attributeName="r" values="5;11;5" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.1;1" dur="2.6s" repeatCount="indefinite"/></circle>
      <circle cx="${f1(px)}" cy="${f1(py)}" r="4" fill="#7dd3fc" filter="url(#soft)"/>
      ${text(f1(lx), f1(Math.max(py - 14, 70)), `${esc(t.peak)} ${last[peakIdx].contributionCount}`, { size: 12, weight: 700, fill: '#e0f2fe', anchor: 'middle', spacing: 1, family: MONO })}`;
  }
  const defs = `<linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38bdf8" stop-opacity=".35"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></linearGradient>`;
  return frame(W, H, inner, defs);
}

/* ------------------------------ intro card ------------------------------ */
function introCard(t) {
  const W = 880;
  const H = 112;
  const n = t.hello.length;
  const dur = n * 3.4;
  let lines = '';
  t.hello.forEach((line, i) => {
    const s = i / n;
    const e = (i + 1) / n;
    const f = 0.03;
    const kt = [0, s, s + f, e - f, e, 1].map((v) => Math.min(1, Math.max(0, v)).toFixed(4)).join(';');
    lines += `<g opacity="0">
      <animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="${kt}" values="0;0;1;1;0;0"/>
      <animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" keyTimes="${kt}" values="0 10;0 10;0 0;0 0;0 -10;0 -10"/>
      ${text(40, 82, esc(line), { size: 28, weight: 700, fill: '#f8fafc', spacing: 0.3 })}
    </g>`;
  });
  const inner = `
    <circle cx="44" cy="34" r="4" fill="#2dd4bf"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle>
    ${text(58, 38, '~/juyueye  $ whoami', { size: 13, fill: '#64748b', spacing: 1, family: MONO })}
    ${lines}
    <g transform="translate(790 56)" fill="none">
      <circle r="34" stroke="#7dd3fc" stroke-opacity=".22"/>
      <circle r="52" stroke="#818cf8" stroke-opacity=".14" stroke-dasharray="4 7"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="30s" repeatCount="indefinite"/></circle>
      <circle r="8" fill="#38bdf8" fill-opacity=".9" filter="url(#soft)"><animate attributeName="r" values="7;10;7" dur="4s" repeatCount="indefinite"/></circle>
      <g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="9s" repeatCount="indefinite"/><circle cx="34" cy="0" r="3" fill="#e0f2fe"/></g>
    </g>`;
  return frame(W, H, inner);
}

/* ------------------------------ project cards ------------------------------ */
const PROJECTS = [
  {
    slug: 'picker',
    repo: 'dsh-personal-model-picker',
    glyph: '<rect x="10" y="9" width="8" height="22" rx="2"/><rect x="22" y="9" width="8" height="14" rx="2"/>',
    tags: ['JavaScript', 'DSH Plugin', 'UI'],
    zh: { title: 'DeepSeek Harness 紧凑双栏模型选择器', desc: ['左栏供应商、右栏模型，鼠标悬停即切换；', '输入框旁触发器同时显示当前模型与推理等级。'] },
    en: { title: 'Compact dual-column model picker', desc: ['Providers on the left, models on the right;', 'the trigger shows the active model and effort.'] },
  },
  {
    slug: 'effort',
    repo: 'dsh-reasoning-effort',
    glyph: '<path d="M22 8 L12 23 H19 L17 33 L28 17 H21 Z"/>',
    tags: ['JavaScript', 'DSH Plugin', 'AI Tools'],
    zh: { title: 'DeepSeek Harness 推理等级调节插件', desc: ['轻量直接的推理能力调节入口，', '按需切换不同思考强度，提升日常效率。'] },
    en: { title: 'Reasoning effort control plugin', desc: ['A lightweight way to tune reasoning effort', 'on the fly to match what your task needs.'] },
  },
];

function projectCard(p, lang) {
  const W = 430;
  const H = 226;
  const c = p[lang];
  let tags = '';
  let tx = 28;
  p.tags.forEach((tag) => {
    const w = tag.length * 7.2 + 20;
    tags += `<rect x="${tx}" y="180" width="${f1(w)}" height="24" rx="12" fill="#38bdf8" fill-opacity=".1" stroke="#7dd3fc" stroke-opacity=".28"/>` +
      text(f1(tx + w / 2), 196, esc(tag), { size: 11.5, weight: 600, fill: '#bae6fd', anchor: 'middle', family: MONO });
    tx += w + 8;
  });
  const inner = `
    <rect width="${W}" height="3" fill="url(#accent)"/>
    <g transform="translate(28 26)">
      <rect width="40" height="40" rx="11" fill="url(#accent)"/>
      <g fill="#0b101d" opacity=".9">${p.glyph}</g>
    </g>
    ${text(82, 44, esc(p.repo), { size: 15, weight: 700, fill: '#7dd3fc', family: MONO })}
    ${text(82, 63, `github.com/${LOGIN}`, { size: 12, fill: '#64748b', family: MONO })}
    ${text(28, 112, esc(c.title), { size: 17, weight: 700, fill: '#f8fafc' })}
    ${text(28, 142, esc(c.desc[0]), { size: 13, fill: '#94a3b8' })}
    ${text(28, 163, esc(c.desc[1]), { size: 13, fill: '#94a3b8' })}
    ${tags}
    ${text(W - 28, 198, '↗', { size: 20, weight: 700, fill: '#7dd3fc', anchor: 'end' })}`;
  return frame(W, H, inner);
}

/* ------------------------------ write ------------------------------ */
const write = (name, svg) => {
  fs.writeFileSync(path.join(OUT, name), svg, 'utf8');
  console.log('wrote', name);
};
for (const [lang, t] of Object.entries(I18N)) {
  const s = lang === 'zh' ? '' : '.en';
  write(`stats${s}.svg`, statsCard(t));
  write(`activity${s}.svg`, activityCard(t));
  write(`intro${s}.svg`, introCard(t));
  for (const p of PROJECTS) write(`project-${p.slug}${s}.svg`, projectCard(p, lang));
}
console.log(`contributions(1y)=${totalYear} current=${current} longest=${longest} repos=${user.repositories.totalCount} stars=${stars} followers=${user.followers.totalCount}`);
console.log('langs:', langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', '));

