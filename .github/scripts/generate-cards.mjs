// Generates the profile's SVG artwork: hero, tech strip, section headings, project cards,
// stats, activity, footer. Cards come in dark/light variants (GitHub's #gh-*-mode-only).
// Zero dependencies. Needs GITHUB_TOKEN (or GH_TOKEN) to read the GraphQL API.
import fs from 'node:fs';
import path from 'node:path';

const LOGIN = process.env.GITHUB_REPOSITORY_OWNER || 'JuYueYe';
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const OUT = path.resolve('assets/cards');
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(OUT, f));

const FONT = `'Segoe UI', Inter, 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, 'Courier New', monospace`;
const SERIF = `Georgia, 'Songti SC', 'Noto Serif SC', 'Times New Roman', serif`;

const THEMES = {
  dark: {
    c0: '#15203a', c1: '#0d1426', border: '#7dd3fc', borderOp: 0.17,
    title: '#f1f5f9', text: '#cbd5e1', muted: '#8494ad', faint: '#94a3b8', gridOp: 0.14,
    a1: '#38bdf8', a2: '#818cf8', glow: '#38bdf8', glowOp: 0.16, pill: '#38bdf8', pillOp: 0.1,
    langs: ['#38bdf8', '#818cf8', '#2dd4bf', '#60a5fa', '#a78bfa'], track: '#243049', stars: true,
  },
  light: {
    c0: '#ffffff', c1: '#eef4ff', border: '#2563eb', borderOp: 0.16,
    title: '#0f172a', text: '#334155', muted: '#64748b', faint: '#64748b', gridOp: 0.18,
    a1: '#2563eb', a2: '#7c3aed', glow: '#60a5fa', glowOp: 0.2, pill: '#2563eb', pillOp: 0.08,
    langs: ['#2563eb', '#7c3aed', '#0d9488', '#0ea5e9', '#9333ea'], track: '#dbe4f3', stars: false,
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => Number(n).toLocaleString('en-US');
const f1 = (n) => Number(n).toFixed(1);
const tw = (s, size) => [...s].reduce((a, c) => a + (/[\u2E80-\u9FFF\uFF00-\uFFEF]/.test(c) ? size : size * 0.58), 0);

function text(x, y, content, o = {}) {
  const { size = 14, weight = 400, fill = '#e2e8f0', anchor = 'start', spacing = 0, family = FONT, extra = '' } = o;
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" ${extra}>${content}</text>`;
}

function starField(w, h, n, seed0 = 7) {
  let seed = w * 31 + h + seed0;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let out = '';
  for (let i = 0; i < n; i++) {
    out += `<circle cx="${f1(rnd() * w)}" cy="${f1(rnd() * h)}" r="${(0.6 + rnd() * 1.1).toFixed(1)}" fill="#e0f2fe" opacity=".15"><animate attributeName="opacity" values=".08;.85;.08" dur="${(2 + rnd() * 3).toFixed(1)}s" begin="${(rnd() * 3).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
  }
  return out;
}

const SHARED_DEFS = (th) => `
  <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.a1}"/><stop offset="1" stop-color="${th.a2}"/></linearGradient>
  <linearGradient id="accentV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.a1}"/><stop offset="1" stop-color="${th.a2}"/></linearGradient>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

function card(w, h, inner, th, extraDefs = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<defs>
  ${SHARED_DEFS(th)}
  <linearGradient id="cardbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${th.c0}"/><stop offset="1" stop-color="${th.c1}"/></linearGradient>
  <radialGradient id="glow" cx="0.95" cy="0" r="0.7"><stop offset="0" stop-color="${th.glow}" stop-opacity="${th.glowOp}"/><stop offset="1" stop-color="${th.glow}" stop-opacity="0"/></radialGradient>
  <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.a1}" stop-opacity="0"/><stop offset=".5" stop-color="${th.a1}" stop-opacity="${th.stars ? 0.1 : 0.07}"/><stop offset="1" stop-color="${th.a1}" stop-opacity="0"/></linearGradient>
  <clipPath id="clip"><rect width="${w}" height="${h}" rx="16"/></clipPath>
  ${extraDefs}
</defs>
<g clip-path="url(#clip)">
  <rect width="${w}" height="${h}" fill="url(#cardbg)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  ${th.stars ? starField(w, h, Math.round((w * h) / 16000)) : ''}
  ${inner}
  <rect x="-160" y="0" width="110" height="${h}" fill="url(#sweep)" transform="skewX(-20)">
    <animate attributeName="x" values="-160;${w + 160};${w + 160}" keyTimes="0;.32;1" dur="8s" repeatCount="indefinite"/>
  </rect>
</g>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="15.5" fill="none" stroke="${th.border}" stroke-opacity="${th.borderOp}" stroke-width="1.5"/>
</svg>
`;
}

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
    allRepos: repositories(ownerAffiliations:OWNER, privacy:PUBLIC){ totalCount }
    repositories(first:100, ownerAffiliations:OWNER, isFork:false, privacy:PUBLIC){
      nodes{ stargazerCount languages(first:8, orderBy:{field:SIZE, direction:DESC}){ edges{ size node{ name } } } }
    }
    contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  } }`,
  { login: LOGIN },
);
const user = data.user;
const cal = user.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap((w) => w.contributionDays).sort((a, b) => a.date.localeCompare(b.date));
const totalYear = cal.totalContributions;

let longest = 0;
let run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}
let current = 0;
{
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i--; // today may still be empty
  for (; i >= 0 && days[i].contributionCount > 0; i--) current++;
}
const repos = user.repositories.nodes;
const starCount = repos.reduce((s, r) => s + r.stargazerCount, 0);
const langMap = new Map();
for (const r of repos) for (const e of r.languages.edges) langMap.set(e.node.name, (langMap.get(e.node.name) || 0) + e.size);
const langTotal = [...langMap.values()].reduce((a, b) => a + b, 0) || 1;
const langs = [...langMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, size]) => ({ name, pct: (size / langTotal) * 100 }));

