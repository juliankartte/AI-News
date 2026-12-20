// Shared by the Astro build and the scripts in scripts/podcast (run directly by Node).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AudioSchema, EpisodesSchema, type Audio, type Episode } from './episodeSchema.ts';

export type PublishedEpisode = Episode & { audio: Audio };

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf-8'));

export const audioPath = (id: string, root = process.cwd()) => join(root, 'Podcast', 'audio', `${id}.json`);

/** Throws on a malformed episodes.json: a broken feed must not be deployed silently. */
export function loadEpisodes(root = process.cwd()): Episode[] {
  const path = join(root, 'Podcast', 'episodes.json');
  return existsSync(path) ? EpisodesSchema.parse(readJson(path)) : [];
}

export function loadAudio(id: string, root = process.cwd()): Audio | null {
  const path = audioPath(id, root);
  return existsSync(path) ? AudioSchema.parse(readJson(path)) : null;
}

/** Episodes that have audio, newest first. */
export function publishedEpisodes(root = process.cwd()): PublishedEpisode[] {
  return loadEpisodes(root)
    .flatMap((episode) => {
      const audio = loadAudio(episode.id, root);
      return audio ? [{ ...episode, audio }] : [];
    })
    .sort((a, b) => b.audio.createdAt.localeCompare(a.audio.createdAt));
}

/** Episodes still waiting for the GitHub Action, oldest first. */
export function pendingEpisodes(root = process.cwd()): Episode[] {
  return loadEpisodes(root).filter((episode) => !existsSync(audioPath(episode.id, root)));
}
