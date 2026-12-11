import { beatFrame, type Timeline, type TimelineScene } from '../logic/timeline';

export type Entry = 'first' | 'whip' | 'jolt' | 'flash';

/** How a scene comes in: flash on the myth flip, a jolt between diagrams (their nodes carry over), a whip-pan otherwise. */
export function entryOf(scene: TimelineScene, flashScene: number | null): Entry {
  if (scene.index === 0) return 'first';
  if (scene.index === flashScene) return 'flash';
  return scene.cutIn ? 'jolt' : 'whip';
}

/** Frames in a diagram scene where a node breaks (error state): the camera shakes. */
export function errorFrames(scene: TimelineScene, timeline: Timeline): number[] {
  if (scene.scene.type !== 'diagram') return [];
  return scene.scene.props.beats
    .filter((b) => b.do === 'state' && b.state === 'error')
    .map((b) => beatFrame(b, timeline.phrases));
}
