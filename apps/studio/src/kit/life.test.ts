import { describe, expect, it } from 'vitest';
import { eyesFor, idle, moodFor } from './life';

describe('idle', () => {
  it('is the same for the same frame and seed (renders are deterministic)', () => {
    expect(idle(123, 'server')).toEqual(idle(123, 'server'));
  });

  it('bobs gently, never more than 4 px', () => {
    const bobs = Array.from({ length: 300 }, (_, f) => idle(f, 'srv').bobPx);
    expect(Math.max(...bobs.map(Math.abs))).toBeLessThanOrEqual(4);
    expect(new Set(bobs.map((b) => Math.round(b))).size).toBeGreaterThan(2);
  });

  it('blinks briefly: eyes are closed well under 10% of the time, but they do close', () => {
    const closed = Array.from({ length: 300 }, (_, f) => idle(f, 'srv').blinking).filter(
      Boolean,
    ).length;
    expect(closed).toBeGreaterThan(0);
    expect(closed / 300).toBeLessThan(0.1);
  });

  it('gives different nodes different rhythms so they do not move in lockstep', () => {
    const blinksA = Array.from({ length: 300 }, (_, f) => idle(f, 'you').blinking);
    const blinksB = Array.from({ length: 300 }, (_, f) => idle(f, 'friend').blinking);
    expect(blinksA).not.toEqual(blinksB);
  });

  it('pulses between 0 and 1 for lights', () => {
    const pulses = Array.from({ length: 60 }, (_, f) => idle(f, 'srv').pulse);
    expect(Math.min(...pulses)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...pulses)).toBeLessThanOrEqual(1);
  });
});

describe('moodFor', () => {
  it('maps node states to faces', () => {
    expect(moodFor('normal')).toBe('happy');
    expect(moodFor('active')).toBe('excited');
    expect(moodFor('offline')).toBe('asleep');
    expect(moodFor('error')).toBe('worried');
    expect(moodFor('done')).toBe('proud');
  });
});

describe('eyesFor', () => {
  it('draws the LED eyes that act out each mood', () => {
    expect(eyesFor('happy', false)).toBe('open');
    expect(eyesFor('excited', false)).toBe('wide');
    expect(eyesFor('asleep', false)).toBe('dash');
    expect(eyesFor('worried', false)).toBe('worried');
    expect(eyesFor('proud', false)).toBe('arc');
  });

  it('shuts the eyes while blinking, whatever the mood', () => {
    expect(eyesFor('happy', true)).toBe('dash');
    expect(eyesFor('worried', true)).toBe('dash');
  });
});
