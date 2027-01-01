// Post-processes the snk SVG: dark rounded background, title label, and a clip
// so the snake stays strictly inside the 53x7 contribution grid.
import fs from 'node:fs';

for (const file of process.argv.slice(2)) {
  let svg = fs.readFileSync(file, 'utf8');

  // make it idempotent
  svg = svg.replace(/<defs><clipPath id="grid-clip">.*?<\/defs>/s, '').replace(/ clip-path="url\(#grid-clip\)"/g, '');
  svg = svg.replace(/<g clip-path="url\(#grid-clip\)">/g, '').replace(/<rect id="snake-bg"[^>]*\/>/g, '');

  const vb = svg.match(/viewBox="(-?\d+) (-?\d+) (\d+) (\d+)"/);
  const [vx, vy, vw, vh] = vb.slice(1).map(Number);

  const bg =
    `<defs><linearGradient id="snake-bg-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b101d"/><stop offset="1" stop-color="#14213d"/></linearGradient></defs>` +
    `<rect id="snake-bg" x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="16" fill="url(#snake-bg-grad)"/>` +
    `<rect x="${vx + 0.75}" y="${vy + 0.75}" width="${vw - 1.5}" height="${vh - 1.5}" rx="15.5" fill="none" stroke="#7dd3fc" stroke-opacity=".16" stroke-width="1.5"/>` +
    `<text x="0" y="-12" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" font-weight="600" fill="#64748b" letter-spacing="3">CONTRIBUTIONS · LAST YEAR</text>`;
  svg = svg.replace('</desc>', `</desc>${bg}`);

  // clip the snake group (clip on a parent <g>, so it is not moved by the snake's own transform animation)
  const clip = `<defs><clipPath id="grid-clip"><rect x="0" y="0" width="848" height="112"/></clipPath></defs><g clip-path="url(#grid-clip)">`;
  const i = svg.indexOf('<rect class="s s0"');
  if (i === -1) throw new Error(`snake not found in ${file}`);
  svg = svg.slice(0, i) + clip + svg.slice(i);
  svg = svg.replace(/<\/svg>\s*$/, '</g></svg>');

  fs.writeFileSync(file, svg, 'utf8');
  console.log('styled', file);
}
