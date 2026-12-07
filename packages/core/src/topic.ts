import { z } from 'zod';

export const TopicSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  niche: z.string().min(1),
  score: z.number().min(0).max(100).optional(),
  status: z.enum(['queued', 'used', 'rejected']),
});

/** One visual beat of the video, covering one or more phrases. Props depend on the scene type. */
export const SceneSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  phraseIds: z.array(z.string().min(1)).min(1),
  props: z.record(z.string(), z.unknown()),
});

export type Topic = z.infer<typeof TopicSchema>;
export type Scene = z.infer<typeof SceneSchema>;
