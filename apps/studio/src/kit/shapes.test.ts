import { NODE_KINDS } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { nodeBox } from '../theme/tokens';
import { VIEW } from './shapes';

describe('icon boxes', () => {
  it('match the shape of the art they show, so icons are never squashed', () => {
    for (const kind of NODE_KINDS) {
      if (kind === 'phone') continue;
      const [, , vw, vh] = VIEW[kind] ?? [0, 0, 200, 200];
      const { w, h } = nodeBox(kind);
      expect(w / h, kind).toBeCloseTo(vw / vh, 1);
    }
  });
});