const I18N = {
  zh: {
    stats: ['近一年贡献', '当前连续', '最长连续', '公开仓库', '获得 Star', '关注者'],
    unit: '天',
    headings: { projects: ['重点项目', 'FEATURED'], stats: ['数据统计', 'NUMBERS'], activity: ['活跃曲线', 'LAST 28 DAYS'], snake: ['贡献贪吃蛇', 'A YEAR OF CODE'] },
    actTotal: (n) => `近 28 天共 ${fmt(n)} 次贡献`,
    peak: '峰值',
    hello: ['把折腾的灵感，写成顺手好用的工具', 'AI 工具插件 · WebAR / MR · WebGL 交互', 'Code, build, explore.'],
    quote: 'Small ideas, slowly blooming.',
  },
  en: {
    stats: ['Contributions · 1y', 'Current streak', 'Longest streak', 'Public repos', 'Stars earned', 'Followers'],
    unit: 'days',
    headings: { projects: ['Projects', 'FEATURED'], stats: ['Stats', 'NUMBERS'], activity: ['Activity', 'LAST 28 DAYS'], snake: ['Contribution Snake', 'A YEAR OF CODE'] },
    actTotal: (n) => `${fmt(n)} contributions in 28 days`,
    peak: 'PEAK',
    hello: ['Turning curiosity into handy tools', 'AI tooling · WebAR / MR · WebGL', 'Code, build, explore.'],
    quote: 'Small ideas, slowly blooming.',
  },
};

