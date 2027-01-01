// Post-processes the snk SVG: rounded card background (dark/light, chosen by file name)
// while keeping the full snake path visible inside the card frame.
import fs from 'node:fs';

const THEMES = {
  dark: { c0: '#15203a', c1: '#0d1426', stroke: '#7dd3fc', op: 0.17 },
  light: { c0: '#ffffff', c1: '#eef4ff', stroke: '#2563eb', op: 0.16 },
};

for (const file of process.argv.slice(2)) {
  const th = /light/.test(file) ? THEMES.light : THEMES.dark;
  let svg = fs.readFileSync(file, 'utf8');

  // idempotent clean-up
  svg = svg.replace(/<defs><clipPath id="grid-clip">.*?<\/defs>/s, '').replace(/<g clip-path="url\(#grid-clip\)">/g, '').replace(/<\/g><\/svg>\s*$/, '</svg>');
  svg = svg.replace(/<defs><linearGradient id="snake-bg-grad".*?<\/defs>/s, '').replace(/<rect id="snake-bg"[^>]*\/>/g, '').replace(/<rect id="snake-border"[^>]*\/>/g, '');

  const vb = svg.match(/viewBox="(-?\d+) (-?\d+) (\d+) (\d+)"/);
  const [vx, vy, vw, vh] = vb.slice(1).map(Number);

  const bg =
    `<defs><linearGradient id="snake-bg-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${th.c0}"/><stop offset="1" stop-color="${th.c1}"/></linearGradient></defs>` +
    `<rect id="snake-bg" x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="16" fill="url(#snake-bg-grad)"/>` +
    `<rect id="snake-border" x="${vx + 0.75}" y="${vy + 0.75}" width="${vw - 1.5}" height="${vh - 1.5}" rx="15.25" fill="none" stroke="${th.stroke}" stroke-opacity="${th.op}" stroke-width="1.5"/>`;
  svg = svg.replace('</desc>', `</desc>${bg}`);

  fs.writeFileSync(file, svg, 'utf8');
  console.log('styled', file, th === THEMES.light ? '(light)' : '(dark)');
}
