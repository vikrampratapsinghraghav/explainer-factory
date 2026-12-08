import { describe, expect, it } from 'vitest';
import { script, storyboard, timing } from './fixtures';
import { buildTimeline } from './timeline';
import { musicVolume, recapItemFrames, soundCues } from './sound';

const timeline = buildTimeline(script, timing, storyboard, 30);

describe('soundCues', () => {
  const cues = soundCues(timeline);

  it('whooshes on scene slides but not on cuts between diagrams', () => {
    const whooshes = cues.filter((c) => c.sound === 'whoosh' && c.volume >= 0.4).map((c) => c.at);
    expect(whooshes).toEqual([timeline.scenes[1]!.from, timeline.scenes[3]!.from]);
  });

  it('dings when ticks change, and swishes when a packet leaves', () => {
    expect(cues).toContainEqual({ sound: 'ding', at: 108, volume: 0.45 });
    expect(cues.some((c) => c.sound === 'whoosh' && c.at === 93 && c.volume < 0.4)).toBe(true);
  });

  it('ticks once per recap item, when its checkmark appears', () => {
    const ticks = cues.filter((c) => c.sound === 'tick').map((c) => c.at);
    expect(ticks).toEqual(recapItemFrames(timeline.scenes[3]!, timeline).map((f) => f + 8));
  });

  it('is sorted by time', () => {
    const frames = cues.map((c) => c.at);
    expect(frames).toEqual([...frames].sort((a, b) => a - b));
  });
});

describe('soundCues for chat bubbles and locks', () => {
  it('pops for a sent bubble, buzzes for a received one and clicks for a locked packet', () => {
    const sb = structuredClone(storyboard);
    const scene = sb.scenes[1]!;
    if (scene.type !== 'diagram') throw new Error('fixture changed');
    scene.props.beats = [
      { phrase: 'p2', at: 0, do: 'bubble', node: 'you', text: 'hi' },
      { phrase: 'p2', at: 0.5, do: 'bubble', node: 'srv', text: 'hi', mine: false },
      { phrase: 'p3', at: 0, do: 'send', link: 'l1', packet: 'encrypted' },
    ];
    const cues = soundCues(buildTimeline(script, timing, sb, 30));
    expect(cues).toContainEqual({ sound: 'pop', at: 48, volume: 0.5 });
    expect(cues).toContainEqual({ sound: 'buzz', at: 63, volume: 0.6 });
    expect(cues).toContainEqual({ sound: 'click', at: 93, volume: 0.6 });
  });
});

describe('musicVolume', () => {
  it('fades in, dips under speech, and fades out at the end', () => {
    const { phrases, durationInFrames } = timeline;
    expect(musicVolume(0, phrases, durationInFrames)).toBe(0);
    const speaking = musicVolume(phrases[1]!.from + 10, phrases, durationInFrames);
    const between = musicVolume(phrases[1]!.to + 12, phrases, durationInFrames);
    expect(speaking).toBeLessThan(between);
    expect(speaking).toBeGreaterThan(0);
    expect(musicVolume(durationInFrames - 1, phrases, durationInFrames)).toBeLessThan(0.02);
  });
});
