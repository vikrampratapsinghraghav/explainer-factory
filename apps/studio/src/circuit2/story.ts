import { allPhrases, type Script } from '@ef/core';
import type { Timeline } from '../logic/timeline';

export interface StoryPoints {
  /** Scene with the "aha": biggest push-in, riser into it, Bit points. */
  revealScene: number;
  /** Scene that flips the myth to the truth: hard cut with a flash. Null when there is no myth line. */
  flashScene: number | null;
}

const MYTH = /most people (think|guess)/i;
const REVEAL_FALLBACK_SHARE = 0.65;

const sceneHolding = (timeline: Timeline, phraseId: string) =>
  timeline.scenes.findIndex((s) => s.scene.phraseIds.includes(phraseId));

/** Where the reveal and the myth flip sit, read from the script's sections and captions. */
export function storyPoints(script: Script, timeline: Timeline): StoryPoints {
  return { revealScene: revealScene(script, timeline), flashScene: flashScene(script, timeline) };
}

function revealScene(script: Script, timeline: Timeline): number {
  const first = script.sections.find((s) => s.kind === 'effect')?.phrases[0];
  const index = first ? sceneHolding(timeline, first.id) : -1;
  if (index >= 0) return index;
  const target = timeline.durationInFrames * REVEAL_FALLBACK_SHARE;
  let best = 0;
  for (const s of timeline.scenes) {
    const current = timeline.scenes[best];
    if (current && Math.abs(s.from - target) < Math.abs(current.from - target)) best = s.index;
  }
  return best;
}

function flashScene(script: Script, timeline: Timeline): number | null {
  const phrases = allPhrases(script);
  const myth = phrases.findIndex((p) => MYTH.test(p.caption));
  const after = myth >= 0 ? phrases[myth + 1] : undefined;
  if (!after) return null;
  const index = timeline.scenes.findIndex((s) => s.index > 0 && s.scene.phraseIds[0] === after.id);
  return index >= 0 ? index : null;
}
