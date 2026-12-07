import { createHash } from 'node:crypto';

/** Stable id for one synthesized phrase: same voice + same text = reuse the cached clip. */
export function clipKey(providerId: string, voiceId: string, text: string): string {
  return createHash('sha256')
    .update(JSON.stringify([providerId, voiceId, text]))
    .digest('hex')
    .slice(0, 16);
}
