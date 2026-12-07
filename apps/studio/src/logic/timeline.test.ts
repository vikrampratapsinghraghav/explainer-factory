import { describe, expect, it } from 'vitest';
import { SLIDE_LEAD } from '../theme/motion';
import { script, storyboard, timing } from './fixtures';
import { beatFrame, buildTimeline } from './timeline';

const timeline = buildTimeline(script, timing, storyboard, 30);

describe('buildTimeline', () => {
  it('converts phrase times to frames', () => {
    expect(timeline.phrases[0]).toMatchObject({ id: 'p1', from: 3, to: 33, caption: 'Caption p1' });
    expect(timeline.phrases[1]).toMatchObject({ id: 'p2', from: 48, to: 78 });
  });

  it('starts each scene a slide-lead before its first phrase, back to back', () => {
    expect(timeline.scenes.map((s) => s.from)).toEqual([
      0,
      48 - SLIDE_LEAD,
      138 - SLIDE_LEAD,
      183 - SLIDE_LEAD,
    ]);
    timeline.scenes.slice(1).forEach((s, i) => expect(s.from).toBe(timeline.scenes[i]!.to));
    expect(timeline.scenes.at(-1)!.to).toBe(timeline.durationInFrames);
  });

  it('adds half a second of tail after the voice', () => {
    expect(timeline.durationInFrames).toBe(228 + 15);
  });

  it('links each scene to the one before it', () => {
    expect(timeline.scenes[0]!.prev).toBeUndefined();
    expect(timeline.scenes[2]!.prev?.scene.id).toBe('s2');
  });
});

describe('scene transitions', () => {
  it('cuts (no slide) between two diagram scenes so carried nodes stay put', () => {
    expect(timeline.scenes.map((s) => s.cutIn)).toEqual([false, false, true, false]);
  });
});

describe('beatFrame', () => {
  it('is the given fraction through the phrase', () => {
    expect(beatFrame({ phrase: 'p2', at: 0.5 }, timeline.phrases)).toBe(63);
  });
});

describe('short gaps between phrases', () => {
  it('never starts a scene before the previous scene has finished speaking', () => {
    const tight = {
      ...timing,
      phrases: timing.phrases.map((p, i) => ({
        ...p,
        startMs: 100 + i * 1150,
        endMs: 1100 + i * 1150,
      })),
    };
    const t = buildTimeline(script, tight, storyboard, 30);
    t.scenes.slice(1).forEach((scene) => {
      const prevPhrases = scene.prev!.scene.phraseIds.map((id) =>
        t.phrases.find((p) => p.id === id)!,
      );
      expect(scene.from).toBeGreaterThanOrEqual(prevPhrases.at(-1)!.to);
    });
  });
});