/* ------------------------------ hero (always dark art) ------------------------------ */
function hero(t) {
  const W = 880;
  const H = 300;
  const n = t.hello.length;
  const dur = n * 3.6;
  let lines = '';
  t.hello.forEach((line, i) => {
    const s = i / n;
    const e = (i + 1) / n;
    const f = 0.035;
    const kt = [0, s, s + f, e - f, e, 1].map((v) => Math.min(1, Math.max(0, v)).toFixed(4)).join(';');
    lines += `<g opacity="0">
      <animate attributeName="opacity" dur="${dur}s" repeatCount="indefinite" keyTimes="${kt}" values="0;0;1;1;0;0"/>
      <animateTransform attributeName="transform" type="translate" dur="${dur}s" repeatCount="indefinite" keyTimes="${kt}" values="0 10;0 10;0 0;0 0;0 -10;0 -10"/>
      ${text(80, 206, esc(line), { size: 24, weight: 500, fill: '#cbd5e1', spacing: 0.4 })}
    </g>`;
  });
  const crescent = 'M 22 -70 A 72 72 0 1 0 64 38 A 57 57 0 1 1 22 -70 Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="JuYueYe">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#060a14"/><stop offset=".55" stop-color="#0b1630"/><stop offset="1" stop-color="#17123b"/></linearGradient>
  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="44"/></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <linearGradient id="nameGrad" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="470" y2="0" spreadMethod="reflect">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bae6fd"/><stop offset="1" stop-color="#a5b4fc"/>
    <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="840 0" dur="11s" repeatCount="indefinite"/>
  </linearGradient>
  <linearGradient id="moonGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0f9ff"/><stop offset=".5" stop-color="#7dd3fc"/><stop offset="1" stop-color="#818cf8"/></linearGradient>
  <linearGradient id="meteor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0f2fe" stop-opacity=".95"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></linearGradient>
  <radialGradient id="moonGlow"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".35"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>
  <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#94a3b8" fill-opacity=".10"/></pattern>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="22"/></clipPath>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g filter="url(#blur)">
    <ellipse cx="180" cy="280" rx="260" ry="100" fill="#2563eb" opacity=".38"><animate attributeName="cx" values="140;280;140" dur="15s" repeatCount="indefinite"/></ellipse>
    <ellipse cx="720" cy="40" rx="250" ry="110" fill="#7c3aed" opacity=".32"><animate attributeName="cy" values="20;90;20" dur="17s" repeatCount="indefinite"/></ellipse>
    <ellipse cx="520" cy="290" rx="230" ry="80" fill="#0ea5e9" opacity=".26"><animate attributeName="cx" values="640;420;640" dur="19s" repeatCount="indefinite"/></ellipse>
  </g>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  ${starField(W, H, 70, 3)}

  <g>
    <line x1="0" y1="0" x2="-110" y2="-34" stroke="url(#meteor)" stroke-width="2.2" stroke-linecap="round"/>
    <circle r="2.4" fill="#e0f2fe" filter="url(#soft)"/>
    <animateTransform attributeName="transform" type="translate" values="560,20; 880,130; 880,130" keyTimes="0;.16;1" dur="8s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;.03;.16;1" dur="8s" repeatCount="indefinite"/>
  </g>

  <g transform="translate(722 150)">
    <circle r="150" fill="url(#moonGlow)"><animate attributeName="r" values="138;164;138" dur="6s" repeatCount="indefinite"/></circle>
    <circle r="98" fill="none" stroke="#e0f2fe" stroke-opacity=".12"/>
    <circle r="132" fill="none" stroke="#a5b4fc" stroke-opacity=".2" stroke-dasharray="3 9"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="60s" repeatCount="indefinite"/></circle>
    <ellipse rx="150" ry="44" fill="none" stroke="#7dd3fc" stroke-opacity=".3" stroke-width="1.2" transform="rotate(-20)"><animateTransform attributeName="transform" type="rotate" values="-20;-12;-20" dur="10s" repeatCount="indefinite"/></ellipse>
    <g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/><circle cx="98" cy="0" r="4" fill="#7dd3fc" filter="url(#soft)"/></g>
    <g><animateTransform attributeName="transform" type="rotate" from="120" to="-240" dur="22s" repeatCount="indefinite"/><circle cx="132" cy="0" r="2.6" fill="#c7d2fe"/></g>
    <path d="${crescent}" fill="url(#moonGrad)" filter="url(#soft)"/>
    <path d="M 52 -44 L 55 -36 L 63 -33 L 55 -30 L 52 -22 L 49 -30 L 41 -33 L 49 -36 Z" fill="#fff"><animate attributeName="opacity" values=".4;1;.4" dur="2.6s" repeatCount="indefinite"/></path>
  </g>

  <rect x="56" y="64" width="28" height="2" rx="1" fill="#7dd3fc"/>
  ${text(96, 69, 'HELLO, WORLD', { size: 12, weight: 600, fill: '#7dd3fc', spacing: 4.5, family: MONO })}
  <rect x="250" y="58" width="8" height="14" rx="1.5" fill="#7dd3fc"><animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/></rect>
  ${text(52, 158, `JuYueYe<tspan fill="#38bdf8">.<animate attributeName="opacity" values="1;.3;1" dur="2.4s" repeatCount="indefinite"/></tspan>`, { size: 86, weight: 800, fill: 'url(#nameGrad)', spacing: -2.5 })}
  <rect x="56" y="188" width="3" height="24" rx="1.5" fill="#38bdf8"/>
  ${lines}
  ${text(56, 262, 'AI TOOLS   ·   WEBAR   ·   WEBGL   ·   LITTLE IDEAS', { size: 11.5, weight: 600, fill: '#64748b', spacing: 3, family: MONO })}
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="21.25" fill="none" stroke="#bae6fd" stroke-opacity=".16" stroke-width="1.5"/>
</svg>
`;
}

/* ------------------------------ tech strip ------------------------------ */
const STACK = [
  ['JavaScript', '#f7df1e'], ['HTML5', '#e34f26'], ['Three.js', '#8b9ab3'],
  ['Node.js', '#5fa04e'], ['Python', '#3b82c4'], ['Unity', '#9ca3af'],
];
function stack(th) {
  const W = 880;
  const H = 56;
  const widths = STACK.map(([n]) => n.length * 8 + 46);
  const total = widths.reduce((a, b) => a + b, 0) + (STACK.length - 1) * 12;
  let x = (W - total) / 2;
  let inner = '';
  STACK.forEach(([name, color], i) => {
    const w = widths[i];
    inner += `<g opacity="0">${fadeIn(0.1 + i * 0.1)}
      <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur="${(3.2 + i * 0.35).toFixed(2)}s" begin="${(i * 0.3).toFixed(1)}s" repeatCount="indefinite"/>
        <rect x="${f1(x)}" y="10" width="${w}" height="36" rx="18" fill="${th.pill}" fill-opacity="${th.pillOp}" stroke="${th.border}" stroke-opacity="${th.borderOp + 0.08}"/>
        <circle cx="${f1(x + 20)}" cy="28" r="5" fill="${color}"/>
        <circle cx="${f1(x + 20)}" cy="28" r="9" fill="${color}" fill-opacity=".18"/>
        ${text(f1(x + 34), 33, esc(name), { size: 13.5, weight: 600, fill: th.title })}
      </g></g>`;
    x += w + 12;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><defs>${SHARED_DEFS(th)}</defs>${inner}</svg>\n`;
}

