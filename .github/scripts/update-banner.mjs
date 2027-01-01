import fs from 'node:fs';
import path from 'node:path';

// Use Beijing time (UTC+8)
const now = new Date();
const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
const bj = new Date(utcMs + 8 * 3600_000);
const hour = bj.getHours();

function getTheme(h) {
  if (h >= 5 && h < 11) {
    return {
      key: 'DAWN',
      eyebrow: 'GOOD MORNING · A LITTLE CORNER OF GITHUB',
      tagline: 'Fresh coffee, new ideas.',
      bg0: '#101828',
      bg1: '#1e293b',
      bg2: '#312e59',
      glowA: '#fbbf24',
      glowAOp: '0.22',
      glowB: '#f472b6',
      glowBOp: '0.16',
      accent: '#fcd34d',
      textMain: '#f8fafc',
      textSub: '#e2e8f0',
      textMuted: '#94a3b8',
      gridOp: '0.07',
      artwork: `
        <g transform="translate(935, 165)">
          <circle r="118" stroke="#fde68a" stroke-opacity="0.18" stroke-width="1"/>
          <circle r="168" stroke="#f9a8d4" stroke-opacity="0.16" stroke-width="1.2" stroke-dasharray="6 8">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="36s" repeatCount="indefinite"/>
          </circle>
          <!-- Breathing Glow -->
          <circle r="68" fill="#fbbf24" fill-opacity="0.14">
            <animate attributeName="r" values="66;82;66" dur="5s" repeatCount="indefinite"/>
            <animate attributeName="fill-opacity" values="0.12;0.24;0.12" dur="5s" repeatCount="indefinite"/>
          </circle>
          <!-- Rising Sun -->
          <circle r="48" fill="url(#celestialGrad)" filter="url(#softGlow)"/>
          <!-- Soft Horizon Line -->
          <line x1="-110" y1="36" x2="110" y2="36" stroke="#fde68a" stroke-opacity="0.5" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="-76" y1="48" x2="76" y2="48" stroke="#f9a8d4" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round"/>
          <!-- Orbiting Spark -->
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/>
            <circle cx="118" cy="0" r="3.5" fill="#fef3c7" filter="url(#softGlow)"/>
          </g>
          <circle cx="72" cy="-48" r="3" fill="#fef3c7">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.8s" repeatCount="indefinite"/>
          </circle>
          <circle cx="-68" cy="-34" r="2.2" fill="#fbcfe8">
            <animate attributeName="opacity" values="0.2;0.9;0.2" dur="3.4s" begin="0.8s" repeatCount="indefinite"/>
          </circle>
        </g>`,
      gradStops: `
        <stop offset="0%" stop-color="#fef3c7"/>
        <stop offset="50%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#f472b6"/>`,
    };
  }

  if (h >= 11 && h < 17) {
    return {
      key: 'DAY',
      eyebrow: 'GOOD AFTERNOON · A LITTLE CORNER OF GITHUB',
      tagline: 'Code, build, explore.',
      bg0: '#0b192c',
      bg1: '#0f2744',
      bg2: '#133a5e',
      glowA: '#38bdf8',
      glowAOp: '0.28',
      glowB: '#2dd4bf',
      glowBOp: '0.16',
      accent: '#38bdf8',
      textMain: '#f8fafc',
      textSub: '#dbeafe',
      textMuted: '#7dd3fc',
      gridOp: '0.08',
      artwork: `
        <g transform="translate(935, 160)">
          <circle r="118" stroke="#7dd3fc" stroke-opacity="0.22" stroke-width="1"/>
          <circle r="168" stroke="#5eead4" stroke-opacity="0.16" stroke-width="1.2" stroke-dasharray="6 8">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="30s" repeatCount="indefinite"/>
          </circle>
          <ellipse rx="142" ry="44" transform="rotate(14)" stroke="#7dd3fc" stroke-opacity="0.3" stroke-width="1.3">
            <animateTransform attributeName="transform" type="rotate" values="14;22;14" dur="8s" repeatCount="indefinite"/>
          </ellipse>
          <!-- Breathing Glow -->
          <circle r="72" fill="#38bdf8" fill-opacity="0.14">
            <animate attributeName="r" values="68;86;68" dur="4.5s" repeatCount="indefinite"/>
            <animate attributeName="fill-opacity" values="0.12;0.24;0.12" dur="4.5s" repeatCount="indefinite"/>
          </circle>
          <!-- Bright Sun -->
          <circle r="46" fill="url(#celestialGrad)" filter="url(#softGlow)"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite"/>
            <circle cx="118" cy="0" r="4" fill="#5eead4" filter="url(#softGlow)"/>
          </g>
          <circle cx="88" cy="-42" r="2.6" fill="#e0f2fe">
            <animate attributeName="opacity" values="0.35;1;0.35" dur="2.5s" repeatCount="indefinite"/>
          </circle>
          <circle cx="76" cy="54" r="3" fill="#7dd3fc">
            <animate attributeName="opacity" values="0.25;0.95;0.25" dur="3.1s" begin="1s" repeatCount="indefinite"/>
          </circle>
        </g>`,
      gradStops: `
        <stop offset="0%" stop-color="#e0f2fe"/>
        <stop offset="50%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#2dd4bf"/>`,
    };
  }

  if (h >= 17 && h < 20) {
    return {
      key: 'DUSK',
      eyebrow: 'GOOD EVENING · A LITTLE CORNER OF GITHUB',
      tagline: 'Golden hour commits.',
      bg0: '#1a1126',
      bg1: '#2d1838',
      bg2: '#3f1e36',
      glowA: '#fb7185',
      glowAOp: '0.26',
      glowB: '#f59e0b',
      glowBOp: '0.18',
      accent: '#fda4af',
      textMain: '#fff1f2',
      textSub: '#fecdd3',
      textMuted: '#c4b5fd',
      gridOp: '0.07',
      artwork: `
        <g transform="translate(935, 162)">
          <circle r="118" stroke="#fda4af" stroke-opacity="0.2" stroke-width="1"/>
          <circle r="168" stroke="#fcd34d" stroke-opacity="0.15" stroke-width="1.2" stroke-dasharray="6 8">
            <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="34s" repeatCount="indefinite"/>
          </circle>
          <!-- Breathing Glow -->
          <circle r="76" fill="#fb7185" fill-opacity="0.14">
            <animate attributeName="r" values="72;90;72" dur="5.2s" repeatCount="indefinite"/>
            <animate attributeName="fill-opacity" values="0.12;0.24;0.12" dur="5.2s" repeatCount="indefinite"/>
          </circle>
          <!-- Sunset Disc -->
          <circle r="52" fill="url(#celestialGrad)" filter="url(#softGlow)"/>
          <line x1="-100" y1="22" x2="100" y2="22" stroke="#1a1126" stroke-opacity="0.55" stroke-width="4"/>
          <line x1="-88" y1="34" x2="88" y2="34" stroke="#1a1126" stroke-opacity="0.7" stroke-width="5"/>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="15s" repeatCount="indefinite"/>
            <circle cx="118" cy="0" r="3.6" fill="#fde68a" filter="url(#softGlow)"/>
          </g>
          <circle cx="78" cy="-46" r="2.8" fill="#fef3c7">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.6s" repeatCount="indefinite"/>
          </circle>
          <circle cx="-72" cy="-50" r="2.2" fill="#e9d5ff">
            <animate attributeName="opacity" values="0.2;0.9;0.2" dur="3.3s" begin="1.1s" repeatCount="indefinite"/>
          </circle>
        </g>`,
      gradStops: `
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="50%" stop-color="#fb7185"/>
        <stop offset="100%" stop-color="#a855f7"/>`,
    };
  }

  // Night (20:00 - 04:59)
  return {
    key: 'NIGHT',
    eyebrow: 'GOOD NIGHT · A LITTLE CORNER OF GITHUB',
    tagline: 'Code, build, explore.',
    bg0: '#0b101d',
    bg1: '#111827',
    bg2: '#151b30',
    glowA: '#38bdf8',
    glowAOp: '0.22',
    glowB: '#6366f1',
    glowBOp: '0.14',
    accent: '#7dd3fc',
    textMain: '#f8fafc',
    textSub: '#cbd5e1',
    textMuted: '#64748b',
    gridOp: '0.06',
    artwork: `
      <!-- Shooting Star -->
      <g>
        <line x1="0" y1="0" x2="-90" y2="-28" stroke="url(#meteorGrad)" stroke-width="2" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="2.2" fill="#e0f2fe" filter="url(#softGlow)"/>
        <animateTransform attributeName="transform" type="translate" values="620,10; 1180,190; 1180,190" keyTimes="0;0.18;1" dur="7s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;0.04;0.18;1" dur="7s" repeatCount="indefinite"/>
      </g>
      <g transform="translate(935, 160)" fill="none">
        <circle r="118" stroke="#94a3b8" stroke-opacity="0.16" stroke-width="1"/>
        <circle r="168" stroke="#7dd3fc" stroke-opacity="0.16" stroke-width="1.2" stroke-dasharray="6 8">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="38s" repeatCount="indefinite"/>
        </circle>
        <ellipse rx="142" ry="44" transform="rotate(-18)" stroke="#a5b4fc" stroke-opacity="0.28" stroke-width="1.3">
          <animateTransform attributeName="transform" type="rotate" values="-18;-10;-18" dur="9s" repeatCount="indefinite"/>
        </ellipse>
        <!-- Orbiting Satellite -->
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite"/>
          <circle cx="118" cy="0" r="4" fill="#7dd3fc" filter="url(#softGlow)"/>
        </g>
      </g>
      <g transform="translate(935, 160)">
        <!-- Breathing Aura -->
        <circle r="76" fill="#38bdf8" fill-opacity="0.10">
          <animate attributeName="r" values="72;92;72" dur="5s" repeatCount="indefinite"/>
          <animate attributeName="fill-opacity" values="0.08;0.18;0.08" dur="5s" repeatCount="indefinite"/>
        </circle>
        <path d="M 18 -64 A 66 66 0 1 0 58 34 A 52 52 0 1 1 18 -64 Z" fill="url(#celestialGrad)" filter="url(#softGlow)"/>
        <!-- Twinkling Stars -->
        <path d="M 48 -42 L 51 -34 L 59 -31 L 51 -28 L 48 -20 L 45 -28 L 37 -31 L 45 -34 Z" fill="#e0f2fe">
          <animate attributeName="opacity" values="0.35;1;0.35" dur="2.4s" repeatCount="indefinite"/>
        </path>
        <path d="M -78 46 L -76 52 L -70 54 L -76 56 L -78 62 L -80 56 L -86 54 L -80 52 Z" fill="#a5b4fc">
          <animate attributeName="opacity" values="0.25;0.95;0.25" dur="3.1s" begin="0.9s" repeatCount="indefinite"/>
        </path>
        <circle cx="72" cy="52" r="3" fill="#7dd3fc">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="2.8s" begin="0.4s" repeatCount="indefinite"/>
        </circle>
        <circle cx="-64" cy="-58" r="2.2" fill="#e0f2fe">
          <animate attributeName="opacity" values="0.2;0.85;0.2" dur="3.6s" begin="1.4s" repeatCount="indefinite"/>
        </circle>
        <circle cx="96" cy="-6" r="2" fill="#c7d2fe">
          <animate attributeName="opacity" values="0.2;0.9;0.2" dur="2.2s" begin="0.7s" repeatCount="indefinite"/>
        </circle>
      </g>`,
    gradStops: `
      <stop offset="0%" stop-color="#e0f2fe"/>
      <stop offset="48%" stop-color="#7dd3fc"/>
      <stop offset="100%" stop-color="#818cf8"/>`,
  };
}

