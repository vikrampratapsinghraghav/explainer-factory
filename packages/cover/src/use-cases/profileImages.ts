import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { type Cover, EPISODE_FILES, type NodeKind } from '@ef/core';
import type { StillRenderer } from '../ports/stillRenderer';
import { exists, renderAtomically } from './files';
import { readCover } from './renderCover';

/** Story-highlight covers, in the order they sit on the profile. */
export const HIGHLIGHTS: { label: string; kind: NodeKind; file: string }[] = [
  { label: 'Episodes', kind: 'phone', file: 'highlight-episodes.png' },
  { label: 'How it works', kind: 'ai-chip', file: 'highlight-how-it-works.png' },
  { label: 'Sources', kind: 'browser', file: 'highlight-sources.png' },
  { label: 'Next', kind: 'push-service', file: 'highlight-next.png' },
];

const GRID_FILE = 'covers-grid.png';

/** Every episodes/<id>/cover.json, newest episode first (the order the profile grid shows). */
async function readAllCovers(episodesDir: string): Promise<Cover[]> {
  const entries = (await exists(episodesDir))
    ? await readdir(episodesDir, { withFileTypes: true })
    : [];
  const ids = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()
    .reverse();
  const covers: Cover[] = [];
  for (const id of ids) {
    const dir = join(episodesDir, id);
    if (await exists(join(dir, EPISODE_FILES.cover))) covers.push(await readCover(dir));
  }
  if (covers.length === 0) throw new Error(`no cover.json found in ${episodesDir}/*/`);
  return covers;
}

/** episodes/covers-grid.png: all covers, 3 across, cropped to 4:5 like the profile grid. */
export async function renderCoverGrid(
  episodesDir: string,
  deps: { renderer: StillRenderer },
): Promise<{ outFile: string; count: number }> {
  const covers = await readAllCovers(episodesDir);
  const outFile = join(episodesDir, GRID_FILE);
  await renderAtomically(deps.renderer, 'CoverGrid', { covers }, outFile);
  return { outFile, count: covers.length };
}

/** brand/instagram: profile picture, highlight covers and preview.png (the whole profile with the grid). */
export async function exportBrand(
  brandDir: string,
  episodesDir: string,
  deps: { renderer: StillRenderer },
): Promise<string[]> {
  const covers = await readAllCovers(episodesDir);
  await mkdir(brandDir, { recursive: true });
  const stills: [string, Record<string, unknown>, string][] = [
    ['BrandAvatar', {}, 'profile-picture.png'],
    ...HIGHLIGHTS.map(({ kind, file }): [string, Record<string, unknown>, string] => [
      'HighlightCover',
      { kind },
      file,
    ]),
    [
      'ProfilePreview',
      { covers, highlights: HIGHLIGHTS.map(({ label, kind }) => ({ label, kind })) },
      'preview.png',
    ],
  ];
  const files: string[] = [];
  for (const [compositionId, props, file] of stills) {
    const outFile = join(brandDir, file);
    await renderAtomically(deps.renderer, compositionId, props, outFile);
    files.push(outFile);
  }
  return files;
}
