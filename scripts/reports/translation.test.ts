import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareJson, compareMarkdown } from './translation.ts';

const md = (heading: string, text: string, url = 'https://example.com/a') =>
  `# Report\n\n## ${heading}\n\n- ${text} 🔴 [Quelle](${url})\n`;

test('accepts a complete translation', () => {
  assert.deepEqual(compareMarkdown(md('Neue Modelle & Research', 'Ein Modell'), md('New Models & Research', 'A model')), []);
});

test('reports a changed URL and an untranslated heading', () => {
  const errors = compareMarkdown(md('Alle Quellen', 'Ein Modell'), md('Alle Quellen', 'A model', 'https://example.com/b'));
  assert.equal(errors.length, 2);
});

test('reports German text left in the translation', () => {
  const german = 'Das Modell ist jetzt für alle verfügbar und wird mit neuen Preisen angeboten, auch über die API.';
  assert.match(compareMarkdown(md('Alle Quellen', german), md('All Sources', german)).join(), /still German/);
});

const sidecar = (text: string, relevance = 'high') => ({
  date: '2026-12-18',
  items: [{ description: text, relevance, sources: [{ url: 'https://example.com/a' }] }],
});

test('accepts translated JSON values', () => {
  assert.deepEqual(compareJson(sidecar('Ein Modell'), sidecar('A model')), []);
});

test('reports changed fixed values and missing entries', () => {
  assert.equal(compareJson(sidecar('Ein Modell'), sidecar('A model', 'low')).length, 1);
  assert.equal(compareJson(sidecar('Ein Modell'), { date: '2026-12-18', items: [] }).length, 1);
});
