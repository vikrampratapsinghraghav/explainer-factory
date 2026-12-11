import { describe, expect, it } from 'vitest';
import { simScript, simTimeline } from './fixtures';
import { storyPoints } from './story';
import { entryOf, errorFrames } from './transitions';
import { beatFrame } from '../logic/timeline';

const { flashScene } = storyPoints(simScript, simTimeline);
const entry = (id: string) => {
  const scene = simTimeline.scenes.find((s) => s.scene.id === id);
  if (!scene) throw new Error(id);
  return entryOf(scene, flashScene);
};

describe('entryOf', () => {
  it('opens the first scene with no transition', () => {
    expect(entry('hook')).toBe('first');
  });

  it('whips from the hook into the first diagram and from the last diagram into the recap', () => {
    expect(entry('myth')).toBe('whip');
    expect(entry('recap')).toBe('whip');
  });

  it('flashes into the myth flip', () => {
    expect(entry('number')).toBe('flash');
  });

  it('jolts between diagrams that carry nodes over', () => {
    expect(entry('swap')).toBe('jolt');
  });
});

describe('errorFrames', () => {
  it('lists each error beat of a diagram and nothing for other scenes', () => {
    for (const scene of simTimeline.scenes) {
      const expected =
        scene.scene.type === 'diagram'
          ? scene.scene.props.beats
              .filter((b) => b.do === 'state' && b.state === 'error')
              .map((b) => beatFrame(b, simTimeline.phrases))
          : [];
      expect(errorFrames(scene, simTimeline)).toEqual(expected);
    }
  });
});
