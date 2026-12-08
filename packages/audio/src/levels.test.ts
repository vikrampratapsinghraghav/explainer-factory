import { describe, expect, it } from 'vitest';
import { clipDurationMs } from './clip';
import { concatWithGaps, speechSegments, trimSilence } from './levels';
import { makeClip } from './testing';

const WINDOW_MS = 10;
const expectWithinWindow = (actual: number, expected: number, windows = 1) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(WINDOW_MS * windows);

describe('speechSegments', () => {
  it('finds tone spans to within one 10 ms window', () => {
    const clip = makeClip([
      { silenceMs: 200 },
      { toneMs: 500 },
      { silenceMs: 400 },
      { toneMs: 300 },
    ]);
    const segments = speechSegments(clip);
    expect(segments).toHaveLength(2);
    expectWithinWindow(segments[0]!.startMs, 200);
    expectWithinWindow(segments[0]!.endMs, 700);
    expectWithinWindow(segments[1]!.startMs, 1100);
  });

  it('merges pauses shorter than minSilenceMs', () => {
    const clip = makeClip([{ toneMs: 300 }, { silenceMs: 100 }, { toneMs: 300 }]);
    expect(speechSegments(clip, { minSilenceMs: 200 })).toHaveLength(1);
    expect(speechSegments(clip)).toHaveLength(2);
  });

  it('ignores sound below the threshold', () => {
    const clip = makeClip([{ toneMs: 300, amplitude: 0.001 }]);
    expect(speechSegments(clip)).toEqual([]);
  });
});

describe('trimSilence', () => {
  it('removes leading and trailing silence', () => {
    const clip = makeClip([{ silenceMs: 150 }, { toneMs: 400 }, { silenceMs: 250 }]);
    expectWithinWindow(clipDurationMs(trimSilence(clip)), 400, 2);
  });

  it('throws on a silent clip', () => {
    expect(() => trimSilence(makeClip([{ silenceMs: 100 }]))).toThrow('no audible speech');
  });
});

describe('concatWithGaps', () => {
  it('places clips after the lead-in with gaps between them', () => {
    const a = makeClip([{ toneMs: 100 }], 1000);
    const b = makeClip([{ toneMs: 200 }], 1000);
    const { clip, placements } = concatWithGaps([a, b], { gapMs: 50, leadMs: 10, tailMs: 30 });
    expect(placements).toEqual([
      { startSample: 10, endSample: 110 },
      { startSample: 160, endSample: 360 },
    ]);
    expect(clip.samples.length).toBe(390);
  });

  it('rejects mixed sample rates', () => {
    const a = makeClip([{ toneMs: 10 }], 1000);
    const b = makeClip([{ toneMs: 10 }], 2000);
    expect(() => concatWithGaps([a, b], { gapMs: 0, leadMs: 0, tailMs: 0 })).toThrow(
      'sample rates',
    );
  });

  it('accepts a gap per boundary for a natural rhythm', () => {
    const a = makeClip([{ toneMs: 100 }], 1000);
    const { placements } = concatWithGaps([a, a, a], { gapMs: [50, 200], leadMs: 0, tailMs: 0 });
    expect(placements.map((p) => p.startSample)).toEqual([0, 150, 450]);
  });

  it('rejects a gap list that does not match the boundaries', () => {
    const a = makeClip([{ toneMs: 10 }], 1000);
    expect(() => concatWithGaps([a, a], { gapMs: [1, 2], leadMs: 0, tailMs: 0 })).toThrow(
      '2 gaps for 1 boundaries',
    );
  });
});