/* ------------------------------ section heading ------------------------------ */
function heading(title, sub, th) {
  const W = 880;
  const H = 48;
  const tX = 20;
  const titleW = tw(title, 22);
  const subW = sub.length * (11 * 0.62 + 3);
  const lineX0 = tX + titleW + 20;
  const lineX1 = W - subW - 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">
<defs>${SHARED_DEFS(th)}
  <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.a1}" stop-opacity=".55"/><stop offset="1" stop-color="${th.a2}" stop-opacity=".04"/></linearGradient>
</defs>
<rect x="0" y="9" width="5" height="30" rx="2.5" fill="url(#accentV)"/>
${text(tX, 32, esc(title), { size: 22, weight: 700, fill: th.title, spacing: 0.3 })}
<rect x="${f1(lineX0)}" y="23" width="${f1(Math.max(20, lineX1 - lineX0))}" height="1.6" rx=".8" fill="url(#fade)"/>
<circle cx="${f1(lineX0)}" cy="24" r="3" fill="${th.a1}"><animate attributeName="opacity" values="1;.25;1" dur="2.4s" repeatCount="indefinite"/></circle>
${text(W, 29, esc(sub), { size: 11, weight: 600, fill: th.muted, anchor: 'end', spacing: 3, family: MONO })}
</svg>
`;
}

/* ------------------------------ projects ------------------------------ */
const PROJECTS = [
  {
    slug: 'picker', repo: 'dsh-personal-model-picker',
    glyph: '<rect x="10" y="9" width="8" height="22" rx="2"/><rect x="22" y="9" width="8" height="14" rx="2"/>',
    tags: ['JavaScript', 'DSH Plugin', 'UI'],
    zh: { title: 'DeepSeek Harness 紧凑双栏模型选择器', desc: ['左栏供应商、右栏模型，鼠标悬停即切换；', '输入框旁触发器同时显示当前模型与推理等级。'] },
    en: { title: 'Compact dual-column model picker', desc: ['Providers on the left, models on the right;', 'the trigger shows the active model and effort.'] },
  },
  {
    slug: 'effort', repo: 'dsh-reasoning-effort',
    glyph: '<path d="M22 8 L12 23 H19 L17 33 L28 17 H21 Z"/>',
    tags: ['JavaScript', 'DSH Plugin', 'AI Tools'],
    zh: { title: 'DeepSeek Harness 推理等级调节插件', desc: ['轻量直接的推理能力调节入口，', '按需切换不同思考强度，提升日常效率。'] },
    en: { title: 'Reasoning effort control plugin', desc: ['A lightweight way to tune reasoning effort', 'on the fly to match what your task needs.'] },
  },
];
function projectCard(p, lang, th) {
  const W = 430;
  const H = 222;
  const c = p[lang];
  let tags = '';
  let tx = 28;
  p.tags.forEach((tag) => {
    const w = tag.length * 7.2 + 22;
    tags += `<rect x="${tx}" y="176" width="${f1(w)}" height="24" rx="12" fill="${th.pill}" fill-opacity="${th.pillOp}" stroke="${th.border}" stroke-opacity="${th.borderOp + 0.1}"/>` +
      text(f1(tx + w / 2), 192, esc(tag), { size: 11.5, weight: 600, fill: th.a1, anchor: 'middle', family: MONO });
    tx += w + 8;
  });
  const inner = `
    <rect width="${W}" height="3" fill="url(#accent)"/>
    <g transform="translate(28 26)"><rect width="40" height="40" rx="11" fill="url(#accent)"/><g fill="#ffffff">${p.glyph}</g></g>
    ${text(82, 44, esc(p.repo), { size: 15, weight: 700, fill: th.a1, family: MONO })}
    ${text(82, 63, `github.com/${LOGIN}/${p.repo.slice(0, 0)}`.replace(/\/$/, ''), { size: 12, fill: th.muted, family: MONO })}
    ${text(28, 110, esc(c.title), { size: 17, weight: 700, fill: th.title })}
    ${text(28, 139, esc(c.desc[0]), { size: 13, fill: th.muted })}
    ${text(28, 160, esc(c.desc[1]), { size: 13, fill: th.muted })}
    ${tags}
    ${text(W - 28, 195, '↗', { size: 20, weight: 700, fill: th.a1, anchor: 'end' })}`;
  return card(W, H, inner, th);
}

/* ------------------------------ stats ------------------------------ */
function statsCard(t, th) {
  const W = 880;
  const H = 216;
  const values = [totalYear, current, longest, user.allRepos.totalCount, starCount, user.followers.totalCount];
  const colW = (W - 64) / 6;
  let inner = '';
  values.forEach((v, i) => {
    const cx = 32 + colW * i + colW / 2;
    const isStreak = i === 1 || i === 2;
    if (i > 0) inner += `<line x1="${f1(32 + colW * i)}" y1="34" x2="${f1(32 + colW * i)}" y2="92" stroke="${th.faint}" stroke-opacity="${th.gridOp}"/>`;
    inner += `<g opacity="0">${fadeIn(0.1 + i * 0.1)}
      ${text(f1(cx), 70, `${fmt(v)}${isStreak ? `<tspan font-size="13" font-weight="600" fill="${th.a1}" dx="4">${esc(t.unit)}</tspan>` : ''}`, { size: 32, weight: 800, fill: v === 0 ? th.muted : th.title, anchor: 'middle', spacing: -0.5, extra: v === 0 ? 'opacity=".7"' : '' })}
      ${text(f1(cx), 94, esc(t.stats[i]), { size: 12, fill: th.muted, anchor: 'middle', spacing: 0.3 })}
    </g>`;
  });
  inner += `<line x1="32" y1="124" x2="${W - 32}" y2="124" stroke="${th.faint}" stroke-opacity="${th.gridOp}"/>`;
  const barX = 32;
  const barW = W - 64;
  const barY = 146;
  let cx = barX;
  let segs = '';
  let legend = '';
  let lx = 32;
  langs.forEach((l, i) => {
    const color = th.langs[i % th.langs.length];
    const w = Math.max(6, (barW * l.pct) / 100 - 3);
    segs += `<rect x="${f1(cx)}" y="${barY}" width="0" height="8" fill="${color}"><animate attributeName="width" from="0" to="${f1(w)}" dur="1.1s" begin="${0.3 + i * 0.08}s" fill="freeze"/></rect>`;
    cx += w + 3;
    const label = `${l.name}  ${l.pct.toFixed(1)}%`;
    legend += `<circle cx="${lx + 5}" cy="182" r="4.5" fill="${color}"/>` + text(lx + 16, 186.5, esc(label), { size: 12.5, fill: th.text });
    lx += 16 + label.length * 7.1 + 26;
  });
  inner += `<clipPath id="barclip"><rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4"/></clipPath>
    <rect x="${barX}" y="${barY}" width="${barW}" height="8" rx="4" fill="${th.track}"/>
    <g clip-path="url(#barclip)">${segs}</g>${legend}`;
  return card(W, H, inner, th);
}

/* ------------------------------ activity ------------------------------ */
function smoothPath(pts, yTop, yBot) {
  const clamp = (v) => Math.min(yBot, Math.max(yTop, v));
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const k = 0.18;
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) * k)},${f1(clamp(p1[1] + (p2[1] - p0[1]) * k))} ${f1(p2[0] - (p3[0] - p1[0]) * k)},${f1(clamp(p2[1] - (p3[1] - p1[1]) * k))} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
}
function activityCard(t, th) {
  const W = 880;
  const H = 236;
  const last = days.slice(-28);
  const total = last.reduce((s, d) => s + d.contributionCount, 0);
  const max = Math.max(4, ...last.map((d) => d.contributionCount));
  const x0 = 60;
  const x1 = W - 40;
  const yTop = 66;
  const yBot = 184;
  const pts = last.map((d, i) => [x0 + (i * (x1 - x0)) / (last.length - 1), yBot - (d.contributionCount / max) * (yBot - yTop)]);
  const line = smoothPath(pts, yTop, yBot);
  const area = `${line} L${f1(x1)},${yBot} L${f1(x0)},${yBot} Z`;

  let inner = text(W - 32, 38, esc(t.actTotal(total)), { size: 12, weight: 600, fill: th.a1, anchor: 'end', spacing: 0.5, family: MONO });
  for (let i = 0; i <= 4; i++) {
    const y = yBot - (i * (yBot - yTop)) / 4;
    inner += `<line x1="${x0}" y1="${f1(y)}" x2="${x1}" y2="${f1(y)}" stroke="${th.faint}" stroke-opacity="${i === 0 ? th.gridOp * 1.8 : th.gridOp * 0.8}" stroke-dasharray="${i === 0 ? '0' : '3 5'}"/>`;
    inner += text(x0 - 12, y + 4, Math.round((i * max) / 4), { size: 11, fill: th.muted, anchor: 'end', family: MONO });
  }
  last.forEach((d, i) => {
    if (i % 7 === 0 || i === last.length - 1) inner += text(pts[i][0], yBot + 24, d.date.slice(5).replace('-', '/'), { size: 11, fill: th.muted, anchor: 'middle', family: MONO });
  });
  inner += `<path d="${area}" fill="url(#areaFill)" opacity="0"><animate attributeName="opacity" from="0" to="1" dur="1.2s" begin=".6s" fill="freeze"/></path>`;
  inner += `<path d="${line}" fill="none" stroke="url(#accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#soft)" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="1.8s" begin=".2s" fill="freeze"/></path>`;
  last.forEach((d, i) => {
    if (d.contributionCount > 0) inner += `<circle cx="${f1(pts[i][0])}" cy="${f1(pts[i][1])}" r="2.8" fill="${th.stars ? '#e0f2fe' : '#ffffff'}" stroke="${th.a1}" stroke-width="1.4"/>`;
  });
  const peakIdx = last.reduce((b, d, i) => (d.contributionCount > last[b].contributionCount ? i : b), 0);
  if (last[peakIdx].contributionCount > 0) {
    const [px, py] = pts[peakIdx];
    const lx = Math.min(Math.max(px, x0 + 50), x1 - 50);
    inner += `<circle cx="${f1(px)}" cy="${f1(py)}" r="6" fill="none" stroke="${th.a1}" stroke-width="1.5"><animate attributeName="r" values="5;12;5" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.1;1" dur="2.6s" repeatCount="indefinite"/></circle>
      <circle cx="${f1(px)}" cy="${f1(py)}" r="4.2" fill="${th.a1}" filter="url(#soft)"/>
      ${text(f1(lx), f1(Math.max(py - 14, 52)), `${esc(t.peak)} ${last[peakIdx].contributionCount}`, { size: 12, weight: 700, fill: th.title, anchor: 'middle', spacing: 1, family: MONO })}`;
  }
  const defs = `<linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.a1}" stop-opacity=".32"/><stop offset="1" stop-color="${th.a1}" stop-opacity="0"/></linearGradient>`;
  return card(W, H, inner, th, defs);
}

