import { describe, expect, it } from 'vitest';
import type { TimelinePhrase } from '../logic/timeline';
import { syllables, wordTimes } from './wordTiming';

const hook: TimelinePhrase = {
  id: 'p1',
  caption: 'One call to your carrier can steal your text codes.',
  highlight: 'steal your text codes',
  from: 0,
  to: 90,
};

const flatMouth = (length: number) => ({ fps: 30, frames: Array.from({ length }, () => 0.6) });

describe('syllables', () => {
  it('counts vowel groups in Latin words', () => {
    expect(syllables('carrier')).toBe(3);
    expect(syllables('steal')).toBe(1);
  });

  it('gives at least one to symbols and numbers', () => {
    expect(syllables('$68M+')).toBeGreaterThanOrEqual(1);
  });

  it('weighs non-Latin words by length', () => {
    expect(syllables('चोरी')).toBeGreaterThanOrEqual(1);
  });
});

describe('wordTimes', () => {
  it('covers the phrase with back-to-back words', () => {
    const words = wordTimes(hook, null);
    expect(words.map((w) => w.text)).toEqual(hook.caption.split(' '));
    expect(words[0]?.from).toBe(0);
    expect(words.at(-1)?.to).toBe(90);
    words.forEach((w, i) => {
      expect(w.to - w.from).toBeGreaterThanOrEqual(1);
      const next = words[i + 1];
      if (next) expect(w.to).toBe(next.from);
    });
  });

  it('gives longer words more time', () => {
    const words = wordTimes(hook, null);
    const len = (text: string) => {
      const w = words.find((x) => x.text === text);
      return w ? w.to - w.from : 0;
    };
    expect(len('carrier')).toBeGreaterThan(len('to'));
  });

  it('flags exactly the highlight words, ignoring punctuation', () => {
    const emphasised = wordTimes(hook, null)
      .filter((w) => w.emphasis)
      .map((w) => w.text);
    expect(emphasised).toEqual(['steal', 'your', 'text', 'codes.']);
  });

  it('flags a highlight word that carries punctuation and different case', () => {
    const phrase = { ...hook, caption: 'It follows your Number, always.', highlight: 'number' };
    const emphasised = wordTimes(phrase, null).filter((w) => w.emphasis);
    expect(emphasised.map((w) => w.text)).toEqual(['Number,']);
  });

  it('snaps a boundary to a nearby quiet frame in the mouth track', () => {
    const phrase = { id: 'p', caption: 'aa bb', from: 0, to: 60 };
    const mouth = flatMouth(100);
    mouth.frames[31] = 0.05;
    const words = wordTimes(phrase, mouth);
    expect(words[0]?.to).toBe(31);
  });

  it('ignores a quiet frame that is too far away', () => {
    const phrase = { id: 'p', caption: 'aa bb', from: 0, to: 60 };
    const mouth = flatMouth(100);
    mouth.frames[35] = 0.05;
    expect(wordTimes(phrase, mouth)[0]?.to).toBe(30);
  });

  it('matches the no-mouth result when the mouth track is missing', () => {
    expect(wordTimes(hook, null)).toEqual(wordTimes(hook, flatMouth(200)));
  });

  it('survives a mouth track shorter than the phrase', () => {
    expect(() => wordTimes(hook, flatMouth(5))).not.toThrow();
  });

  it('keeps every word at least one frame in a very short phrase, clamped to the end', () => {
    const phrase = { id: 'p', caption: 'one two three four five six', from: 10, to: 13 };
    const words = wordTimes(phrase, null);
    expect(words).toHaveLength(6);
    expect(words.at(-1)?.to).toBe(13);
    for (const w of words) {
      expect(w.from).toBeLessThanOrEqual(12);
      expect(w.to - w.from).toBeGreaterThanOrEqual(1);
    }
  });

  it('spreads caption words over the phrase even when the voice says them differently', () => {
    const phrase = {
      id: 'p7',
      caption: 'FBI: $68M+ lost in 2021',
      highlight: '$68M+',
      from: 100,
      to: 250,
    };
    const words = wordTimes(phrase, null);
    expect(words[0]?.from).toBe(100);
    expect(words.at(-1)?.to).toBe(250);
    expect(words.find((w) => w.emphasis)?.text).toBe('$68M+');
  });
});
