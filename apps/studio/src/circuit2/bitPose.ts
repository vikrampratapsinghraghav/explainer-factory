import type { Mouth } from '@ef/core';
import { recapItemFrames } from '../logic/sound';
import type { Timeline } from '../logic/timeline';
import { cameraTargets } from './camera';
import type { StoryPoints } from './story';
import { wordTimes } from './wordTiming';

export type BitPoseName =
  'talk' | 'nod' | 'shock' | 'point-left' | 'point-right' | 'cheer' | 'hidden';

export interface BitPose {
  pose: BitPoseName;
  /** Frame this pose began, so the drawing can animate into it. */
  at: number;
}

const CHEER_FRAMES = 14;
/** Screen x left of which a node counts as "on the left" (Bit stands bottom-right). */
const MIDLINE = 500;
const TALK_LOOP = 6;

/** What Bit is doing at `frame`: shocked by the hook, pointing at the reveal, cheering the recap; hidden otherwise. */
export function bitPose(frame: number, timeline: Timeline, points: StoryPoints): BitPose {
  const scene = [...timeline.scenes].reverse().find((s) => frame >= s.from);
  if (!scene) return { pose: 'hidden', at: 0 };
  if (scene.index === 0) {
    const phrase = timeline.phrases.find((p) => p.id === scene.scene.phraseIds[0]);
    const stamp = phrase ? wordTimes(phrase, null).find((w) => w.emphasis) : undefined;
    if (stamp && frame >= stamp.from) return { pose: 'shock', at: stamp.from };
    return { pose: 'talk', at: scene.from };
  }
  if (scene.index === points.revealScene) {
    const [target] = cameraTargets(scene, timeline, true);
    if (!target) return { pose: 'nod', at: scene.from };
    if (frame < target.at) return { pose: 'talk', at: scene.from };
    return { pose: target.x < MIDLINE ? 'point-left' : 'point-right', at: target.at };
  }
  if (scene.scene.type === 'recap') {
    const cheer = recapItemFrames(scene, timeline)
      .filter((f) => frame >= f && frame < f + CHEER_FRAMES)
      .at(-1);
    return cheer === undefined ? { pose: 'talk', at: scene.from } : { pose: 'cheer', at: cheer };
  }
  return { pose: 'hidden', at: scene.from };
}

/** How open Bit's mouth is (0..1): the voice's loudness, or a gentle flap while a phrase plays. */
export function mouthOpen(frame: number, mouth: Mouth | null, speaking: boolean): number {
  if (mouth) return mouth.frames[frame] ?? 0;
  if (!speaking) return 0;
  const phase = (frame % TALK_LOOP) / TALK_LOOP;
  return 0.2 + 0.6 * (1 - Math.abs(phase * 2 - 1));
}
