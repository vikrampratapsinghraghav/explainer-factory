import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeJsonFile } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FakeStillRenderer } from '../testing';
import { renderCover } from './renderCover';

const cover = { title: 'Your phone only listens', highlight: 'only listens', nodes: ['satellite'] };

describe('renderCover', () => {
  let dir: string;
  let renderer: FakeStillRenderer;
  const deps = () => ({ renderer, studioVersion: 'v1' });

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-cover-'));
    await writeJsonFile(join(dir, 'cover.json'), cover);
    renderer = new FakeStillRenderer();
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('renders cover.png from cover.json and records a hash', async () => {
    const result = await renderCover(dir, deps());
    expect(result).toEqual({ skipped: false, outFile: join(dir, 'cover.png') });
    expect(renderer.calls[0]?.compositionId).toBe('Cover');
    expect(renderer.calls[0]?.props).toEqual(cover);
    expect(await readFile(join(dir, 'cover.png'), 'utf8')).toBe('png');
    expect(JSON.parse(await readFile(join(dir, 'cover-render.json'), 'utf8')).hash).toMatch(
      /^[0-9a-f]{64}$/,
    );
  });

  it('skips when cover.json and the studio are unchanged', async () => {
    await renderCover(dir, deps());
    expect(await renderCover(dir, deps())).toEqual({
      skipped: true,
      outFile: join(dir, 'cover.png'),
    });
    expect(renderer.calls).toHaveLength(1);
  });

  it('renders again when cover.json, the studio or --force changes', async () => {
    await renderCover(dir, deps());
    await writeJsonFile(join(dir, 'cover.json'), { ...cover, title: 'Your GPS only listens' });
    await renderCover(dir, deps());
    await renderCover(dir, { ...deps(), studioVersion: 'v2' });
    await renderCover(dir, { ...deps(), studioVersion: 'v2', force: true });
    expect(renderer.calls).toHaveLength(4);
  });

  it('names the file when cover.json is missing or invalid', async () => {
    await rm(join(dir, 'cover.json'));
    await expect(renderCover(dir, deps())).rejects.toThrow('cover.json');
    await writeJsonFile(join(dir, 'cover.json'), { ...cover, nodes: [] });
    await expect(renderCover(dir, deps())).rejects.toThrow('cover.json');
  });
});
