// Validates Podcast/. The routine runs this before pushing: npm run podcast:check
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadAudio, loadEpisodes } from '../../src/lib/episodes.ts';
import { parseScript, wordCount } from './script.ts';

export const MIN_WORDS = 2200;
export const MAX_WORDS = 3100;
export const MAX_TURN_CHARS = 2000;
const TOPIC_SECTIONS = ['## Warteschlange', '## Vorschläge', '## Zurückgestellt'];

export function checkPodcast(root = process.cwd()): string[] {
  const errors: string[] = [];

  let episodes;
  try {
    episodes = loadEpisodes(root);
  } catch (e) {
    return [`Podcast/episodes.json: ${(e as Error).message}`];
  }

  const ids = new Set<string>();
  for (const episode of episodes) {
    const fail = (message: string) => errors.push(`${episode.id}: ${message}`);
    if (ids.has(episode.id)) fail('duplicate id');
    ids.add(episode.id);
    if (!episode.id.startsWith(`${episode.date}-`)) fail(`id does not start with date ${episode.date}`);

    const expected = `Podcast/scripts/${episode.id}.md`;
    if (episode.script !== expected) { fail(`script must be "${expected}"`); continue; }
    if (!existsSync(join(root, expected))) { fail('script file missing'); continue; }

    const { turns, errors: parseErrors } = parseScript(readFileSync(join(root, expected), 'utf-8'));
    parseErrors.forEach(fail);
    const words = wordCount(turns);
    if (words < MIN_WORDS || words > MAX_WORDS) fail(`${words} words, expected ${MIN_WORDS}-${MAX_WORDS}`);
    if (turns.some((t) => t.text.length > MAX_TURN_CHARS)) fail(`a turn is longer than ${MAX_TURN_CHARS} characters`);
  }

  const audioDir = join(root, 'Podcast', 'audio');
  for (const file of existsSync(audioDir) ? readdirSync(audioDir).filter((f) => f.endsWith('.json')) : []) {
    const id = file.slice(0, -'.json'.length);
    if (!ids.has(id)) errors.push(`Podcast/audio/${file}: no episode with this id`);
    try {
      loadAudio(id, root);
    } catch (e) {
      errors.push(`Podcast/audio/${file}: ${(e as Error).message}`);
    }
  }

  const topics = join(root, 'Podcast', 'topics.md');
  const text = existsSync(topics) ? readFileSync(topics, 'utf-8') : '';
  for (const section of TOPIC_SECTIONS) {
    if (!text.includes(section)) errors.push(`Podcast/topics.md: section "${section}" missing`);
  }

  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const errors = checkPodcast();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('Podcast OK');
}
