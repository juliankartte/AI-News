import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from './script.ts';
import { DISCLOSURE, VOICES, buildSsml, chunkTurns } from './ssml.ts';
import { synthesizePcm } from './synthesize.ts';

const turn = (text: string, speaker: Turn['speaker'] = 'HOST', sectionStart = false): Turn => ({ speaker, text, sectionStart });

test('chunks by characters and turns without splitting or reordering turns', () => {
  const turns = Array.from({ length: 10 }, (_, i) => turn(`${i}`.repeat(30)));
  const byChars = chunkTurns(turns, 100, 40);
  assert.deepEqual(byChars.map((c) => c.length), [3, 3, 3, 1]);
  assert.deepEqual(byChars.flat(), turns);
  assert.deepEqual(chunkTurns(turns, 10_000, 4).map((c) => c.length), [4, 4, 2]);
  assert.equal(chunkTurns([turn('x'.repeat(500))], 100).length, 1);
});

test('escapes XML and picks the voice per speaker', () => {
  const ssml = buildSsml([turn('a < b & "c"'), turn('yes', 'EXPERT', true)]);
  assert.match(ssml, /a &lt; b &amp; &quot;c&quot;/);
  assert.ok(ssml.includes(`<voice name="${VOICES.HOST}">`));
  assert.ok(ssml.includes(`<voice name="${VOICES.EXPERT}"><break time="700ms"/>yes`));
});

test('starts with the AI disclosure, retries on 429 and joins chunks in order', async () => {
  const bodies: string[] = [];
  const statuses = [429, 200, 200];
  const fetchFn = (async (_url: unknown, init: RequestInit) => {
    bodies.push(String(init.body));
    const status = statuses.shift()!;
    return new Response(status === 200 ? `part${statuses.length}` : null, { status });
  }) as typeof fetch;

  const pcm = await synthesizePcm([turn('x'.repeat(80), 'EXPERT')], {
    key: 'k', region: 'r', maxChars: 90, fetchFn, sleep: async () => {},
  });

  assert.equal(pcm.toString(), 'part1part0');
  assert.equal(bodies.length, 3);
  assert.ok(bodies[0].includes(DISCLOSURE.text));
  assert.equal(bodies[0], bodies[1]);
});
