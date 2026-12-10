// Shared by the graphics in this folder: colours, typefaces and text outlining.
//
// GitHub strips webfonts and scripts from READMEs, so text is converted to
// outlines. Typefaces match fabiocicerchia.it: Bricolage Grotesque for
// headlines and DM Mono for annotations (both SIL OFL 1.1).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as fontkit from 'fontkit';
import wawoff2 from 'wawoff2';

const here = dirname(fileURLToPath(import.meta.url));

// ── Colour ─────────────────────────────────────────────────────────────────
// Backgrounds are transparent: `light` sits on GitHub's white, `dark` on its
// dark themes. Accents are the site's mint and orange, deepened for the light
// page. `bar` is the mint at a step that holds up as a filled area on each
// surface (the bright accent is too light for that on dark).

export const THEMES = {
  light: {
    ink: '#0e1318',
    quiet: '#5b6877',
    faded: '#aab3bd',
    rule: '#b6bfc9',
    grid: '#e3e7ec',
    accent: '#00805a',
    bar: '#00805a',
    strike: '#e4521b',
  },
  dark: {
    ink: '#e8edf2',
    quiet: '#8a9cad',
    faded: '#56626f',
    rule: '#465362',
    grid: '#232a33',
    accent: '#00e5a0',
    bar: '#00b07e',
    strike: '#ff6b35',
  },
};

// ── Type ───────────────────────────────────────────────────────────────────

const fontFile = (pkg, file) => join(here, 'node_modules', pkg, 'files', file);

export const display = fontkit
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

export const mono = fontkit.openSync(
  fontFile('@fontsource/dm-mono', 'dm-mono-latin-400-normal.woff'),
);

export const r = (n) => Number(n.toFixed(2));

// Lays out `text` with its left edge at x on baseline y. Returns one outline
// per glyph (so a word can be picked out) plus the pen position of every glyph.
export function set(font, text, size, x, y, tracking = 0) {
  // One decimal is plenty for a headline; small annotations keep two.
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

// Width of `text` without drawing it, for right- and centre-aligned labels.
export const measure = (font, text, size, tracking = 0) => set(font, text, size, 0, 0, tracking).width;

// Writes one SVG per theme to ../assets/<name>-<theme>.svg.
export function writeThemes(name, build) {
  const dir = join(here, '..', 'assets');
  mkdirSync(dir, { recursive: true });
  for (const theme of Object.keys(THEMES)) {
    const file = join(dir, `${name}-${theme}.svg`);
    const svg = build(theme, THEMES[theme]);
    writeFileSync(file, svg);
    console.log(`${file}  ${(svg.length / 1024).toFixed(1)} kB`);
  }
}
