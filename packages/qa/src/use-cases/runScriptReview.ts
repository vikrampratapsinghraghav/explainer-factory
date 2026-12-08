import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { EPISODE_FILES, ScriptSchema, StoryboardSchema, type Storyboard } from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { reviewScript, type ScriptReview } from '../domain/scriptReview';

/** Reviews episodes/<id>/script.json (+ storyboard.json if present) and writes qa/script-review.json. */
export async function runScriptReview(episodeDir: string): Promise<ScriptReview> {
  const script = await readJsonFile(join(episodeDir, EPISODE_FILES.script), ScriptSchema);
  const review = reviewScript(script, await readOptionalStoryboard(episodeDir));
  await writeJsonFile(join(episodeDir, EPISODE_FILES.qaDir, 'script-review.json'), review);
  return review;
}

async function readOptionalStoryboard(episodeDir: string): Promise<Storyboard | undefined> {
  const path = join(episodeDir, EPISODE_FILES.storyboard);
  const exists = await access(path).then(
    () => true,
    () => false,
  );
  return exists ? readJsonFile(path, StoryboardSchema) : undefined;
}
