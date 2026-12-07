import { samplesToMs, type Placement } from '@ef/audio';
import type { Phrase, Timing } from '@ef/core';

/** Timing from where each phrase clip was placed in the final voice track. */
export function buildTiming(
  phrases: Pick<Phrase, 'id' | 'caption'>[],
  placements: Placement[],
  sampleRate: number,
  totalSamples: number,
): Timing {
  if (phrases.length !== placements.length) {
    throw new Error(`${phrases.length} phrases but ${placements.length} audio placements`);
  }
  return {
    sampleRate,
    durationMs: round(samplesToMs(totalSamples, sampleRate)),
    phrases: phrases.map((phrase, i) => {
      const placement = placements[i] as Placement;
      return {
        id: phrase.id,
        caption: phrase.caption,
        startMs: round(samplesToMs(placement.startSample, sampleRate)),
        endMs: round(samplesToMs(placement.endSample, sampleRate)),
      };
    }),
  };
}

function round(ms: number): number {
  return Math.round(ms * 10) / 10;
}
