// Builds the nginx-lua commit history chart in two colourways.
//
//   cd graphics && npm install && npm run build
//
// Reads data/nginx-lua-commits.json (refresh it with `npm run data`) and
// writes ../assets/nginx-lua-commits-light.svg and -dark.svg. It also prints
// the alt text to paste into the README, since the totals live there too.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mono, set, measure, r, writeThemes } from './shared.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, 'data', 'nginx-lua-commits.json'), 'utf8'));

// ── Data ───────────────────────────────────────────────────────────────────
// Only whole months are drawn: the month the data was collected in is still
// running, and a short last bar would read as a drop.

const months = Object.entries(data.months)
  .filter(([month]) => month < data.collected.slice(0, 7))
  .map(([month, commits]) => ({ month, year: Number(month.slice(0, 4)), m: Number(month.slice(5)), commits }));

const total = months.reduce((sum, x) => sum + x.commits, 0);
const active = months.filter((x) => x.commits > 0).length;
const peak = Math.max(...months.map((x) => x.commits));

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [first, last] = [months[0], months.at(-1)];
const number = (n) => n.toLocaleString('en-GB');

const TITLE = `nginx-lua · commits per month, ${NAMES[first.m - 1]} ${first.year} to ${NAMES[last.m - 1]} ${last.year}`;
const SUMMARY = `${number(total)} commits · at least one in ${active} of ${months.length} months`;

const byYear = {};
for (const x of months) byYear[x.year] = (byYear[x.year] ?? 0) + x.commits;
const ALT =
  `Commits to nginx-lua per month, ${FULL[first.m - 1]} ${first.year} to ${FULL[last.m - 1]} ${last.year}: ` +
  `${number(total)} commits, with at least one in ${active} of the ${months.length} months. ` +
  `By year: ${Object.entries(byYear).map(([year, n]) => `${year}, ${n}`).join('; ')}.`;

// ── Layout ─────────────────────────────────────────────────────────────────

const W = 880;
const H = 156;
const plot = { left: 32, right: W, top: 36, base: 122 };
const text = { title: 13, label: 11.5 };

// A round ceiling with at most three steps above zero.
const step = [5, 10, 25, 50, 100, 250, 500].find((s) => peak / s <= 3);
const ceiling = Math.ceil(peak / step) * step;
const yOf = (value) => plot.base - (value / ceiling) * (plot.base - plot.top);

const slot = (plot.right - plot.left) / months.length;
const gap = 2;
const bar = slot - gap;
const xOf = (i) => plot.left + i * slot + gap / 2;

function build(theme, c) {
  const out = [];

  // What is plotted, then the totals, in the text colours (never the bar colour).
  out.push(`<path fill="${c.ink}" d="${set(mono, TITLE, text.title, 0, 13).d}"/>`);
  out.push(
    `<path fill="${c.quiet}" d="${set(mono, SUMMARY, text.label, W - measure(mono, SUMMARY, text.label), 13).d}"/>`,
  );

  // Hairline grid with its values, and a slightly firmer baseline.
  const grid = [];
  for (let value = step; value <= ceiling; value += step) grid.push(`M${plot.left} ${r(yOf(value))}H${plot.right}`);
  out.push(`<path fill="none" stroke="${c.grid}" stroke-width="1" d="${grid.join('')}"/>`);
  for (let value = 0; value <= ceiling; value += step) {
    const label = String(value);
    out.push(
      `<path fill="${c.quiet}" d="${set(mono, label, text.label, plot.left - 9 - measure(mono, label, text.label), yOf(value) + 4).d}"/>`,
    );
  }

  // One column per month, rounded at the data end and square on the baseline.
  const columns = months
    .map((x, i) => {
      if (!x.commits) return '';
      const height = plot.base - yOf(x.commits);
      const round = Math.min(4, bar / 2, height);
      const x0 = xOf(i);
      return `M${r(x0)} ${plot.base}V${r(yOf(x.commits) + round)}a${r(round)} ${r(round)} 0 0 1 ${r(round)} ${r(-round)}h${r(bar - 2 * round)}a${r(round)} ${r(round)} 0 0 1 ${r(round)} ${r(round)}V${plot.base}z`;
    })
    .join('');
  out.push(`<path fill="${c.bar}" d="${columns}"/>`);

  // Year marks under the baseline: a tick at each January, plus the first month.
  const ticks = [];
  months.forEach((x, i) => {
    if (i !== 0 && x.m !== 1) return;
    const x0 = plot.left + i * slot;
    if (x.m === 1) ticks.push(`M${r(x0)} ${plot.base}v6`);
    out.push(`<path fill="${c.quiet}" d="${set(mono, String(x.year), text.label, x0 + (x.m === 1 ? 5 : 1), plot.base + 19).d}"/>`);
  });
  out.push(
    `<path fill="none" stroke="${c.rule}" stroke-width="1" d="M${plot.left} ${plot.base}H${plot.right}${ticks.join('')}"/>`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${ALT}"><title>${ALT}</title>${out.join('')}</svg>\n`;
}

writeThemes('nginx-lua-commits', build);
console.log(`\nalt text:\n${ALT}`);
