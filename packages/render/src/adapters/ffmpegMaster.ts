import type { RunProcess } from '@ef/core/node';

/** Instagram-friendly loudness: -14 LUFS integrated, true peak below -1.5 dB. */
const LOUDNORM = 'loudnorm=I=-14:TP=-1.5:LRA=11';
const TIMEOUT_MS = 5 * 60_000;

export type Master = (inFile: string, outFile: string) => Promise<void>;

/** Re-encodes only the audio, normalised for social platforms; the video stream is copied untouched and the file is made faststart. */
export function createFfmpegMaster(run: RunProcess): Master {
  return async (inFile, outFile) => {
    const args = [
      '-y',
      '-i',
      inFile,
      '-c:v',
      'copy',
      '-af',
      LOUDNORM,
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-ar',
      '48000',
      // Index (moov atom) at the front: Instagram rejects uploads without it.
      '-movflags',
      '+faststart',
      outFile,
    ];
    const result = await run('ffmpeg', args, { cwd: '.', stdin: '', timeoutMs: TIMEOUT_MS });
    if (result.code !== 0)
      throw new Error(`mastering failed: ${result.stderr.trim().split('\n').at(-1) ?? ''}`);
  };
}
