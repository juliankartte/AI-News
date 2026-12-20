import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseScript, wordCount } from './script.ts';

test('parses speakers and marks the first turn of a section', () => {
  const { turns, errors } = parseScript('## Hook\nHOST: Why now?\n\nEXPERT: Because of cost.\n');
  assert.deepEqual(errors, []);
  assert.deepEqual(turns, [
    { speaker: 'HOST', text: 'Why now?', sectionStart: true },
    { speaker: 'EXPERT', text: 'Because of cost.', sectionStart: false },
  ]);
  assert.equal(wordCount(turns), 5);
});

test('rejects unknown lines, URLs, markdown and empty scripts', () => {
  assert.match(parseScript('NARRATOR: hi').errors[0], /line 1: expected/);
  assert.match(parseScript('HOST: see https://example.com').errors[0], /URL/);
  assert.match(parseScript('HOST: this is **bold**').errors[0], /markdown/);
  assert.match(parseScript('## Only a heading').errors[0], /no turns/);
});
