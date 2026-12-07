import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { RunProcess } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeContactSheet } from './makeContactSheet';

function fakeRun(durationSeconds: string, ffmpegCode = 0) {
  return vi.fn<RunProcess>(async (command) =>
    command === 'ffprobe'
      ? { code: 0, stdout: `${durationSeconds}\n`, stderr: '' }
      : { code: ffmpegCode, stdout: '', stderr: ffmpegCode ? 'bad filter' : '' },
  );
}

describe('makeContactSheet', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-sheet-'));
    await writeFile(join(dir, 'video.mp4'), 'mp4');
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('tiles one frame every 2 s, 6 per row, into qa/sheet.png', async () => {
    const run = fakeRun('60.0');
    const out = await makeContactSheet(dir, { run });
    expect(out).toBe(join(dir, 'qa', 'sheet.png'));
    const [command, args] = run.mock.calls[1]!;
    expect(command).toBe('ffmpeg');
    expect(args).toEqual([
      '-y',
      '-i',
      join(dir, 'video.mp4'),
      '-vf',
      'fps=1/2,scale=270:-1,tile=6x5',
      '-frames:v',
      '1',
      out,
    ]);
  });

  it('rounds the row count up for a partial last row', async () => {
    const run = fakeRun('61.5');
    await makeContactSheet(dir, { run });
    expect(run.mock.calls[1]![1]).toContain('fps=1/2,scale=270:-1,tile=6x6');
  });

  it('asks for a render first when video.mp4 is missing', async () => {
    await rm(join(dir, 'video.mp4'));
    await expect(makeContactSheet(dir, { run: fakeRun('1') })).rejects.toThrow(
      'video.mp4 not found — run pnpm render first',
    );
  });

  it('surfaces ffmpeg errors', async () => {
    await expect(makeContactSheet(dir, { run: fakeRun('10', 1) })).rejects.toThrow(
      'ffmpeg failed: bad filter',
    );
  });
});
