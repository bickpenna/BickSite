import assert from 'node:assert/strict';
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const report = await readFile('coverage/lcov.info', 'utf8');
const files = new Set([...report.matchAll(/^SF:(.+)$/gm)].map(([, file]) => resolve(file.trim())));
assert(files.size > 0, 'LCOV privo di sorgenti');
for await (const file of glob('src/**/*.{js,mjs,ts}', { exclude: ['**/*.d.ts'] })) {
  assert(files.has(resolve(file)), `Modulo assente dal report LCOV: ${file}`);
}
