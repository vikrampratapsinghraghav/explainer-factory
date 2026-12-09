import { describe, expect, it, vi } from 'vitest';
import type { RunProcess } from '@ef/core/node';
import { createFfmpegMaster } from './ffmpegMaster';

describe('createFfmpegMaster', () => {
  it('normalises loudness to -14 LUFS for Instagram and keeps the video as is', async () => {
    const run = vi.fn<RunProcess>().mockResolvedValue({ code: 0, stdout: '', stderr: '' });
    await createFfmpegMaster(run)('/ep/in.mp4', '/ep/out.mp4');
    const [command, args] = run.mock.calls[0]!;
    expect(command).toBe('ffmpeg');
    expect(args).toEqual([
      '-y',
      '-i',
      '/ep/in.mp4',
      '-c:v',
      'copy',
      '-af',
      'loudnorm=I=-14:TP=-1.5:LRA=11',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      '/ep/out.mp4',
    ]);
  });

  it('puts the moov atom first, as Instagram requires (publisher refuses the file otherwise)', async () => {
    const run = vi.fn<RunProcess>().mockResolvedValue({ code: 0, stdout: '', stderr: '' });
    await createFfmpegMaster(run)('/ep/in.mp4', '/ep/out.mp4');
    const args = run.mock.calls[0]![1];
    expect(args.slice(-3)).toEqual(['-movflags', '+faststart', '/ep/out.mp4']);
  });

  it('reports ffmpeg errors', async () => {
    const run = vi.fn<RunProcess>().mockResolvedValue({ code: 1, stdout: '', stderr: 'boom\n' });
    await expect(createFfmpegMaster(run)('/a', '/b')).rejects.toThrow('mastering failed: boom');
  });
});
