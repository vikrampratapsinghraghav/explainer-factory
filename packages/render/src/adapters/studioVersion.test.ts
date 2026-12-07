import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hashSources } from './studioVersion';

describe('hashSources', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-hash-'));
    await mkdir(join(dir, 'src', 'kit'), { recursive: true });
    await writeFile(join(dir, 'src', 'kit', 'Node.tsx'), 'a');
    await writeFile(join(dir, 'remotion.config.ts'), 'config');
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('changes when any source file changes and is stable otherwise', async () => {
    const sources = [join(dir, 'src'), join(dir, 'remotion.config.ts')];
    const first = await hashSources(sources);
    expect(await hashSources(sources)).toBe(first);
    await writeFile(join(dir, 'src', 'kit', 'Node.tsx'), 'b');
    expect(await hashSources(sources)).not.toBe(first);
  });

  it('covers single files such as the render adapter and config', async () => {
    const sources = [join(dir, 'src'), join(dir, 'remotion.config.ts')];
    const first = await hashSources(sources);
    await writeFile(join(dir, 'remotion.config.ts'), 'config v2');
    expect(await hashSources(sources)).not.toBe(first);
  });

  it('ignores tests and dot-files, which never change the video', async () => {
    const sources = [join(dir, 'src')];
    const first = await hashSources(sources);
    await writeFile(join(dir, 'src', 'kit', 'Node.test.ts'), 'test');
    await writeFile(join(dir, 'src', '.DS_Store'), 'x');
    expect(await hashSources(sources)).toBe(first);
  });
});
