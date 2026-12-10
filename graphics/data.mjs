// Refreshes data/nginx-lua-commits.json: commits on nginx-lua's default
// branch, counted per calendar month (UTC).
//
//   npm run data                       clones the history into a temp folder
//   npm run data -- /path/to/a/clone   reads an existing full clone instead
//
// Then `npm run build` redraws the chart from the new numbers.

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const REPO = 'fabiocicerchia/nginx-lua';
const here = dirname(fileURLToPath(import.meta.url));

const git = (cwd, ...args) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, TZ: 'UTC' },
    maxBuffer: 64 * 1024 * 1024,
  });

let clone = process.argv[2];
let temp;
if (!clone) {
  temp = mkdtempSync(join(tmpdir(), 'nginx-lua-'));
  // Commits and trees only: the chart needs dates, not file contents.
  execFileSync('git', ['clone', '--quiet', '--bare', '--filter=blob:none', `https://github.com/${REPO}`, temp], {
    stdio: 'inherit',
  });
  clone = temp;
}

if (git(clone, 'rev-parse', '--is-shallow-repository').trim() === 'true') {
  throw new Error(`${clone} is a shallow clone, so its history is incomplete`);
}

const counts = {};
for (const month of git(clone, 'log', '--format=%ad', '--date=format-local:%Y-%m', 'HEAD').split('\n')) {
  if (month) counts[month] = (counts[month] ?? 0) + 1;
}
if (temp) rmSync(temp, { recursive: true, force: true });

// Fill the months with no commits, so a gap is recorded as a zero.
const months = {};
const [first, last] = [Object.keys(counts).sort()[0], Object.keys(counts).sort().at(-1)];
for (let [y, m] = first.split('-').map(Number); `${y}-${String(m).padStart(2, '0')}` <= last; m === 12 ? (y++, (m = 1)) : m++) {
  const key = `${y}-${String(m).padStart(2, '0')}`;
  months[key] = counts[key] ?? 0;
}

mkdirSync(join(here, 'data'), { recursive: true });
const file = join(here, 'data', 'nginx-lua-commits.json');
writeFileSync(
  file,
  JSON.stringify({ repo: REPO, collected: new Date().toISOString().slice(0, 10), months }, null, 2) + '\n',
);
const total = Object.values(months).reduce((a, b) => a + b, 0);
console.log(`${file}  ${Object.keys(months).length} months, ${total} commits`);
