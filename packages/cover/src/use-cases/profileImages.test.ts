import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeJsonFile } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FakeStillRenderer } from '../testing';
import { exportBrand, HIGHLIGHTS, renderCoverGrid } from './profileImages';

const cover = (title: string) => ({ title, nodes: ['phone'] });

describe('profile images', () => {
  let root: string;
  let episodes: string;
  let renderer: FakeStillRenderer;

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'ef-profile-'));
    episodes = join(root, 'episodes');
    await writeJsonFile(
      join(episodes, '2026-12-08-older', 'cover.json'),
      cover('The older one here'),
    );
    await writeJsonFile(
      join(episodes, '2026-12-09-newer', 'cover.json'),
      cover('The newer one here'),
    );
    await mkdir(join(episodes, '2026-12-07-no-cover'), { recursive: true });
    renderer = new FakeStillRenderer();
  });
  afterEach(() => rm(root, { recursive: true, force: true }));

  it('renders every cover into covers-grid.png, newest first like the profile', async () => {
    const result = await renderCoverGrid(episodes, { renderer });
    expect(result).toEqual({ outFile: join(episodes, 'covers-grid.png'), count: 2 });
    expect(renderer.calls[0]?.compositionId).toBe('CoverGrid');
    expect(renderer.calls[0]?.props).toEqual({
      covers: [cover('The newer one here'), cover('The older one here')],
    });
  });

  it('fails clearly when no episode has a cover.json', async () => {
    await expect(renderCoverGrid(join(root, 'empty'), { renderer })).rejects.toThrow(
      'no cover.json',
    );
  });

  it('exports the profile picture, one cover per highlight and the profile preview', async () => {
    const brand = join(root, 'brand');
    const files = await exportBrand(brand, episodes, { renderer });
    expect(files).toEqual([
      join(brand, 'profile-picture.png'),
      ...HIGHLIGHTS.map((h) => join(brand, h.file)),
      join(brand, 'preview.png'),
    ]);
    expect(HIGHLIGHTS.map((h) => h.label)).toEqual(['Episodes', 'How it works', 'Sources', 'Next']);
    const ids = renderer.calls.map((c) => c.compositionId);
    expect(ids).toEqual([
      'BrandAvatar',
      ...HIGHLIGHTS.map(() => 'HighlightCover'),
      'ProfilePreview',
    ]);
    expect(renderer.calls.at(-1)?.props).toMatchObject({
      covers: [cover('The newer one here'), cover('The older one here')],
      highlights: HIGHLIGHTS.map(({ label, kind }) => ({ label, kind })),
    });
  });
});
