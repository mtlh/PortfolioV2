// One-off migration for baselines captured before .pulse.json targeted the
// local preview origin: those entries are keyed by the canonical production
// URL because CI used `--base-url`. Remap them to http://127.0.0.1:4321 so main
// and PR audits compare like-for-like local builds. Once main has recorded a
// local-key baseline this script is a no-op and can be removed.
import { access, readFile, writeFile } from 'node:fs/promises';

const file = '.pulse/baseline.json';
const canonical = 'https://mtlh.vercel.app';
const local = 'http://127.0.0.1:4321';

try {
  await access(file);
} catch {
  process.exit(0);
}

const baseline = JSON.parse(await readFile(file, 'utf8'));
let changed = false;
const results = {};

for (const [key, entry] of Object.entries(baseline.results ?? {})) {
  if (key.includes(`::${canonical}`)) {
    const nextKey = key.replace(`::${canonical}`, `::${local}`);
    if (!(nextKey in (baseline.results ?? {})) && !(nextKey in results)) {
      results[nextKey] = {
        ...entry,
        ...(typeof entry.url === 'string' ? { url: entry.url.replace(canonical, local) } : {}),
        ...(typeof entry.finalUrl === 'string' ? { finalUrl: entry.finalUrl.replace(canonical, local) } : {}),
      };
      changed = true;
    }
    continue;
  }
  results[key] = entry;
}

if (changed) {
  baseline.results = results;
  await writeFile(file, `${JSON.stringify(baseline, null, 2)}\n`);
}
