import type { Mouth, Script } from '@ef/core';
import { recapItemFrames } from '../logic/sound';
import { beatFrame, type Timeline } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { cameraMoves } from './camera';
import { storyPoints } from './story';
import { wordTimes } from './wordTiming';

/** Frames where something visibly changes on its own: scene changes, beats, camera moves, word stamps. */
export function visualEvents(script: Script, timeline: Timeline, mouth: Mouth | null): number[] {
  const { revealScene } = storyPoints(script, timeline);
  const frames: number[] = [];
  for (const scene of timeline.scenes) {
    frames.push(scene.from, ...cameraMoves(scene, timeline, scene.index === revealScene));
    frames.push(...recapItemFrames(scene, timeline));
    if (scene.scene.type === 'diagram') {
      frames.push(...scene.scene.props.beats.map((b) => beatFrame(b, timeline.phrases)));
    }
  }
  for (const phrase of timeline.phrases) {
    const stamp = wordTimes(phrase, mouth).find((w) => w.emphasis);
    if (stamp) frames.push(stamp.from);
  }
  return [...new Set(frames)].sort((a, b) => a - b);
}

/** Longest stretch with no event, counting from frame 0 to the end. */
export function longestGap(frames: number[], duration: number): number {
  const points = [0, ...[...frames].sort((a, b) => a - b), duration];
  let longest = 0;
  for (let i = 1; i < points.length; i++) {
    longest = Math.max(longest, (points[i] ?? 0) - (points[i - 1] ?? 0));
  }
  return longest;
}

/** The fewest extra event frames, spread evenly, so no gap is longer than `maxGap`. */
export function accentFrames(
  events: number[],
  duration: number,
  maxGap: number = circuit2.maxGapFrames,
): number[] {
  const points = [0, ...[...events].sort((a, b) => a - b), duration];
  const accents: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const start = points[i - 1] ?? 0;
    const gap = (points[i] ?? 0) - start;
    const extra = Math.ceil(gap / maxGap) - 1;
    for (let k = 1; k <= extra; k++) accents.push(Math.round(start + (gap * k) / (extra + 1)));
  }
  return accents;
}
