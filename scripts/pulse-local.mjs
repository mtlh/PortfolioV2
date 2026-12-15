// Writes `.pulse/local.pulse.json`: `.pulse.json` with every page/ui action
// URL repointed at a locally served build (default http://127.0.0.1:4321/).
//
// Why: in pulse-audit 0.3.0 a positional `pulse audit <url>` only replaces
// the config `urls` list — page actions are appended on top, so it audits
// the production page action *and* the local URL, and ui actions keep the
// production URL. That would make `pulse:local` (and the PR workflow) audit
// the live site instead of the build under test. Rewriting the action URLs
// into an ephemeral config keeps local/CI semantics: same actions, budgets
// and action names, local origin. `.pulse/` is gitignored.
//
// Usage: node scripts/pulse-local.mjs [origin]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:4321/').origin;
const configPath = '.pulse.json';
const outPath = path.join('.pulse', 'local.pulse.json');

const config = JSON.parse(await readFile(configPath, 'utf8'));

for (const action of config.actions ?? []) {
  if (typeof action.url === 'string') {
    const url = new URL(action.url);
    action.url = `${origin}${url.pathname}${url.search}${url.hash}`;
  }
}

await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
console.log(`wrote ${outPath} (action URLs -> ${origin})`);
