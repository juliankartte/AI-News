// Usage: node scripts/reports/check.ts [YYYY-MM-DD ...]   (no date = all reports)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compareJson, compareMarkdown } from './translation.ts';

const dates = process.argv.slice(2);
const files = readdirSync('Reports')
  .filter((name) => /^\d{4}-\d{2}-\d{2}_AI_Weekly\.(md|json)$/.test(name))
  .filter((name) => dates.length === 0 || dates.some((date) => name.startsWith(date)))
  .sort();

if (files.length === 0) {
  console.error('No matching reports.');
  process.exit(1);
}

let failed = 0;
for (const name of files) {
  const read = (path: string) => readFileSync(path, 'utf-8');
  const target = join('Reports', 'en', name);
  let errors: string[];
  if (!existsSync(target)) {
    errors = ['missing'];
  } else if (name.endsWith('.md')) {
    errors = compareMarkdown(read(join('Reports', name)), read(target));
  } else {
    try {
      errors = compareJson(JSON.parse(read(join('Reports', name))), JSON.parse(read(target)));
    } catch (e) {
      errors = [`invalid JSON: ${(e as Error).message}`];
    }
  }
  if (errors.length) {
    failed++;
    console.log(`${target}\n${errors.slice(0, 8).map((e) => `  - ${e}`).join('\n')}`);
  }
}

console.log(`${files.length - failed}/${files.length} translated files OK`);
process.exit(failed ? 1 : 0);
