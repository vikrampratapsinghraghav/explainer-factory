import { makeClip } from '@ef/audio/testing';
import { MouthSchema } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { buildMouth } from './mouth';

describe('buildMouth', () => {
  it('has one value per video frame, quiet frames near 0 and loud frames near 1', () => {
    const clip = makeClip([
      { silenceMs: 500 },
      { toneMs: 500, amplitude: 0.8 },
      { toneMs: 500, amplitude: 0.2 },
    ]);
    const mouth = buildMouth(clip, 30);
    expect(mouth.frames).toHaveLength(45);
    expect(mouth.frames[5]).toBe(0);
    expect(mouth.frames[20]).toBeCloseTo(1, 1);
    expect(mouth.frames[40]).toBeCloseTo(0.25, 1);
    expect(MouthSchema.safeParse(mouth).success).toBe(true);
  });

  it('keeps frames aligned when fps does not divide the sample rate', () => {
    // 22050 / 24 = 918.75 samples per frame; a tone starting at exactly 600 s must land on frame 14400.
    const clip = makeClip([{ silenceMs: 600_000 }, { toneMs: 200 }]);
    const mouth = buildMouth(clip, 24);
    expect(mouth.frames[14399]).toBe(0);
    expect(mouth.frames[14400]).toBeGreaterThan(0.9);
  });

  it('returns all zeros for silence', () => {
    const mouth = buildMouth(makeClip([{ silenceMs: 100 }]), 30);
    expect(mouth.frames.every((f) => f === 0)).toBe(true);
  });
});
