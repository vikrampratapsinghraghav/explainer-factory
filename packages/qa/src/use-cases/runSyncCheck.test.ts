import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeWavFile } from '@ef/audio';
import { makeClip } from '@ef/audio/testing';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { runSyncCheck } from './runSyncCheck';

// 150 ms lead, phrase A 600 ms (with a short 120 ms pause inside), 400 ms gap, phrase B 500 ms, 300 ms tail.
const voice = makeClip([
  { silenceMs: 150 },
  { toneMs: 300 },
  { silenceMs: 120 },
  { toneMs: 180 },
  { silenceMs: 400 },
  { toneMs: 500 },
  { silenceMs: 300 },
]);

const timingFor = (bStartMs: number) => ({
  sampleRate: voice.sampleRate,
  durationMs: 1950,
  phrases: [
    { id: 'a', caption: 'A', startMs: 150, endMs: 750 },
    { id: 'b', caption: 'B', startMs: bStartMs, endMs: 1650 },
  ],
});

describe('runSyncCheck', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-qa-'));
    await writeWavFile(join(dir, 'voice.wav'), voice);
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('passes for matching timing and writes qa/sync.json', async () => {
    await writeJsonFile(join(dir, 'timing.json'), timingFor(1150));
    const report = await runSyncCheck(dir);
    expect(report.pass).toBe(true);
    expect(report.maxDriftMs).toBeLessThanOrEqual(20);
    const saved = await readJsonFile(join(dir, 'qa/sync.json'), z.object({ pass: z.boolean() }));
    expect(saved.pass).toBe(true);
  });

  it('fails when voice.wav is longer than timing.json says (stale files)', async () => {
    await writeJsonFile(join(dir, 'timing.json'), { ...timingFor(1150), durationMs: 1700 });
    const report = await runSyncCheck(dir);
    expect(report.pass).toBe(false);
    expect(report.errors).toContain('voice.wav length differs from timing.json by 250 ms');
  });

  it('fails when captions are 80 ms early', async () => {
    await writeJsonFile(join(dir, 'timing.json'), timingFor(1070));
    const report = await runSyncCheck(dir);
    expect(report.pass).toBe(false);
    expect(report.errors[0]).toContain('phrase "b"');
  });
});
