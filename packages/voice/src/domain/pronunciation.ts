import { z } from 'zod';

const EntrySchema = z.object({
  /** Word or phrase as written in the script's `tts` text. */
  word: z.string().min(1),
  /** Spelling that makes the voice say it right. */
  say: z.string().min(1),
  /** Only entries approved by ear are applied; others are candidates to listen to. */
  approved: z.boolean(),
  note: z.string().optional(),
});

export const PronunciationDictionarySchema = z.object({
  language: z.string().min(2),
  entries: z.array(EntrySchema),
});

export type PronunciationDictionary = z.infer<typeof PronunciationDictionarySchema>;

// Letters, combining marks (Devanagari matras) and digits are word characters.
const WORD_CHAR = '[\\p{L}\\p{M}\\p{N}]';

/** Replaces whole words with their approved spelling. Longer words win over their sub-words. */
export function applyPronunciations(text: string, dictionary: PronunciationDictionary): string {
  const entries = dictionary.entries
    .filter((entry) => entry.approved)
    .sort((a, b) => b.word.length - a.word.length);
  if (entries.length === 0) return text;

  const bySource = new Map(entries.map((entry) => [entry.word, entry.say]));
  const alternatives = entries.map((entry) => escapeRegExp(entry.word)).join('|');
  const pattern = new RegExp(`(?<!${WORD_CHAR})(?:${alternatives})(?!${WORD_CHAR})`, 'gu');
  return text.replace(pattern, (match) => bySource.get(match) ?? match);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
