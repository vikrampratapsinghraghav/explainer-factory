import { NODE_KINDS } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { bubbleSpot } from './bubbleSpot';

describe('bubbleSpot', () => {
  it('puts a phone bubble on its screen', () => {
    expect(bubbleSpot('phone')).toBe('screen');
  });

  it('floats every other node’s bubble above it, so satellites and servers can speak too', () => {
    for (const kind of NODE_KINDS.filter((k) => k !== 'phone')) {
      expect(bubbleSpot(kind), kind).toBe('above');
    }
  });
});
