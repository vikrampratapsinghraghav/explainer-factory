import { describe, expect, it } from 'vitest';
import { recapItemFrames } from '../logic/sound';
import { bitPose, mouthOpen } from './bitPose';
import { cameraTargets } from './camera';
import { simScript, simTimeline } from './fixtures';
import { storyPoints } from './story';
import { wordTimes } from './wordTiming';

const points = storyPoints(simScript, simTimeline);
const pose = (frame: number) => bitPose(frame, simTimeline, points).pose;

describe('bitPose', () => {
  it('is shocked while the hook highlight is said, talking before', () => {
    const hookPhrase = simTimeline.phrases[0];
    if (!hookPhrase) throw new Error('no phrase');
    const stamp = wordTimes(hookPhrase, null).find((w) => w.emphasis);
    if (!stamp) throw new Error('no stamp');
    expect(pose(stamp.from - 5)).toBe('talk');
    expect(pose(stamp.from + 1)).toBe('shock');
  });

  it('points at the pushed-in node in the reveal scene', () => {
    const reveal = simTimeline.scenes[points.revealScene];
    if (!reveal) throw new Error('no reveal');
    const [target] = cameraTargets(reveal, simTimeline, true);
    if (!target) throw new Error('no target');
    expect(pose(target.at + 2)).toBe(target.x < 500 ? 'point-left' : 'point-right');
  });

  it('cheers on each recap item', () => {
    const recap = simTimeline.scenes.find((s) => s.scene.type === 'recap');
    if (!recap) throw new Error('no recap');
    for (const f of recapItemFrames(recap, simTimeline)) expect(pose(f + 1)).toBe('cheer');
  });

  it('hides in the other diagram scenes', () => {
    const myth = simTimeline.scenes.find((s) => s.scene.id === 'myth');
    expect(myth && pose(myth.from + 10)).toBe('hidden');
  });

  it('reports the frame the pose began', () => {
    const recap = simTimeline.scenes.find((s) => s.scene.type === 'recap');
    const [first] = recap ? recapItemFrames(recap, simTimeline) : [];
    if (first === undefined) throw new Error('no item');
    expect(bitPose(first + 3, simTimeline, points).at).toBe(first);
  });
});

describe('mouthOpen', () => {
  const mouth = { fps: 30, frames: [0, 0.5, 1] };

  it('reads the mouth track', () => {
    expect(mouthOpen(1, mouth, true)).toBe(0.5);
  });

  it('is shut past the end of the track', () => {
    expect(mouthOpen(10, mouth, true)).toBe(0);
  });

  it('flaps gently while speaking when there is no track', () => {
    const values = Array.from({ length: 12 }, (_, f) => mouthOpen(f, null, true));
    for (const v of values) {
      expect(v).toBeGreaterThanOrEqual(0.2);
      expect(v).toBeLessThanOrEqual(0.8);
    }
    expect(new Set(values).size).toBeGreaterThan(1);
  });

  it('is shut when nobody speaks and there is no track', () => {
    expect(mouthOpen(4, null, false)).toBe(0);
  });
});
