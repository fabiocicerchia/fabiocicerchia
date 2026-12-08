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

// One entry per line. `strike` is the word that gets struck out.
const HEADLINE = [
  { text: 'I take the waste out', strike: 'waste' },
  { text: 'of engineering orgs.' },
];

const TIMELINE = {
  from: 2003,
  // Where the solid line stops. Leave as-is and rebuild whenever you like.
  now: new Date().getFullYear() + new Date().getMonth() / 12,
  milestones: [
    { year: 2003, label: 'first clients' },
    { year: 2012, label: 'London' },
    { year: 2016, label: 'CTO' },
    { year: 2020, label: 'nginx-lua' },
    { year: 2024, label: 'Head of Platform' },
  ],
};

const ALT =
  'I take the waste out of engineering orgs. Measure, optimise, automate. ' +
  'A timeline from 2003 to today: first clients, London, CTO, nginx-lua, Head of Platform.';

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

const display = fontkit
  .create(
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
  )
  .getVariation({ wght: 800, opsz: 96 });

const mono = fontkit.openSync(fontFile('@fontsource/dm-mono', 'dm-mono-latin-400-normal.woff'));

const r = (n) => Number(n.toFixed(2));

// Lays out `text` with its left edge at x on baseline y. Returns one outline
// per glyph (so a word can be picked out) plus the pen position of every glyph.
function set(font, text, size, x, y, tracking = 0) {
  // One decimal is plenty for the headline; the small annotations keep two.
  const places = size > 30 ? 1 : 2;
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
const line = { y: 296, x0: 5, tail: 44 };
const H = 326;
// The scale is fitted to the width, so the ruler still fits in later years.
line.perYear = (W - line.x0 - line.tail - 6) / (TIMELINE.now - TIMELINE.from);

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

  // Headline, with one word struck out.
  let strikeLength = 0;
  HEADLINE.forEach((row, i) => {
    const y = head.first + i * head.leading;
    const t = set(display, row.text, head.size, -2, y);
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

  // Timeline, drawn as a ruler: a tick a year, a longer one every five.
  const xOf = (year) => line.x0 + (year - TIMELINE.from) * line.perYear;
  const nowX = xOf(TIMELINE.now);
  const endX = nowX + line.tail;
  const ticks = [];
  for (let year = TIMELINE.from; year <= Math.floor(TIMELINE.now); year++) {
    ticks.push(`M${r(xOf(year))} ${line.y}v${year % 5 === 0 ? 10 : 5.5}`);
  }
  out.push(
    `<path fill="none" stroke="${c.rule}" stroke-width="1.2" d="M${line.x0} ${line.y}H${r(nowX)}${ticks.join('')}"/>`,
  );
  out.push(
    `<path fill="none" stroke="${c.rule}" stroke-width="1.2" stroke-dasharray="1.5 5" stroke-linecap="round" d="M${r(nowX + 9)} ${line.y}H${r(endX)}"/>`,
  );
  const elapsed = r(nowX - line.x0);
  out.push(
    `<path class="elapsed" fill="none" stroke="${c.accent}" stroke-width="2.2" d="M${line.x0} ${line.y}H${r(nowX)}"/>`,
  );
  for (const m of TIMELINE.milestones) {
    const mx = xOf(m.year);
    out.push(`<circle cx="${r(mx)}" cy="${line.y}" r="3.6" fill="${c.ink}"/>`);
    out.push(`<path fill="${c.quiet}" d="${set(mono, String(m.year), 12, mx - 4.5, line.y - 39, 0.03).d}"/>`);
    out.push(`<path fill="${c.ink}" d="${set(mono, m.label, 14.5, mx - 4.5, line.y - 19).d}"/>`);
  }
  out.push(`<circle class="now" cx="${r(nowX)}" cy="${line.y}" r="5" fill="${c.accent}"/>`);
  const nowLabel = set(mono, 'now', 12, 0, line.y + 25, 0.03);
  out.push(
    `<path class="now" fill="${c.accent}" d="${set(mono, 'now', 12, nowX - nowLabel.width / 2, line.y + 25, 0.03).d}"/>`,
  );

  // One pass on load: the word is struck, then the line runs up to today.
  const style = `
.strike{stroke-dasharray:${strikeLength};animation:draw .45s cubic-bezier(.65,0,.3,1) .7s backwards}
.struck{animation:fade .45s ease .7s backwards}
.elapsed{stroke-dasharray:${elapsed};animation:run 1.5s cubic-bezier(.45,0,.2,1) 1.2s backwards}
.now{animation:land .35s ease-out 2.6s backwards}
@keyframes draw{from{stroke-dashoffset:${strikeLength}}}
@keyframes fade{from{fill:${c.ink}}}
@keyframes run{from{stroke-dashoffset:${elapsed}}}
@keyframes land{from{opacity:0}}
@media (prefers-reduced-motion:reduce){.strike,.struck,.elapsed,.now{animation:none}}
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
