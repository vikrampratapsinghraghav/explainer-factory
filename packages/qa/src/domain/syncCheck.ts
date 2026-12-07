import type { Segment } from '@ef/audio';
import type { PhraseTiming, Timing } from '@ef/core';

export const DEFAULT_SYNC_TOLERANCE_MS = 50;

export interface PhraseSync {
  id: string;
  expectedStartMs: number;
  actualStartMs: number;
  expectedEndMs: number;
  actualEndMs: number;
  /** Larger of start and end drift. */
  driftMs: number;
  pass: boolean;
}

export interface SyncReport {
  pass: boolean;
  toleranceMs: number;
  maxDriftMs: number;
  phrases: PhraseSync[];
  errors: string[];
}

/**
 * Compares caption timing with speech actually detected in voice.wav.
 * Each detected segment belongs to the phrase whose window (the caption plus half of the
 * gap on each side) holds its midpoint, so pauses inside a phrase (commas) are fine.
 */
export function checkSync(
  timing: Timing,
  speech: Segment[],
  toleranceMs = DEFAULT_SYNC_TOLERANCE_MS,
): SyncReport {
  const windows = phraseWindows(timing);
  const assigned = windows.map(() => [] as Segment[]);
  const errors: string[] = [];
  for (const segment of speech) {
    const mid = (segment.startMs + segment.endMs) / 2;
    const index = windows.findIndex((w) => mid >= w.fromMs && mid < w.toMs);
    if (index >= 0) assigned[index]?.push(segment);
    else errors.push(`speech at ${round(segment.startMs)} ms is outside every caption`);
  }

  const phrases: PhraseSync[] = [];
  timing.phrases.forEach((phrase, i) => {
    const segments = assigned[i] ?? [];
    const first = segments[0];
    const last = segments.at(-1);
    if (!first || !last) {
      errors.push(`phrase "${phrase.id}" has no detected speech`);
      return;
    }
    phrases.push(compare(phrase, first.startMs, last.endMs, toleranceMs));
  });
  for (const p of phrases.filter((p) => !p.pass)) {
    errors.push(`phrase "${p.id}" drifts ${p.driftMs} ms (limit ${toleranceMs} ms)`);
  }

  return {
    pass: errors.length === 0,
    toleranceMs,
    maxDriftMs: Math.max(0, ...phrases.map((p) => p.driftMs)),
    phrases,
    errors,
  };
}

function phraseWindows(timing: Timing): { fromMs: number; toMs: number }[] {
  const { phrases, durationMs } = timing;
  return phrases.map((phrase, i) => {
    const previous = phrases[i - 1];
    const next = phrases[i + 1];
    return {
      fromMs: previous ? (previous.endMs + phrase.startMs) / 2 : 0,
      toMs: next ? (phrase.endMs + next.startMs) / 2 : durationMs + 1,
    };
  });
}

function compare(
  phrase: PhraseTiming,
  startMs: number,
  endMs: number,
  toleranceMs: number,
): PhraseSync {
  const driftMs = round(
    Math.max(Math.abs(startMs - phrase.startMs), Math.abs(endMs - phrase.endMs)),
  );
  return {
    id: phrase.id,
    expectedStartMs: phrase.startMs,
    actualStartMs: round(startMs),
    expectedEndMs: phrase.endMs,
    actualEndMs: round(endMs),
    driftMs,
    pass: driftMs <= toleranceMs,
  };
}

function round(ms: number): number {
  return Math.round(ms * 10) / 10;
}
