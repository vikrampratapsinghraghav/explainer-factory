import { describe, expect, it } from 'vitest';
import { TimingSchema } from './timing';

const phrase = (id: string, startMs: number, endMs: number) => ({
  id,
  caption: id,
  startMs,
  endMs,
});

describe('TimingSchema', () => {
  it('accepts ordered, non-overlapping phrases', () => {
    const timing = {
      sampleRate: 22050,
      durationMs: 2000,
      phrases: [phrase('a', 0, 800), phrase('b', 900, 1900)],
    };
    expect(TimingSchema.safeParse(timing).success).toBe(true);
  });

  it('rejects overlapping phrases', () => {
    const timing = {
      sampleRate: 22050,
      durationMs: 2000,
      phrases: [phrase('a', 0, 1000), phrase('b', 900, 1900)],
    };
    expect(TimingSchema.safeParse(timing).success).toBe(false);
  });

  it('rejects a phrase that ends after the audio', () => {
    const timing = { sampleRate: 22050, durationMs: 1000, phrases: [phrase('a', 0, 1200)] };
    expect(TimingSchema.safeParse(timing).success).toBe(false);
  });
});
