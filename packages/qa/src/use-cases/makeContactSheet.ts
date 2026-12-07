import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { EPISODE_FILES } from '@ef/core';
import type { RunProcess } from '@ef/core/node';

export interface ContactSheetDeps {
  run: RunProcess;
  everySeconds?: number;
}

const COLUMNS = 6;
const THUMB_WIDTH = 270;
const TIMEOUT_MS = 120_000;

/** One frame every few seconds of video.mp4, tiled into qa/sheet.png for a fast visual review. */
export async function makeContactSheet(
  episodeDir: string,
  { run, everySeconds = 2 }: ContactSheetDeps,
): Promise<string> {
  const video = join(episodeDir, EPISODE_FILES.video);
  try {
    await access(video);
  } catch {
    throw new Error(`${EPISODE_FILES.video} not found — run pnpm render first`);
  }

  const probe = await run(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', video],
    {
      cwd: episodeDir,
      stdin: '',
      timeoutMs: TIMEOUT_MS,
    },
  );
  const duration = Number.parseFloat(probe.stdout);
  if (probe.code !== 0 || !Number.isFinite(duration))
    throw new Error(`ffprobe failed: ${probe.stderr.trim()}`);

  const rows = Math.max(1, Math.ceil(Math.ceil(duration / everySeconds) / COLUMNS));
  const out = join(episodeDir, EPISODE_FILES.qaDir, 'sheet.png');
  await mkdir(join(episodeDir, EPISODE_FILES.qaDir), { recursive: true });
  const filter = `fps=1/${everySeconds},scale=${THUMB_WIDTH}:-1,tile=${COLUMNS}x${rows}`;
  const result = await run('ffmpeg', ['-y', '-i', video, '-vf', filter, '-frames:v', '1', out], {
    cwd: episodeDir,
    stdin: '',
    timeoutMs: TIMEOUT_MS,
  });
  if (result.code !== 0)
    throw new Error(`ffmpeg failed: ${result.stderr.trim().split('\n').at(-1) ?? ''}`);
  return out;
}
