import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type Cover, CoverSchema, EPISODE_FILES } from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { z } from 'zod';
import type { StillRenderer } from '../ports/stillRenderer';
import { exists, renderAtomically } from './files';

export interface RenderCoverDeps {
  renderer: StillRenderer;
  /** Changes whenever the studio code changes, so covers are re-rendered with the new look. */
  studioVersion: string;
  force?: boolean;
}

export interface RenderCoverResult {
  skipped: boolean;
  outFile: string;
}

const CoverRecordSchema = z.object({ hash: z.string(), renderedAt: z.string() });

/** episodes/<id>/cover.json → cover.png. Skipped when cover.json and the studio are unchanged. */
export async function renderCover(
  episodeDir: string,
  deps: RenderCoverDeps,
): Promise<RenderCoverResult> {
  const file = (name: string) => join(episodeDir, name);
  const outFile = file(EPISODE_FILES.coverImage);
  const cover = await readCover(episodeDir);
  const hash = createHash('sha256')
    .update(deps.studioVersion)
    .update(await readFile(file(EPISODE_FILES.cover)))
    .digest('hex');
  if (!deps.force && (await exists(outFile)) && (await previousHash(episodeDir)) === hash) {
    return { skipped: true, outFile };
  }
  await renderAtomically(deps.renderer, 'Cover', cover, outFile);
  await writeJsonFile(file(EPISODE_FILES.coverRender), {
    hash,
    renderedAt: new Date().toISOString(),
  });
  return { skipped: false, outFile };
}

export async function readCover(episodeDir: string): Promise<Cover> {
  const path = join(episodeDir, EPISODE_FILES.cover);
  if (!(await exists(path))) throw new Error(`${path} not found — write the cover.json first`);
  return readJsonFile(path, CoverSchema);
}

async function previousHash(episodeDir: string): Promise<string | undefined> {
  const path = join(episodeDir, EPISODE_FILES.coverRender);
  if (!(await exists(path))) return undefined;
  return (await readJsonFile(path, CoverRecordSchema)).hash;
}
