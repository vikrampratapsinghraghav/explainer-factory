import { describe, expect, it } from 'vitest';
import { chunkWords } from './captionChunks';
import type { WordTime } from './wordTiming';

const words = (text: string, emphasis: string[] = []): WordTime[] =>
  text
    .split(' ')
    .map((t, i) => ({ text: t, from: i * 10, to: i * 10 + 10, emphasis: emphasis.includes(t) }));

const lineLength = (line: WordTime[]) => line.map((w) => w.text).join(' ').length;

describe('chunkWords', () => {
  it('makes chunks of two to five words', () => {
    const chunks = chunkWords(words('one two three four five six seven eight nine ten'));
    for (const c of chunks) {
      expect(c.words.length).toBeGreaterThanOrEqual(2);
      expect(c.words.length).toBeLessThanOrEqual(5);
    }
    expect(
      chunks
        .flatMap((c) => c.words)
        .map((w) => w.text)
        .join(' '),
    ).toBe('one two three four five six seven eight nine ten');
  });

  it('breaks after punctuation', () => {
    const chunks = chunkWords(words('Your bank texts, then a stranger reads it.'));
    expect(chunks[0]?.words.map((w) => w.text)).toEqual(['Your', 'bank', 'texts,']);
  });

  it('keeps lines within 22 characters and at most two lines', () => {
    const chunks = chunkWords(
      words('Passkeys skip text codes, so there is nothing whatsoever to redirect anymore'),
    );
    for (const c of chunks) {
      expect(c.lines.length).toBeLessThanOrEqual(2);
      for (const line of c.lines) {
        if (line.length > 1) expect(lineLength(line)).toBeLessThanOrEqual(22);
      }
    }
  });

  it('allows one word longer than a line on its own line', () => {
    const chunks = chunkWords(words('supercalifragilisticexpialidocious works'));
    expect(chunks.flatMap((c) => c.lines).some((l) => l.length === 1)).toBe(true);
  });

  it('spans its words in time', () => {
    const [first] = chunkWords(words('one two three'));
    expect(first?.from).toBe(0);
    expect(first?.to).toBe(30);
  });

  it('handles a one-word phrase', () => {
    const chunks = chunkWords(words('Hello'));
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.words).toHaveLength(1);
  });

  it('merges a dangling last word back into the previous chunk when it fits', () => {
    const chunks = chunkWords(words('one two three four five six'));
    expect(chunks.at(-1)?.words.length).toBeGreaterThanOrEqual(2);
  });

  it('keeps emphasis flags', () => {
    const chunks = chunkWords(words('It follows your number, always.', ['number,']));
    expect(chunks.flatMap((c) => c.words).find((w) => w.emphasis)?.text).toBe('number,');
  });

  it('returns no chunks for no words', () => {
    expect(chunkWords([])).toEqual([]);
  });
});
