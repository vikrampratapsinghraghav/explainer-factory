import { createHash } from 'node:crypto';
import { access, readFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
import {
  EPISODE_FILES,
  ScriptSchema,
  StoryboardSchema,
  TimingSchema,
  validateStoryboard,
} from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { z } from 'zod';
import type { Renderer } from '../ports/renderer';

export interface RenderEpisodeDeps {
  renderer: Renderer;
  /** Changes whenever the studio code changes, so videos are re-rendered with the new look. */
  studioVersion: string;
  force?: boolean;
}

export interface RenderEpisodeResult {
  skipped: boolean;
  outFile: string;
}

const RenderRecordSchema = z.object({ hash: z.string(), renderedAt: z.string() });

/**
 * episodes/<id>/{script,storyboard,timing}.json + voice.wav → video.mp4.
 * Idempotent: skipped when the inputs and the studio are unchanged since the last render.
 */
export async function renderEpisode(
  episodeDir: string,
  deps: RenderEpisodeDeps,
): Promise<RenderEpisodeResult> {
  const file = (name: string) => join(episodeDir, name);
  const outFile = file(EPISODE_FILES.video);
  const voicePath = file(EPISODE_FILES.voice);
  if (!(await exists(voicePath)))
    throw new Error(`${EPISODE_FILES.voice} not found — run pnpm voice make first`);

  const script = await readJsonFile(file(EPISODE_FILES.script), ScriptSchema);
  const timing = await readJsonFile(file(EPISODE_FILES.timing), TimingSchema);
  const storyboard = await readJsonFile(file(EPISODE_FILES.storyboard), StoryboardSchema);
  const problems = validateStoryboard(script, storyboard);
  if (problems.length > 0) {
    throw new Error(
      `${EPISODE_FILES.storyboard} has problems:\n${problems.map((p) => `  - ${p}`).join('\n')}`,
    );
  }

  const hash = await inputHash(
    [EPISODE_FILES.script, EPISODE_FILES.storyboard, EPISODE_FILES.timing, EPISODE_FILES.voice].map(
      file,
    ),
    deps.studioVersion,
  );
  if (
    !deps.force &&
    (await exists(outFile)) &&
    (await previousHash(file(EPISODE_FILES.render))) === hash
  ) {
    return { skipped: true, outFile };
  }

  const partial = file('video.partial.mp4');
  await deps.renderer.render({
    episodeDir,
    props: { script, timing, storyboard, audio: EPISODE_FILES.voice },
    outFile: partial,
  });
  await rename(partial, outFile);
  await writeJsonFile(file(EPISODE_FILES.render), { hash, renderedAt: new Date().toISOString() });
  return { skipped: false, outFile };
}

async function inputHash(paths: string[], studioVersion: string): Promise<string> {
  const hash = createHash('sha256').update(studioVersion);
  for (const path of paths) hash.update(await readFile(path));
  return hash.digest('hex');
}

async function previousHash(path: string): Promise<string | undefined> {
  if (!(await exists(path))) return undefined;
  return (await readJsonFile(path, RenderRecordSchema)).hash;
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}
