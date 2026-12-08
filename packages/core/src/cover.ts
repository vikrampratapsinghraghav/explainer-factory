import { z } from 'zod';
import { NODE_KINDS } from './storyboard';

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** `episodes/<id>/cover.json`: the Reel cover. A short hook and the kit icons that tell the story. */
export const CoverSchema = z
  .object({
    title: z
      .string()
      .refine((t) => words(t) >= 3 && words(t) <= 6, 'title must be a 3–6 word hook'),
    /** Words of the title drawn in the glowing live colour. */
    highlight: z.string().min(1).optional(),
    subtitle: z.string().min(1).optional(),
    /** Small terminal-style line above the title, e.g. "HOW AIRTAGS WORK". */
    tag: z.string().min(1).optional(),
    nodes: z.array(z.enum(NODE_KINDS)).min(1).max(3),
  })
  .refine((c) => !c.highlight || c.title.includes(c.highlight), {
    message: 'highlight must be part of the title',
    path: ['highlight'],
  });

export type Cover = z.infer<typeof CoverSchema>;
