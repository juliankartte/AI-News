import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { checkPodcast } from './check.ts';

const roots: string[] = [];
after(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

const id = '2026-12-21-speculative-decoding';
const episode = {
  id, date: '2026-12-21', title: 'T', topic: 'T', summary: 'S', tags: [],
  sources: [{ label: 'a', url: 'https://a.example' }, { label: 'b', url: 'https://b.example' }],
  script: `Podcast/scripts/${id}.md`,
};
const longScript = Array.from({ length: 50 }, () => `HOST: ${'word '.repeat(50).trim()}`).join('\n');

function repo(episodes: unknown[], script: string | null = longScript): string {
  const root = mkdtempSync(join(tmpdir(), 'check-'));
  roots.push(root);
  mkdirSync(join(root, 'Podcast', 'scripts'), { recursive: true });
  writeFileSync(join(root, 'Podcast', 'episodes.json'), JSON.stringify(episodes));
  writeFileSync(join(root, 'Podcast', 'topics.md'), '## Warteschlange\n## Vorschläge\n## Zurückgestellt\n');
  if (script !== null) writeFileSync(join(root, episode.script), script);
  return root;
}

test('accepts a valid episode', () => {
  assert.deepEqual(checkPodcast(repo([episode])), []);
});

test('reports each broken rule', () => {
  const has = (errors: string[], pattern: RegExp) => assert.ok(errors.some((e) => pattern.test(e)), errors.join('\n'));
  has(checkPodcast(repo([episode, episode])), /duplicate id/);
  has(checkPodcast(repo([{ ...episode, date: '2026-12-22' }])), /does not start with date/);
  has(checkPodcast(repo([{ ...episode, script: '../x.md' }])), /"script"/); // the schema rejects other paths
  has(checkPodcast(repo([episode], null)), /script file missing/);
  has(checkPodcast(repo([episode], 'HOST: too short')), /words, expected/);
  has(checkPodcast(repo([episode], `${longScript}\nHOST: ${'x'.repeat(2001)}`)), /longer than/);
  has(checkPodcast(repo([{ ...episode, sources: [episode.sources[0]] }])), /sources/);
});
