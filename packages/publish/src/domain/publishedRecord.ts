import { basename, dirname } from 'node:path';
import { z } from 'zod';

/** One line of the publisher's `posts.jsonl` log; only the fields the record needs. */
export const PostRowSchema = z.object({
  status: z.string(),
  account: z.string(),
  platform: z.string(),
  username: z.string().optional(),
  file: z.string(),
  mediaId: z.string().optional(),
  permalink: z.string().optional(),
  time: z.string(),
});
export type PostRow = z.infer<typeof PostRowSchema>;

/** One post in `published.json`. */
export const PublishedEntrySchema = z.object({
  episodeId: z.string(),
  platform: z.string(),
  account: z.string(),
  username: z.string().optional(),
  mediaId: z.string(),
  permalink: z.string().optional(),
  publishedAt: z.string(),
});
export type PublishedEntry = z.infer<typeof PublishedEntrySchema>;

const EPISODE_ID = /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/;

/** `episodes/<id>/video.mp4` or a copy named `<id>.mp4`; null when the path names no episode. */
export function episodeIdFromPath(file: string): string | null {
  const name = basename(file, '.mp4');
  const candidate = name === 'video' ? basename(dirname(file)) : name;
  return EPISODE_ID.test(candidate) ? candidate : null;
}

/** Every successful post, once per media id, oldest first. */
export function buildPublishedRecord(rows: PostRow[]): PublishedEntry[] {
  const byMedia = new Map<string, PublishedEntry>();
  for (const row of rows) {
    if (row.status !== 'published' || row.mediaId === undefined || byMedia.has(row.mediaId))
      continue;
    byMedia.set(row.mediaId, {
      episodeId: episodeIdFromPath(row.file) ?? 'unknown',
      platform: row.platform,
      account: row.account,
      ...(row.username === undefined ? {} : { username: row.username }),
      mediaId: row.mediaId,
      ...(row.permalink === undefined ? {} : { permalink: row.permalink }),
      publishedAt: row.time,
    });
  }
  return [...byMedia.values()].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
}

/** Union by media id (the log's version wins), oldest first. */
export function mergePublished(
  existing: PublishedEntry[],
  fromLog: PublishedEntry[],
): PublishedEntry[] {
  const byMedia = new Map(existing.map((e) => [e.mediaId, e]));
  for (const entry of fromLog) byMedia.set(entry.mediaId, entry);
  return [...byMedia.values()].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
}
