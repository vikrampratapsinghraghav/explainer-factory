/** Words as a reader counts them: runs of non-space characters that contain a letter or digit. */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** Distinct numbers written with digits, e.g. "100 billion, 30 days" → ["100", "30"]. */
export function numbersIn(text: string): string[] {
  return [...new Set(text.match(/\d+(?:[.,]\d+)*/g) ?? [])];
}

/** Lower case with curly apostrophes made straight, so lists match what writers type. */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[‘’]/g, "'");
}

/** True when `phrase` appears in `text` as whole words (case-insensitive; a trailing "s" is allowed). */
export function containsPhrase(text: string, phrase: string): boolean {
  return wordPattern(phrase, "s?(?![\\p{L}\\p{N}'])").test(normalize(text));
}

/** True when a word in `text` starts with `stem` ("lock" matches "locked", "locks"). */
export function containsWordStart(text: string, stem: string): boolean {
  return wordPattern(stem, '').test(normalize(text));
}

function wordPattern(words: string, ending: string): RegExp {
  const escaped = normalize(words).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}${ending}`, 'u');
}
