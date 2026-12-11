// Builds the profile README banner in two colourways.
//
//   cd banner && npm install && npm run build
//
// Writes ../assets/banner-light.svg and ../assets/banner-dark.svg.
//
// GitHub strips webfonts and scripts from READMEs, so the type is converted to
// outlines here. To change the wording or the timeline, edit the three blocks
// below and rebuild. Typefaces match fabiocicerchia.it: Bricolage Grotesque
// for the headline and DM Mono for the annotations (both SIL OFL 1.1).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as fontkit from 'fontkit';
import wawoff2 from 'wawoff2';

const here = dirname(fileURLToPath(import.meta.url));

// ── Content ────────────────────────────────────────────────────────────────

const MOTTO = ['measure', 'optimise', 'automate'];

// One entry per line, from the hero on fabiocicerchia.it. A line may name
// one word in `strike` to have it struck out on load.
const HEADLINE = [{ text: 'I build engineering' }, { text: 'foundations that scale.' }];

// The career as a pendulum, laid on its side: hands-on roles above the line,
// leadership roles below it. Same order and wording as the Building / Leading
// figure on fabiocicerchia.it/code-to-org.
const SIDES = { building: 'Building', leading: 'Leading' };
const ROLES = [
  { year: '2005', role: 'Freelance developer', side: 'building' },
  { year: '2008', role: 'Populis / Excite', side: 'building' },
  { year: '2010', role: 'Lead developer, DNSEE', side: 'leading' },
  { year: '2012', role: 'London: FusePump, IOVOX', side: 'building' },
  { year: '2015', role: 'Founder, Kodebeat', side: 'leading' },
  { year: '2016', role: 'CTO, Skuola.net', side: 'leading' },
  { year: '2020', role: 'Engineer, Radical', side: 'building' },
  { year: '2022', role: 'Platform Engineer, Treatwell', side: 'building' },
  { year: '2022+', role: 'EM → Head of Platform', side: 'leading' },
];

const spoken = (side) =>
  ROLES.filter((x) => x.side === side)
    .map((x) => `${x.year} ${x.role.replace('→', 'to')}`)
    .join('; ');
const ALT =
  `${HEADLINE.map((row) => row.text).join(' ')} Measure, optimise, automate. ` +
  `A career timeline swinging between building and leading. Building: ${spoken('building')}. ` +
  `Leading: ${spoken('leading')}.`;

// ── Colour ─────────────────────────────────────────────────────────────────
// Transparent background: `light` sits on GitHub's white, `dark` on its dark
// themes. Accents are the site's mint and orange, deepened for the light page.

const THEMES = {
  light: {
    ink: '#0e1318',
    quiet: '#5b6877',
    faded: '#aab3bd',
    rule: '#b6bfc9',
    accent: '#00805a',
    strike: '#e4521b',
  },
  dark: {
    ink: '#e8edf2',
    quiet: '#8a9cad',
    faded: '#56626f',
    rule: '#465362',
    accent: '#00e5a0',
    strike: '#ff6b35',
  },
};

// ── Type ───────────────────────────────────────────────────────────────────

const fontFile = (pkg, file) => join(here, 'node_modules', pkg, 'files', file);

const bricolage = fontkit.create(
  Buffer.from(
    await wawoff2.decompress(
      readFileSync(
        fontFile(
          '@fontsource-variable/bricolage-grotesque',
          'bricolage-grotesque-latin-opsz-normal.woff2',
        ),
      ),
    ),
  ),
);
const display = bricolage.getVariation({ wght: 800, opsz: 96 });
const sans = bricolage.getVariation({ wght: 600, opsz: 14 });

const mono = fontkit.openSync(fontFile('@fontsource/dm-mono', 'dm-mono-latin-400-normal.woff'));

const r = (n) => Number(n.toFixed(2));

// Lays out `text` with its left edge at x on baseline y. Returns one outline
// per glyph (so a word can be picked out) plus the pen position of every glyph.
function set(font, text, size, x, y, tracking = 0) {
  // One decimal is plenty from role-label size up; the smallest text keeps two.
  const places = size >= 14 ? 1 : 2;
  const scale = size / font.unitsPerEm;
  const run = font.layout(text);
  if (run.glyphs.length !== [...text].length) {
    throw new Error(`"${text}" shaped into ligatures; glyph and letter counts differ`);
  }
  let pen = x;
  const glyphs = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    const start = pen;
    const d = glyph.path
      .scale(scale, -scale)
      .translate(pen + pos.xOffset * scale, y - pos.yOffset * scale)
      .toSVG()
      .replace(/-?\d+\.\d+/g, (n) => String(Number(Number(n).toFixed(places))));
    pen += pos.xAdvance * scale + tracking * size;
    return { d, start, end: pen - tracking * size };
  });
  return { glyphs, width: pen - tracking * size - x, d: glyphs.map((g) => g.d).join('') };
}

// ── Layout ─────────────────────────────────────────────────────────────────

