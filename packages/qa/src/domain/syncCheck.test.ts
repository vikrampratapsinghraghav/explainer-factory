import type { Timing } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { checkSync } from './syncCheck';

const timing: Timing = {
  sampleRate: 22050,
  durationMs: 3000,
  phrases: [
    { id: 'a', caption: 'A', startMs: 150, endMs: 1000 },
    { id: 'b', caption: 'B', startMs: 1400, endMs: 2600 },
  ],
};

describe('checkSync', () => {
  it('passes when every boundary is within tolerance', () => {
    const report = checkSync(timing, [
      { startMs: 160, endMs: 990 },
      { startMs: 1400, endMs: 2640 },
    ]);
    expect(report.pass).toBe(true);
    expect(report.maxDriftMs).toBe(40);
    expect(report.errors).toEqual([]);
  });

  it('treats pauses inside a phrase as part of it', () => {
    const report = checkSync(timing, [
      { startMs: 150, endMs: 500 },
      { startMs: 750, endMs: 1000 },
      { startMs: 1400, endMs: 2600 },
    ]);
    expect(report.pass).toBe(true);
    expect(report.phrases[0]).toMatchObject({ actualStartMs: 150, actualEndMs: 1000 });
  });

  it('fails a phrase whose end drifts past 50 ms', () => {
    const report = checkSync(timing, [
      { startMs: 150, endMs: 1000 },
      { startMs: 1400, endMs: 2660 },
    ]);
    expect(report.pass).toBe(false);
    expect(report.errors).toEqual(['phrase "b" drifts 60 ms (limit 50 ms)']);
  });

  it('fails a phrase with no speech', () => {
    const report = checkSync(timing, [{ startMs: 150, endMs: 1000 }]);
    expect(report.pass).toBe(false);
    expect(report.errors).toEqual(['phrase "b" has no detected speech']);
  });

  it('fails when speech falls outside every caption', () => {
    const report = checkSync(timing, [
      { startMs: 150, endMs: 1000 },
      { startMs: 1400, endMs: 2600 },
      { startMs: 3100, endMs: 3500 },
    ]);
    expect(report.pass).toBe(false);
    expect(report.errors).toEqual(['speech at 3100 ms is outside every caption']);
  });

  it('respects a custom tolerance', () => {
    const speech = [
      { startMs: 170, endMs: 1000 },
      { startMs: 1400, endMs: 2600 },
    ];
    expect(checkSync(timing, speech, 10).pass).toBe(false);
  });
});
