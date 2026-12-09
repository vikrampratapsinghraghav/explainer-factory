import { join } from 'node:path';
import { z } from 'zod';
import { pickNextEpisode, readyIds } from '../domain/nextEpisode';
import { slotDecision } from '../domain/postingSlot';
import { gateEpisode } from '../domain/qaGate';

/** Reads a text file; undefined when it does not exist. */
export type ReadText = (path: string) => Promise<string | undefined>;

const ReleasesSchema = z.array(z.object({ tagName: z.string(), isDraft: z.boolean() }));
const PublishedSchema = z.array(
  z.object({ episodeId: z.string(), platform: z.string(), publishedAt: z.string() }),
);

export type NextPost = { post: true; episodeId: string } | { post: false; reason: string };

export interface NextPostInput {
  releasesPath: string;
  publishedPath: string;
  now: Date;
  ignoreSlot: boolean;
}

async function readJson<T extends z.ZodType>(path: string, schema: T, read: ReadText) {
  const text = await read(path);
  if (text === undefined) throw new Error(`${path} not found`);
  const parsed = schema.safeParse(JSON.parse(text));
  if (!parsed.success) throw new Error(`${path} is invalid: ${parsed.error.message}`);
  return parsed.data as z.infer<T>;
}

/** Which episode the post job should publish now, or why it should wait. */
export async function decideNextPost(input: NextPostInput, read: ReadText): Promise<NextPost> {
  const releases = await readJson(input.releasesPath, ReleasesSchema, read);
  const published = await readJson(input.publishedPath, PublishedSchema, read);
  const episodeId = pickNextEpisode(readyIds(releases), published);
  if (episodeId === null) return { post: false, reason: 'no ready episode left to post' };
  if (!input.ignoreSlot) {
    const slot = slotDecision(published, input.now);
    if (!slot.ok) return { post: false, reason: slot.reason };
  }
  return { post: true, episodeId };
}

async function readReport(path: string, read: ReadText): Promise<unknown> {
  const text = await read(path);
  try {
    return text === undefined ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Problems that block posting the episode in `episodeDir`; empty means it may post. */
export async function checkEpisodeGate(episodeDir: string, read: ReadText): Promise<string[]> {
  const [sync, review] = await Promise.all([
    readReport(join(episodeDir, 'qa', 'sync.json'), read),
    readReport(join(episodeDir, 'qa', 'script-review.json'), read),
  ]);
  return gateEpisode(sync, review);
}
