import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { syncPublished } from './syncPublished';

describe('syncPublished', () => {
  it('writes the record from the log, skipping blank lines', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pub-'));
    const log = join(dir, 'posts.jsonl');
    const row = {
      status: 'published',
      account: 'techsimply',
      platform: 'instagram',
      file: '/q/2026-12-09-ocean-cables.mp4',
      mediaId: 'm1',
      time: '2026-12-08T11:33:27.194Z',
    };
    await writeFile(log, `${JSON.stringify(row)}\n\n`);
    const out = join(dir, 'published.json');

    const record = await syncPublished(log, out);

    expect(record).toHaveLength(1);
    expect(JSON.parse(await readFile(out, 'utf8'))).toEqual(record);
  });

  it('names the line when the log has a bad row', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'pub-'));
    const log = join(dir, 'posts.jsonl');
    await writeFile(log, '{"status":"published"}\n');
    await expect(syncPublished(log, join(dir, 'out.json'))).rejects.toThrow(/line 1/);
  });
});
