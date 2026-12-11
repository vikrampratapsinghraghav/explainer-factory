import type { WordTime } from './wordTiming';

export interface Chunk {
  words: WordTime[];
  /** The same words broken into at most two lines. */
  lines: WordTime[][];
  from: number;
  to: number;
}

const ENDS_CLAUSE = /[.,;:?!]$/;

/** Breaks words into lines of at most `lineChars` (a longer single word gets its own line). */
function toLines(words: WordTime[], lineChars: number): WordTime[][] {
  const lines: WordTime[][] = [];
  let line: WordTime[] = [];
  for (const word of words) {
    const length = [...line, word].map((w) => w.text).join(' ').length;
    if (line.length > 0 && length > lineChars) {
      lines.push(line);
      line = [];
    }
    line.push(word);
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

function makeChunk(words: WordTime[], lineChars: number): Chunk {
  return {
    words,
    lines: toLines(words, lineChars),
    from: words[0]?.from ?? 0,
    to: words.at(-1)?.to ?? 0,
  };
}

/** Groups a phrase's words into short caption chunks: 2–5 words, at most two lines, broken at punctuation. */
export function chunkWords(words: WordTime[], maxWords = 5, lineChars = 22): Chunk[] {
  const groups: WordTime[][] = [];
  let group: WordTime[] = [];
  for (const word of words) {
    const fits = toLines([...group, word], lineChars).length <= 2;
    if (group.length > 0 && (!fits || group.length >= maxWords)) {
      groups.push(group);
      group = [];
    }
    group.push(word);
    if (ENDS_CLAUSE.test(word.text) && group.length >= 2) {
      groups.push(group);
      group = [];
    }
  }
  if (group.length > 0) groups.push(group);
  return mergeDangling(groups, maxWords, lineChars).map((g) => makeChunk(g, lineChars));
}

/** A lone last word joins the chunk before it when that still fits. */
function mergeDangling(groups: WordTime[][], maxWords: number, lineChars: number): WordTime[][] {
  const last = groups.at(-1);
  const before = groups.at(-2);
  if (!last || !before || last.length > 1) return groups;
  const merged = [...before, ...last];
  if (merged.length > maxWords + 1 || toLines(merged, lineChars).length > 2) return groups;
  return [...groups.slice(0, -2), merged];
}
