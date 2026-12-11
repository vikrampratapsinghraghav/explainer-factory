import { describe, expect, it } from 'vitest';
import { simScript, simTimeline } from './fixtures';
import { accentFrames, longestGap, visualEvents } from './pacing';
import { wordTimes } from './wordTiming';

describe('longestGap', () => {
  it('measures from the start, between events and up to the end', () => {
    expect(longestGap([50, 70], 200)).toBe(130);
    expect(longestGap([], 90)).toBe(90);
  });
});

describe('accentFrames', () => {
  it('fills a long gap so nothing is still for more than two seconds', () => {
    const accents = accentFrames([0, 200], 200);
    expect(longestGap([0, 200, ...accents], 200)).toBeLessThanOrEqual(60);
  });

  it('adds nothing when events are already frequent', () => {
    expect(accentFrames([0, 30, 60, 90, 120], 120)).toEqual([]);
  });

  it('adds the fewest accents for a gap', () => {
    expect(accentFrames([0, 130], 130)).toHaveLength(2);
  });
});

describe('visualEvents', () => {
  const events = visualEvents(simScript, simTimeline, null);

  it('includes every scene start and beat, sorted and unique', () => {
    for (const s of simTimeline.scenes) expect(events).toContain(s.from);
    expect([...events].sort((a, b) => a - b)).toEqual(events);
    expect(new Set(events).size).toBe(events.length);
  });

  it('includes the stamp of each highlight word', () => {
    for (const phrase of simTimeline.phrases) {
      const stamp = wordTimes(phrase, null).find((w) => w.emphasis);
      if (stamp) expect(events).toContain(stamp.from);
    }
  });

  it('keeps SIM-swap within the two-second rule once accents are added', () => {
    const all = [...events, ...accentFrames(events, simTimeline.durationInFrames)];
    expect(longestGap(all, simTimeline.durationInFrames)).toBeLessThanOrEqual(60);
  });
});