const t = getTheme(hour);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" width="100%" height="100%" role="img" aria-label="JuYueYe GitHub Banner - ${t.key}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="55%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg2}"/>
    </linearGradient>
    <radialGradient id="glowA" cx="80%" cy="48%" r="42%">
      <stop offset="0%" stop-color="${t.glowA}" stop-opacity="${t.glowAOp}"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="12%" cy="20%" r="35%">
      <stop offset="0%" stop-color="${t.glowB}" stop-opacity="${t.glowBOp}"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="celestialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      ${t.gradStops}
    </linearGradient>
    <linearGradient id="meteorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#94a3b8" stroke-opacity="${t.gridOp}" stroke-width="1"/>
    </pattern>
    <clipPath id="rounded">
      <rect width="1200" height="320" rx="20" ry="20"/>
    </clipPath>
    <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <g clip-path="url(#rounded)">
    <rect width="1200" height="320" fill="url(#bg)"/>
    <rect width="1200" height="320" fill="url(#grid)"/>
    <rect width="1200" height="320" fill="url(#glowA)"/>
    <rect width="1200" height="320" fill="url(#glowB)"/>

    ${t.artwork}

    <g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif">
      <line x1="76" y1="78" x2="108" y2="78" stroke="${t.accent}" stroke-width="2" stroke-linecap="round"/>
      <text x="120" y="83" fill="${t.textMuted}" font-size="13" font-weight="600" letter-spacing="3">${t.eyebrow}</text>

      <text x="74" y="168" fill="${t.textMain}" font-size="68" font-weight="800" letter-spacing="-1.5">JuYueYe<tspan fill="${t.accent}">.<animate attributeName="opacity" values="1;0.35;1" dur="2.6s" repeatCount="indefinite"/></tspan></text>

      <text x="76" y="210" fill="${t.textSub}" font-size="22" font-weight="400" letter-spacing="0.4">${t.tagline}</text>

      <text x="76" y="262" fill="${t.textMuted}" font-size="12" font-weight="600" letter-spacing="2.6" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace">AI TOOLS  /  WEBAR  /  WEBGL  /  LITTLE IDEAS</text>
    </g>

    <circle cx="1018" cy="284" r="3" fill="${t.accent}">
      <animate attributeName="opacity" values="0.35;1;0.35" dur="2s" repeatCount="indefinite"/>
    </circle>
    <text x="1152" y="288" text-anchor="end" fill="${t.textMuted}" fill-opacity="0.8" font-size="11" font-weight="600" letter-spacing="2" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace">${t.key} · UTC+8</text>
    <rect x="0.75" y="0.75" width="1198.5" height="318.5" rx="19.5" ry="19.5" fill="none" stroke="#e2e8f0" stroke-opacity="0.10" stroke-width="1.5"/>
  </g>
</svg>
`;

const outPath = path.resolve('assets/banner.svg');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, svg, 'utf8');
console.log(`Updated banner.svg with theme: ${t.key} (Beijing hour: ${hour})`);
