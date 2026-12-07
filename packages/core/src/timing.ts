import { z } from 'zod';

const PhraseTimingSchema = z.object({
  id: z.string().min(1),
  caption: z.string(),
  startMs: z.number().nonnegative(),
  endMs: z.number().nonnegative(),
});

/** When each phrase is spoken inside voice.wav. Drives captions. */
export const TimingSchema = z
  .object({
    sampleRate: z.number().int().positive(),
    durationMs: z.number().nonnegative(),
    phrases: z.array(PhraseTimingSchema).min(1),
  })
  .superRefine((timing, ctx) => {
    let previousEnd = 0;
    for (const phrase of timing.phrases) {
      if (phrase.endMs <= phrase.startMs || phrase.startMs < previousEnd) {
        ctx.addIssue({ code: 'custom', message: `phrase "${phrase.id}" overlaps or is empty` });
      }
      previousEnd = phrase.endMs;
    }
    if (previousEnd > timing.durationMs) {
      ctx.addIssue({ code: 'custom', message: 'last phrase ends after the audio' });
    }
  });

/** Per-video-frame loudness (0..1) so characters can move their mouths. */
export const MouthSchema = z.object({
  fps: z.number().int().positive(),
  frames: z.array(z.number().min(0).max(1)),
});

export type PhraseTiming = z.infer<typeof PhraseTimingSchema>;
export type Timing = z.infer<typeof TimingSchema>;
export type Mouth = z.infer<typeof MouthSchema>;
