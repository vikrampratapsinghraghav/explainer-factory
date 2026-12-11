import { describe, expect, it } from 'vitest';
import { beatFrame } from '../logic/timeline';
import { simScript, simTimeline } from './fixtures';
import { circuit2SoundCues, RISER_LEAD } from './sound2';
import { storyPoints } from './story';
import { wordTimes } from './wordTiming';

const cues = circuit2SoundCues(simScript, simTimeline, null);
const at = (sound: string, frame: number) => cues.find((c) => c.sound === sound && c.at === frame);
const points = storyPoints(simScript, simTimeline);

describe('circuit2SoundCues', () => {
  it('swipes into every scene except the first and the flash scene', () => {
    for (const s of simTimeline.scenes.slice(1)) {
      if (s.index === points.flashScene) continue;
      expect(at('swipe', s.from)?.volume).toBe(0.5);
    }
  });

  it('hits an impact instead of a swipe on the myth flip', () => {
    const flash = simTimeline.scenes[points.flashScene ?? -1];
    expect(flash).toBeDefined();
    if (!flash) return;
    expect(at('impact', flash.from)?.volume).toBe(0.7);
    expect(at('swipe', flash.from)).toBeUndefined();
  });

  it('ends the riser on the reveal scene', () => {
    const reveal = simTimeline.scenes[points.revealScene];
    expect(reveal && at('riser', reveal.from - RISER_LEAD)?.volume).toBe(0.35);
  });

  it('ticks each highlight word, with an impact when it has a number', () => {
    for (const phrase of simTimeline.phrases) {
      const stamp = wordTimes(phrase, null).find((w) => w.emphasis);
      if (!stamp) continue;
      expect(at('softTick', stamp.from)?.volume).toBe(0.4);
      if (/\d/.test(phrase.highlight ?? '')) expect(at('impact', stamp.from)?.volume).toBe(0.6);
    }
  });

  it('glitches when a node goes into error', () => {
    for (const s of simTimeline.scenes) {
      if (s.scene.type !== 'diagram') continue;
      for (const b of s.scene.props.beats) {
        if (b.do === 'state' && b.state === 'error') {
          expect(at('glitch', beatFrame(b, simTimeline.phrases))?.volume).toBe(0.5);
        }
      }
    }
  });

  it('drops the old slide whoosh but keeps beat sounds', () => {
    for (const s of simTimeline.scenes) expect(at('whoosh', s.from)).toBeUndefined();
    expect(cues.some((c) => c.sound === 'buzz' || c.sound === 'pop')).toBe(true);
  });

  it('is sorted with no duplicates', () => {
    expect([...cues].sort((a, b) => a.at - b.at)).toEqual(cues);
    const keys = cues.map((c) => `${c.sound}@${c.at}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
