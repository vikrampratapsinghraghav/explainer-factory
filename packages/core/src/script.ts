import { z } from 'zod';
import { EpisodeIdSchema } from './episode';

/** One spoken unit. Captions and voice are timed per phrase. */
export const PhraseSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'lowercase id, digits and dashes only'),
  /** What viewers read: Roman Hinglish or Hindi. */
  caption: z.string().min(1),
  /** What the voice reads: Devanagari. */
  tts: z.string().min(1),
});

export const SECTION_KINDS = ['hook', 'analogy', 'rule', 'effect', 'teaser'] as const;

const SectionSchema = z.object({
  kind: z.enum(SECTION_KINDS),
  phrases: z.array(PhraseSchema).min(1),
});

const SourceSchema = z.object({
  claim: z.string().min(1),
  url: z.url(),
});

export const ScriptSchema = z
  .object({
    episodeId: EpisodeIdSchema,
    title: z.string().min(1),
    language: z.enum(['hi', 'hinglish']),
    sections: z.array(SectionSchema).min(1),
    sources: z.array(SourceSchema).min(1, 'facts must cite at least one source'),
  })
  .superRefine((script, ctx) => {
    const seen = new Set<string>();
    for (const phrase of allPhrases(script)) {
      if (seen.has(phrase.id)) {
        ctx.addIssue({ code: 'custom', message: `duplicate phrase id "${phrase.id}"` });
      }
      seen.add(phrase.id);
    }
  });

export type Phrase = z.infer<typeof PhraseSchema>;
export type Script = z.infer<typeof ScriptSchema>;

/** Phrases in speaking order. */
export function allPhrases(script: Pick<Script, 'sections'>): Phrase[] {
  return script.sections.flatMap((section) => section.phrases);
}
