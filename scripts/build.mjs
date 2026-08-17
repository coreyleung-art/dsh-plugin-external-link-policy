#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lib = join(root, 'lib');

function run(cmd) {
  console.log('>', cmd);
  execSync(cmd, { cwd: root, stdio: 'inherit' });
}

run('npx tsc -p tsconfig.json');
run(`npx esbuild src/client/index.tsx --bundle --format=cjs --platform=browser --target=es2022 --outfile=lib/.client.tmp.js --log-level=warning --external:react --external:react/jsx-runtime --external:@deepseek-ai/*`);
const bundle = readFileSync(join(lib, '.client.tmp.js'), 'utf8');
const wrapped = `window.__ModuleLoader__.load({
  id: "dsh-plugin-external-link-policy",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
${bundle}
    return module.exports;
  }
});
`;
writeFileSync(join(lib, 'client.js'), wrapped);
console.log('> wrote lib/client.js', wrapped.length, 'bytes');
try { execSync('rm -f lib/.client.tmp.js', { cwd: root }); } catch {}
mkdirSync(join(lib, 'types', 'client'), { recursive: true });
writeFileSync(
  join(lib, 'types', 'client', 'index.d.ts'),
  `export interface LevelStat {
  level: string;
  send: number;
  blocked: number;
  queued: number;
  failed: number;
  lastTs?: string;
}
export interface StatsResponse {
  ok: boolean;
  totals: { send: number; blocked: number; queued: number; flushed: number; errors: number; failed: number; dedup: number };
  byLevel: LevelStat[];
  bySource: Record<string, number>;
  channels: Record<string, { status?: string; bound_at?: string; app_id?: string }>;
  queueCount: number;
  logEntries: number;
  error?: string;
}
`,
);
console.log('> wrote lib/types/client/index.d.ts');
console.log('build ok');
