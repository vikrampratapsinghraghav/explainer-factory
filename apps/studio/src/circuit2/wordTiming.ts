import type { Mouth } from '@ef/core';
import type { TimelinePhrase } from '../logic/timeline';

export interface WordTime {
  text: string;
  /** First frame the word is spoken. */
  from: number;
  /** Frame after the word ends (the next word's `from`). */
  to: number;
  /** Part of the phrase's highlight. */
  emphasis: boolean;
}

/** Frames either side of an estimated word boundary searched for a quiet moment in the voice. */
const SNAP_FRAMES = 2;
/** Mouth loudness below this counts as a gap between words. */
const QUIET = 0.15;

/** Rough spoken length of a word: vowel groups for Latin text, half the letters otherwise. */
export function syllables(word: string): number {
  if (!/[a-z]/i.test(word)) return Math.max(1, Math.ceil([...word].length / 2));
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  let count = w.match(/[aeiouy]+/g)?.length ?? 0;
  // Vowel pairs said as two sounds ("car-ri-er", "ra-di-o"), but not a final "-ie(s)".
  count += w.replace(/ies?$/, '').match(/i[aeo]|[eu]o|ua/g)?.length ?? 0;
  // Silent final e ("codes", "phone"), but "-le" is said ("table").
  if (count > 1 && /[^l]e[sd]?$/.test(w) && !/[aeiouy]e[sd]?$/.test(w)) count -= 1;
  return Math.max(1, count);
}

/** Word timings inside a phrase: split by syllable weight, then nudged to quiet frames in the voice. */
export function wordTimes(phrase: TimelinePhrase, mouth: Mouth | null): WordTime[] {
  const words = phrase.caption.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const starts = wordStarts(words, phrase, mouth);
  const emphasis = emphasisFlags(words, phrase.highlight);
  return words.map((text, i) => {
    const from = starts[i] ?? phrase.from;
    const next = starts[i + 1];
    const to = next === undefined ? phrase.to : Math.max(next, from + 1);
    return { text, from, to, emphasis: emphasis[i] ?? false };
  });
}

function wordStarts(words: string[], phrase: TimelinePhrase, mouth: Mouth | null): number[] {
  const weights = words.map(syllables);
  const total = weights.reduce((a, b) => a + b, 0);
  const span = phrase.to - phrase.from;
  const starts = [phrase.from];
  let sum = 0;
  for (let i = 1; i < words.length; i++) {
    sum += weights[i - 1] ?? 1;
    const estimate = phrase.from + Math.round((span * sum) / total);
    const snapped = snap(estimate, phrase, mouth);
    const previous = starts[i - 1] ?? phrase.from;
    starts.push(Math.min(phrase.to - 1, Math.max(previous + 1, snapped)));
  }
  return starts;
}

/** The quietest frame within reach of `frame`, if it is quiet enough; otherwise `frame`. */
function snap(frame: number, phrase: TimelinePhrase, mouth: Mouth | null): number {
  if (!mouth) return frame;
  let best = frame;
  let bestLevel = QUIET;
  for (let f = frame - SNAP_FRAMES; f <= frame + SNAP_FRAMES; f++) {
    if (f <= phrase.from || f >= phrase.to) continue;
    const level = mouth.frames[f];
    if (level === undefined) continue;
    const closer = level === bestLevel && Math.abs(f - frame) < Math.abs(best - frame);
    if (level < bestLevel || closer) {
      best = f;
      bestLevel = level;
    }
  }
  return best;
}

/** Lower-case and strip punctuation around a word, keeping money and percent signs. */
function bareWord(word: string): string {
  return word.toLowerCase().replace(/^[^\p{L}\p{N}$]+|[^\p{L}\p{N}%+]+$/gu, '');
}

function emphasisFlags(words: string[], highlight: string | undefined): boolean[] {
  const flags = words.map(() => false);
  if (!highlight) return flags;
  const target = highlight.split(/\s+/).map(bareWord).filter(Boolean);
  const bare = words.map(bareWord);
  for (let i = 0; i + target.length <= bare.length; i++) {
    if (target.every((t, j) => bare[i + j] === t)) {
      for (let j = 0; j < target.length; j++) flags[i + j] = true;
      return flags;
    }
  }
  return flags;
}
