import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hashDirectory } from './studioVersion';

describe('hashDirectory', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-hash-'));
    await mkdir(join(dir, 'kit'));
    await writeFile(join(dir, 'kit', 'Node.tsx'), 'a');
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('changes when any file changes and is stable otherwise', async () => {
    const first = await hashDirectory(dir);
    expect(await hashDirectory(dir)).toBe(first);
    await writeFile(join(dir, 'kit', 'Node.tsx'), 'b');
    expect(await hashDirectory(dir)).not.toBe(first);
  });
});
