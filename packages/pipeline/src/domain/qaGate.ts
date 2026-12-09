import { z } from 'zod';

const PassSchema = z.object({ pass: z.boolean() });

function problem(name: string, report: unknown): string[] {
  const parsed = PassSchema.safeParse(report);
  if (!parsed.success) return [`${name}: missing or unreadable`];
  return parsed.data.pass ? [] : [`${name}: pass is not true`];
}

/** Problems that block posting; empty means both QA reports passed. */
export function gateEpisode(sync: unknown, scriptReview: unknown): string[] {
  return [...problem('qa/sync.json', sync), ...problem('qa/script-review.json', scriptReview)];
}
