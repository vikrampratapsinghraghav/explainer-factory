import { describe, expect, it } from 'vitest';
import type { TimelineScene } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { slotCenter, tokens } from '../theme/tokens';
import { cameraAt, cameraTargets } from './camera';
import { simTimeline } from './fixtures';

const scene = (id: string): TimelineScene => {
  const s = simTimeline.scenes.find((x) => x.scene.id === id);
  if (!s) throw new Error(id);
  return s;
};
const { stage } = tokens.zone;
const stageW = stage.right - stage.left;
const stageH = stage.bottom - stage.top;

/** A copy of a diagram scene with its beats replaced. */
function withBeats(
  base: TimelineScene,
  beats: { phrase: string; at: number; node: string }[],
): TimelineScene {
  if (base.scene.type !== 'diagram') throw new Error('not a diagram');
  return {
    ...base,
    scene: {
      ...base.scene,
      props: { ...base.scene.props, beats: beats.map((b) => ({ ...b, do: 'highlight' as const })) },
    },
  };
}

describe('cameraTargets', () => {
  it('targets each node-focused beat at its frame and slot', () => {
    const myth = scene('myth');
    const targets = cameraTargets(myth, simTimeline, false);
    // p2 runs 90..180; bubble at 0.5 → 135, highlight at 0.8 → 162, both on "you" (bottom-left).
    expect(targets.map((t) => t.at)).toEqual([135, 162]);
    for (const t of targets) {
      expect({ x: t.x, y: t.y }).toEqual(slotCenter('bottom-left'));
      expect(t.scale).toBe(circuit2.camera.push);
    }
  });

  it('pushes harder in the reveal scene', () => {
    const targets = cameraTargets(scene('myth'), simTimeline, true);
    expect(targets.every((t) => t.scale === circuit2.camera.revealPush)).toBe(true);
  });

  it('gives the hook one gentle push at the centre', () => {
    const hook = scene('hook');
    expect(cameraTargets(hook, simTimeline, false)).toEqual([
      { at: hook.from + 10, ...slotCenter('center'), scale: circuit2.camera.hookPush },
    ]);
  });

  it('falls back to the stage centre for a beat on an unknown node', () => {
    const odd = withBeats(scene('myth'), [{ phrase: 'p2', at: 0.5, node: 'ghost' }]);
    const [t] = cameraTargets(odd, simTimeline, false);
    expect({ x: t?.x, y: t?.y }).toEqual(slotCenter('center'));
  });
});

describe('cameraAt', () => {
  const lone = withBeats(scene('myth'), [{ phrase: 'p2', at: 0.1, node: 'you' }]);
  const pair = withBeats(scene('myth'), [
    { phrase: 'p2', at: 0, node: 'you' },
    { phrase: 'p2', at: 1, node: 'bank' },
  ]);

  it('only drifts before the first target', () => {
    const pose = cameraAt(lone.from, lone, simTimeline, false);
    expect(pose.scale).toBe(1);
    expect(Math.abs(pose.x)).toBeLessThanOrEqual(circuit2.drift.x);
  });

  it('reaches the target scale after the push', () => {
    const at = 99;
    expect(cameraAt(at + circuit2.camera.pushFrames, lone, simTimeline, false).scale).toBeCloseTo(
      circuit2.camera.push,
      3,
    );
  });

  it('pulls back to wide before a far-away next target', () => {
    // Targets at 90 and 180: 90 frames apart, so the camera goes wide in between.
    expect(cameraAt(179, pair, simTimeline, false).scale).toBeLessThanOrEqual(1.05);
  });

  it('never pans the stage edge into view', () => {
    for (let f = pair.from; f < pair.to; f += 3) {
      const pose = cameraAt(f, pair, simTimeline, true);
      const roomX = ((pose.scale - 1) * stageW) / 2 + circuit2.drift.x;
      const roomY = ((pose.scale - 1) * stageH) / 2 + circuit2.drift.y;
      expect(Math.abs(pose.x)).toBeLessThanOrEqual(roomX + 0.01);
      expect(Math.abs(pose.y)).toBeLessThanOrEqual(roomY + 0.01);
    }
  });

  it('works for a scene without any targets', () => {
    const recap = scene('recap');
    expect(cameraAt(recap.from + 5, recap, simTimeline, false).scale).toBe(1);
  });
});
