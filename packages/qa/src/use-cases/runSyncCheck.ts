import { join } from 'node:path';
import { clipDurationMs, readWavFile, speechSegments } from '@ef/audio';
import { EPISODE_FILES, TimingSchema } from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { checkSync, DEFAULT_SYNC_TOLERANCE_MS, type SyncReport } from '../domain/syncCheck';

/** Checks episodes/<id>/voice.wav against timing.json and writes qa/sync.json. */
export async function runSyncCheck(
  episodeDir: string,
  toleranceMs = DEFAULT_SYNC_TOLERANCE_MS,
): Promise<SyncReport> {
  const timing = await readJsonFile(join(episodeDir, EPISODE_FILES.timing), TimingSchema);
  const voice = await readWavFile(join(episodeDir, EPISODE_FILES.voice));
  const report = checkSync(timing, speechSegments(voice), toleranceMs);

  // A stale voice.wav (regenerated without timing, or the reverse) must not pass.
  const lengthDriftMs = Math.abs(clipDurationMs(voice) - timing.durationMs);
  if (voice.sampleRate !== timing.sampleRate) {
    report.errors.push(
      `voice.wav is ${voice.sampleRate} Hz but timing.json says ${timing.sampleRate} Hz`,
    );
  }
  if (lengthDriftMs > toleranceMs) {
    report.errors.push(
      `voice.wav length differs from timing.json by ${Math.round(lengthDriftMs)} ms`,
    );
  }
  report.pass = report.errors.length === 0;

  await writeJsonFile(join(episodeDir, EPISODE_FILES.qaDir, 'sync.json'), report);
  return report;
}