const W = 880;

const motto = { size: 15, y: 22, tracking: 0.02, gap: 12, arrow: 22 };
const head = { size: 80, first: 112, leading: 80 };
// `tier` is how far a label steps out when the role before it sits on the
// same side of the line, so the two can overlap sideways without colliding.
const line = { y: 318, clear: 16, tier: 40 };
const label = { year: 11.5, role: 14, key: 11, arrow: 12, space: 5 };
const H = 410;

const width = (font, text, size, tracking = 0) => set(font, text, size, 0, 0, tracking).width;

// A role is set in the text face; "→" is drawn, as the face has no arrow.
const roleParts = (text) => text.split(' → ');
const roleWidth = (text) =>
  roleParts(text).reduce((sum, part) => sum + width(sans, part, label.role), 0) +
  (roleParts(text).length - 1) * (label.arrow + 2 * label.space);

// Markers are spread evenly, with the first and last labels flush to the edges.
const spans = ROLES.map((x) => Math.max(roleWidth(x.role), width(mono, x.year, label.year, 0.03)));
const firstX = spans[0] / 2;
const lastX = W - spans.at(-1) / 2;
const xOf = (i) => firstX + (i * (lastX - firstX)) / (ROLES.length - 1);
const tiers = [];
ROLES.forEach((x, i) => {
  tiers.push(i > 0 && ROLES[i - 1].side === x.side && tiers[i - 1] === 0 ? 1 : 0);
});
// Fail loudly, not with overlapping labels, if a later edit no longer fits.
ROLES.forEach((a, i) => {
  ROLES.forEach((b, j) => {
    if (j <= i || a.side !== b.side || tiers[i] !== tiers[j]) return;
    if (xOf(j) - xOf(i) < (spans[i] + spans[j]) / 2 + 10) {
      throw new Error(`"${a.role}" and "${b.role}" overlap; shorten one of them`);
    }
  });
});

