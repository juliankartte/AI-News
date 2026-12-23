import { z } from 'zod';

/** One entry of Podcast/episodes.json. Written only by the podcast routine. */
export const EpisodeSchema = z.strictObject({
  id: z.string().regex(/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/),
  date: z.iso.date(),
  title: z.string().min(1),
  topic: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string().min(1)),
  sources: z.array(z.strictObject({ label: z.string().min(1), url: z.url({ protocol: /^https?$/ }) })).min(2),
  script: z.string().regex(/^Podcast\/scripts\/[a-z0-9-]+\.md$/),
});

export const EpisodesSchema = z.array(EpisodeSchema);

/** Podcast/audio/<id>.json. Written only by the GitHub Action. */
export const AudioSchema = z.strictObject({
  url: z.url({ protocol: /^https$/ }),
  bytes: z.number().int().positive(),
  durationSeconds: z.number().int().positive(),
  createdAt: z.iso.datetime(),
});

export type Episode = z.infer<typeof EpisodeSchema>;
export type Audio = z.infer<typeof AudioSchema>;
