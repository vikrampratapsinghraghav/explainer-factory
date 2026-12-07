import { SLOTS } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { slotCenter, tokens } from './tokens';

describe('slotCenter', () => {
  const { stage } = tokens.zone;

  it('keeps every slot inside the stage', () => {
    for (const slot of SLOTS) {
      const { x, y } = slotCenter(slot);
      expect(x).toBeGreaterThanOrEqual(stage.left);
      expect(x).toBeLessThanOrEqual(stage.right);
      expect(y).toBeGreaterThanOrEqual(stage.top);
      expect(y).toBeLessThanOrEqual(stage.bottom);
    }
  });

  it('gives every slot its own place', () => {
    const places = new Set(SLOTS.map((slot) => JSON.stringify(slotCenter(slot))));
    expect(places.size).toBe(SLOTS.length);
  });

  it('puts left of center left of right', () => {
    expect(slotCenter('left').x).toBeLessThan(slotCenter('center').x);
    expect(slotCenter('center').x).toBeLessThan(slotCenter('right').x);
    expect(slotCenter('top').y).toBeLessThan(slotCenter('bottom').y);
  });
});