function build(theme) {
  const c = THEMES[theme];
  const out = [];

  // Motto: three verbs joined by arrows, then a loop back to the start.
  let x = 0;
  const arrowY = motto.y - 5;
  MOTTO.forEach((word, i) => {
    const t = set(mono, word, motto.size, x, motto.y, motto.tracking);
    out.push(`<path fill="${c.accent}" d="${t.d}"/>`);
    x += t.width + motto.gap;
    if (i < MOTTO.length - 1) {
      const end = x + motto.arrow;
      out.push(
        `<path fill="none" stroke="${c.accent}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="M${r(x)} ${arrowY}H${r(end)}M${r(end - 4.5)} ${arrowY - 4}L${r(end)} ${arrowY}L${r(end - 4.5)} ${arrowY + 4}"/>`,
      );
      x = end + motto.gap;
    }
  });
  // Loop glyph: an open circle with an arrowhead, "and again".
  const cx = x + 7;
  out.push(
    `<path fill="none" stroke="${c.accent}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="M${r(cx + 6.2)} ${r(arrowY - 1.6)}A6.4 6.4 0 1 0 ${r(cx + 4.5)} ${r(arrowY + 4.5)}M${r(cx + 6.6)} ${r(arrowY - 6.6)}V${r(arrowY - 1.4)}H${r(cx + 1.4)}"/>`,
  );

  // Headline, with any `strike` word struck out.
  let strikeLength = 0;
  HEADLINE.forEach((row, i) => {
    const y = head.first + i * head.leading;
    const t = set(display, row.text, head.size, -2, y);
    if (t.width - 2 > W) throw new Error(`"${row.text}" is wider than the banner`);
    const at = row.strike ? row.text.indexOf(row.strike) : -1;
    if (at < 0) {
      out.push(`<path fill="${c.ink}" d="${t.d}"/>`);
      return;
    }
    const struck = t.glyphs.slice(at, at + row.strike.length);
    const rest = [...t.glyphs.slice(0, at), ...t.glyphs.slice(at + row.strike.length)];
    out.push(`<path fill="${c.ink}" d="${rest.map((g) => g.d).join('')}"/>`);
    out.push(`<path class="struck" fill="${c.faded}" d="${struck.map((g) => g.d).join('')}"/>`);
    const x1 = struck[0].start - head.size * 0.11;
    const x2 = struck[struck.length - 1].end + head.size * 0.08;
    const sy = y - head.size * 0.262;
    strikeLength = r(x2 - x1);
    out.push(
      `<path class="strike" fill="none" stroke="${c.strike}" stroke-width="${r(head.size * 0.086)}" d="M${r(x1)} ${r(sy)}H${r(x2)}"/>`,
    );
  });

  // Timeline: a line with a ring per role, building above and leading below.
  const ring = { r: 5.5, stroke: 2, gap: 9.5 };
  const colourOf = { building: c.accent, leading: c.strike };
  // When the line starts to draw and how long it takes to cross, in seconds.
  const start = 0.3;
  const run = 1.3;

  // The line is broken at each ring, so the rings stay hollow on any
  // background. Each stretch is drawn in turn, left to right.
  const stops = ROLES.map((_, i) => xOf(i));
  [0, ...stops].forEach((from, i) => {
    const x1 = i === 0 ? 0 : from + ring.gap;
    const x2 = i === stops.length ? W : stops[i] - ring.gap;
    out.push(
      `<path class="spine" pathLength="1" fill="none" stroke="${c.rule}" stroke-width="1.5" style="animation-delay:${r(start + (run * x1) / W)}s;animation-duration:${r((run * (x2 - x1)) / W)}s" d="M${r(x1)} ${line.y}H${r(x2)}"/>`,
    );
  });

  ROLES.forEach((x, i) => {
    const cx = xOf(i);
    const up = x.side === 'building';
    const step = tiers[i] * line.tier;
    const roleY = up ? line.y - line.clear - step : line.y + line.clear + 27 + step;
    const yearY = roleY - 17.5;
    const parts = [];

    parts.push(
      `<circle cx="${r(cx)}" cy="${line.y}" r="${ring.r}" fill="none" stroke="${colourOf[x.side]}" stroke-width="${ring.stroke}"/>`,
    );
    if (tiers[i]) {
      const y1 = up ? line.y - ring.gap : line.y + ring.gap;
      const y2 = up ? roleY + 7 : yearY - 12;
      parts.push(`<path fill="none" stroke="${c.rule}" stroke-width="1.2" d="M${r(cx)} ${r(y1)}V${r(y2)}"/>`);
    }

    const year = set(mono, x.year, label.year, cx - width(mono, x.year, label.year, 0.03) / 2, yearY, 0.03);
    parts.push(`<path fill="${c.quiet}" d="${year.d}"/>`);

    let pen = cx - roleWidth(x.role) / 2;
    roleParts(x.role).forEach((part, n) => {
      if (n > 0) {
        const ay = roleY - label.role * 0.3;
        const end = pen + label.space + label.arrow;
        parts.push(
          `<path fill="none" stroke="${c.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M${r(pen + label.space)} ${r(ay)}H${r(end)}M${r(end - 4)} ${r(ay - 3.6)}L${r(end)} ${r(ay)}L${r(end - 4)} ${r(ay + 3.6)}"/>`,
        );
        pen = end + label.space;
      }
      const t = set(sans, part, label.role, pen, roleY);
      parts.push(`<path fill="${c.ink}" d="${t.d}"/>`);
      pen += t.width;
    });

    // Each role lands as the line reaches it.
    const delay = r(start + (run * cx) / W);
    out.push(`<g class="${up ? 'up' : 'down'}" style="animation-delay:${delay}s">${parts.join('')}</g>`);
  });

  // Which side is which, in the two corners the labels leave free.
  Object.keys(SIDES).forEach((side) => {
    const up = side === 'building';
    const y = up ? line.y - line.clear - line.tier - 6 : line.y + line.clear + line.tier + 21;
    out.push(
      `<circle cx="${ring.r + 1}" cy="${r(y - 3.9)}" r="${ring.r - 1}" fill="none" stroke="${colourOf[side]}" stroke-width="${ring.stroke}"/>`,
    );
    out.push(
      `<path fill="${c.quiet}" d="${set(mono, SIDES[side].toUpperCase(), label.key, 18, y, 0.1).d}"/>`,
    );
  });

  // One pass on load: the line runs left to right (and a struck word, if any,
  // is struck at the same time).
  const struckStyle = strikeLength
    ? `
.strike{stroke-dasharray:${strikeLength};animation:draw .45s cubic-bezier(.65,0,.3,1) .7s backwards}
.struck{animation:fade .45s ease .7s backwards}
@keyframes draw{from{stroke-dashoffset:${strikeLength}}}
@keyframes fade{from{fill:${c.ink}}}`
    : '';
  const style = `${struckStyle}
.spine{stroke-dasharray:1;animation:grow linear backwards}
.up{animation:up .45s ease-out backwards}
.down{animation:down .45s ease-out backwards}
@keyframes grow{from{stroke-dashoffset:1}}
@keyframes up{from{opacity:0;transform:translateY(-7px)}}
@keyframes down{from{opacity:0;transform:translateY(7px)}}
@media (prefers-reduced-motion:reduce){${strikeLength ? '.strike,.struck,' : ''}.spine,.up,.down{animation:none}}
`.replace(/\n/g, '');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${ALT}"><title>${ALT}</title><style>${style}</style>${out.join('')}</svg>\n`;
}

mkdirSync(join(here, '..', 'assets'), { recursive: true });
for (const theme of Object.keys(THEMES)) {
  const file = join(here, '..', 'assets', `banner-${theme}.svg`);
  const svg = build(theme);
  writeFileSync(file, svg);
  console.log(`${file}  ${(svg.length / 1024).toFixed(1)} kB`);
}
