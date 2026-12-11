import { access } from 'node:fs/promises';
import { join } from 'node:path';
import type { z } from 'zod';
import { CoverSchema, EPISODE_FILES, ScriptSchema, StoryboardSchema } from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { reviewScript, type ScriptReview } from '../domain/scriptReview';

/**
 * Reviews episodes/<id>/script.json (+ storyboard.json if present) and writes qa/script-review.json.
 * A cover.json that is present must be valid too, so a bad cover fails here, not in the render job.
 */
export async function runScriptReview(episodeDir: string): Promise<ScriptReview> {
  const script = await readJsonFile(join(episodeDir, EPISODE_FILES.script), ScriptSchema);
  const storyboard = await readOptional(
    join(episodeDir, EPISODE_FILES.storyboard),
    StoryboardSchema,
  );
  await readOptional(join(episodeDir, EPISODE_FILES.cover), CoverSchema);
  const review = reviewScript(script, storyboard);
  await writeJsonFile(join(episodeDir, EPISODE_FILES.qaDir, 'script-review.json'), review);
  return review;
}

async function readOptional<T extends z.ZodType>(path: string, schema: T) {
  const exists = await access(path).then(
    () => true,
    () => false,
  );
  return exists ? readJsonFile(path, schema) : undefined;
}