/* ------------------------------ footer ------------------------------ */
function footer(t, th) {
  const W = 880;
  const H = 132;
  let petals = '';
  for (let k = 0; k < 5; k++) petals += `<ellipse cx="0" cy="-11" rx="5.5" ry="10.5" transform="rotate(${k * 72})" fill="url(#accent)" fill-opacity=".9"/>`;
  const sp = (x, y, d) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${th.a1}"><animate attributeName="opacity" values=".1;.9;.1" dur="${d}s" repeatCount="indefinite"/></circle>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(t.quote)}">
<defs>${SHARED_DEFS(th)}
  <linearGradient id="lineL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.a1}" stop-opacity="0"/><stop offset="1" stop-color="${th.a1}" stop-opacity=".5"/></linearGradient>
  <linearGradient id="lineR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${th.a2}" stop-opacity=".5"/><stop offset="1" stop-color="${th.a2}" stop-opacity="0"/></linearGradient>
</defs>
<rect x="80" y="39" width="320" height="1.6" fill="url(#lineL)"/>
<rect x="480" y="39" width="320" height="1.6" fill="url(#lineR)"/>
<g transform="translate(440 40)"><g><animateTransform attributeName="transform" type="scale" values="1;1.14;1" dur="4s" repeatCount="indefinite"/>
  <g><animateTransform attributeName="transform" type="rotate" values="0;18;0" dur="8s" repeatCount="indefinite"/>${petals}<circle r="3.6" fill="#fde68a"/></g></g></g>
${sp(330, 24, 2.6)}${sp(560, 22, 3.1)}${sp(250, 52, 3.6)}${sp(640, 54, 2.3)}${sp(410, 16, 3.3)}${sp(470, 64, 2.9)}
${text(440, 96, esc(t.quote), { size: 22, weight: 400, fill: th.title, anchor: 'middle', family: SERIF, spacing: 0.6, extra: 'font-style="italic"' })}
${text(440, 119, `JuYueYe  ·  ${new Date().getUTCFullYear()}`, { size: 11, weight: 600, fill: th.muted, anchor: 'middle', spacing: 4, family: MONO })}
</svg>
`;
}

/* ------------------------------ write ------------------------------ */
const write = (name, svg) => {
  fs.writeFileSync(path.join(OUT, name), svg, 'utf8');
  console.log('wrote', name);
};
for (const [lang, t] of Object.entries(I18N)) {
  const l = lang === 'zh' ? '' : '.en';
  write(`hero${l}.svg`, hero(t));
  for (const [tn, th] of Object.entries(THEMES)) {
    for (const [key, [title, sub]] of Object.entries(t.headings)) write(`h-${key}-${tn}${l}.svg`, heading(title, sub, th));
    write(`stats-${tn}${l}.svg`, statsCard(t, th));
    write(`activity-${tn}${l}.svg`, activityCard(t, th));
    write(`footer-${tn}${l}.svg`, footer(t, th));
    for (const p of PROJECTS) write(`project-${p.slug}-${tn}${l}.svg`, projectCard(p, lang, th));
  }
}
for (const [tn, th] of Object.entries(THEMES)) write(`stack-${tn}.svg`, stack(th));
console.log(`contributions(1y)=${totalYear} current=${current} longest=${longest} repos=${user.allRepos.totalCount} stars=${starCount} followers=${user.followers.totalCount}`);
console.log('langs:', langs.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', '));

