import { ScriptSchema } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { simScript, simTimeline } from './fixtures';
import { storyPoints } from './story';

const sceneIndex = (id: string) => simTimeline.scenes.findIndex((s) => s.scene.id === id);
const sceneWith = (phrase: string) =>
  simTimeline.scenes.findIndex((s) => s.scene.phraseIds.includes(phrase));

describe('storyPoints', () => {
  it('puts the reveal on the scene with the first effect phrase', () => {
    expect(storyPoints(simScript, simTimeline).revealScene).toBe(sceneWith('p8'));
  });

  it('flashes into the scene right after the "most people think" phrase', () => {
    expect(storyPoints(simScript, simTimeline).flashScene).toBe(sceneIndex('number'));
  });

  it('falls back to the scene nearest 65 % when there is no effect section', () => {
    const script = ScriptSchema.parse({
      ...simScript,
      sections: simScript.sections.map((s) => (s.kind === 'effect' ? { ...s, kind: 'rule' } : s)),
    });
    const target = simTimeline.durationInFrames * 0.65;
    const nearest = simTimeline.scenes.reduce((best, s) =>
      Math.abs(s.from - target) < Math.abs(best.from - target) ? s : best,
    );
    expect(storyPoints(script, simTimeline).revealScene).toBe(nearest.index);
  });

  it('has no flash when no phrase states the myth', () => {
    const script = ScriptSchema.parse({
      ...simScript,
      sections: simScript.sections.map((s) => ({
        ...s,
        phrases: s.phrases.map((p) => ({
          ...p,
          caption: p.caption.replace(/most people/i, 'some'),
        })),
      })),
    });
    expect(storyPoints(script, simTimeline).flashScene).toBeNull();
  });
});
