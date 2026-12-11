import { access, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { EPISODE_FILES } from '@ef/core';
import type { RunProcess } from '@ef/core/node';

export interface ComparisonDeps {
  run: RunProcess;
}

const NEW_STYLE_VIDEO = 'video.circuit2.mp4';
const TIMEOUT_MS = 300_000;
const SHEET = { everySeconds: 3, columns: 4, width: 540 };

/** Today's video (left) and the Circuit 2.0 render (right) in one clip, plus a sheet of both, for review. */
export async function makeComparison(
  episodeDir: string,
  { run }: ComparisonDeps,
): Promise<{ video: string; sheet: string }> {
  const left = join(episodeDir, EPISODE_FILES.video);
  const right = join(episodeDir, NEW_STYLE_VIDEO);
  for (const [path, name] of [
    [left, EPISODE_FILES.video],
    [right, NEW_STYLE_VIDEO],
  ] as const) {
    try {
      await access(path);
    } catch {
      throw new Error(`${name} not found — render both styles first`);
    }
  }
  const qaDir = join(episodeDir, EPISODE_FILES.qaDir);
  await mkdir(qaDir, { recursive: true });
  const video = join(qaDir, 'side-by-side.mp4');
  const sheet = join(qaDir, 'side-by-side.png');
  const options = { cwd: episodeDir, stdin: '', timeoutMs: TIMEOUT_MS };
  const ffmpeg = async (args: string[]) => {
    const result = await run('ffmpeg', args, options);
    if (result.code !== 0)
      throw new Error(`ffmpeg failed: ${result.stderr.trim().split('\n').at(-1) ?? ''}`);
  };

  await ffmpeg([
    '-y',
    '-i',
    left,
    '-i',
    right,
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
    video,
  ]);

  const probe = await run(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', video],
    options,
  );
  const duration = Number.parseFloat(probe.stdout);
  if (probe.code !== 0 || !Number.isFinite(duration))
    throw new Error(`ffprobe failed: ${probe.stderr.trim()}`);
  const rows = Math.max(1, Math.ceil(Math.ceil(duration / SHEET.everySeconds) / SHEET.columns));
  const filter = `fps=1/${SHEET.everySeconds},scale=${SHEET.width}:-1,tile=${SHEET.columns}x${rows}`;
  await ffmpeg(['-y', '-i', video, '-vf', filter, '-frames:v', '1', sheet]);
  return { video, sheet };
}
