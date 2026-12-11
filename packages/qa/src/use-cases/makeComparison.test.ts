import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { RunProcess } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeComparison } from './makeComparison';

const fakeRun = (code = 0) =>
  vi.fn<RunProcess>(async (command) =>
    command === 'ffprobe'
      ? { code: 0, stdout: '58.4\n', stderr: '' }
      : { code, stdout: '', stderr: code ? 'boom' : '' },
  );

describe('makeComparison', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-compare-'));
    await writeFile(join(dir, 'video.mp4'), 'a');
    await writeFile(join(dir, 'video.circuit2.mp4'), 'b');
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('puts the two styles side by side at 540×960 with Circuit 2.0 sound, plus a sheet', async () => {
    const run = fakeRun();
    const out = await makeComparison(dir, { run });
    expect(out).toEqual({
      video: join(dir, 'qa', 'side-by-side.mp4'),
      sheet: join(dir, 'qa', 'side-by-side.png'),
    });
    const [command, args] = run.mock.calls[0] ?? [];
    expect(command).toBe('ffmpeg');
    expect(args).toEqual([
      '-y',
      '-i',
      join(dir, 'video.mp4'),
      '-i',
      join(dir, 'video.circuit2.mp4'),
      '-filter_complex',
      '[0:v]scale=540:960,setsar=1[l];[1:v]scale=540:960,setsar=1[r];[l][r]hstack=inputs=2[v]',
      '-map',
      '[v]',
      '-map',
      '1:a?',
      '-c:v',
      'libx264',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-shortest',
      out.video,
    ]);
    const sheetCall = run.mock.calls.find(([c, a]) => c === 'ffmpeg' && a.includes(out.sheet));
    expect(sheetCall?.[1]).toContain('fps=1/3,scale=540:-1,tile=4x5');
  });

  it('names the missing video', async () => {
    await rm(join(dir, 'video.circuit2.mp4'));
    await expect(makeComparison(dir, { run: fakeRun() })).rejects.toThrow(
      'video.circuit2.mp4 not found',
    );
  });

  it('reports an ffmpeg failure', async () => {
    await expect(makeComparison(dir, { run: fakeRun(1) })).rejects.toThrow('ffmpeg failed: boom');
  });
});
