import { NODE_KINDS } from '@ef/core';
import { describe, expect, it } from 'vitest';
import { nodeBox, tokens } from '../theme/tokens';
import {
  coverNodeScale,
  coverNodeXs,
  coverTitleFit,
  profileGrid,
  TITLE_LINE_HEIGHT,
} from './coverLayout';

const { cover } = tokens;
const HOOKS = [
  "WhatsApp can't read your chats",
  "A stranger's iPhone finds it",
  'Undo Send just waits',
  'Your phone only listens',
  'Incognito hides you from one person',
  '99 phones faked a traffic jam',
  'Netflix lives in a box nearby',
  'Your call went underwater',
  'Your phone is not listening',
  'Your card number? Never sent',
];

describe('coverTitleFit', () => {
  it('keeps every hook big and inside the title zone (survives the 1:1 crop)', () => {
    for (const hook of HOOKS) {
      const { size, lines } = coverTitleFit(hook);
      expect(size, hook).toBeGreaterThanOrEqual(cover.title.min);
      expect(size, hook).toBeLessThanOrEqual(cover.title.max);
      expect(lines * size * TITLE_LINE_HEIGHT, hook).toBeLessThanOrEqual(
        cover.titleBottom - cover.titleTop,
      );
    }
    expect(cover.titleTop).toBeGreaterThanOrEqual(cover.crop1x1.top);
  });

  it('uses the biggest size for a short hook', () => {
    expect(coverTitleFit('It only listens')).toEqual({ size: cover.title.max, lines: 2 });
  });

  it('drops to three smaller lines when two would need tiny text', () => {
    const { size, lines } = coverTitleFit('Your card number? Never sent');
    expect(lines).toBe(3);
    expect(size).toBeLessThan(cover.title.max);
  });

  it('falls back to the minimum for an overlong title', () => {
    expect(coverTitleFit('Supercalifragilistic expialidocious extraordinarily long').size).toBe(
      cover.title.min,
    );
  });
});

describe('cover icons', () => {
  it('spreads 1–3 icons evenly around the centre', () => {
    expect(coverNodeXs(1)).toEqual([540]);
    const two = coverNodeXs(2);
    expect(540 - (two[0] ?? 0)).toBe((two[1] ?? 0) - 540);
    const three = coverNodeXs(3);
    expect(three[1]).toBe(540);
    expect(540 - (three[0] ?? 0)).toBe((three[2] ?? 0) - 540);
  });

  it('scales every kit icon to fit its cell and the stage, never overlapping', () => {
    for (const count of [1, 2, 3]) {
      const cell = (tokens.video.width - 2 * cover.side) / count;
      for (const kind of NODE_KINDS) {
        const { w, h } = nodeBox(kind);
        const scale = coverNodeScale(kind, count);
        expect(w * scale, `${kind} × ${count}`).toBeLessThanOrEqual(cell - cover.nodeGap);
        expect(h * scale, `${kind} × ${count}`).toBeLessThanOrEqual(cover.stageHeight);
      }
    }
  });

  it('keeps the icon stage inside the 1:1 crop', () => {
    expect(cover.stageY - cover.stageHeight / 2).toBeGreaterThan(cover.titleBottom);
    expect(cover.stageY + cover.stageHeight / 2).toBeLessThanOrEqual(cover.crop1x1.bottom);
  });
});

describe('icon weight', () => {
  it('draws a tall phone no bigger in area than a square icon', () => {
    const square = nodeBox('server');
    const phone = nodeBox('phone');
    const squareArea = square.w * square.h * coverNodeScale('server', 2) ** 2;
    const phoneArea = phone.w * phone.h * coverNodeScale('phone', 2) ** 2;
    expect(phoneArea).toBeLessThanOrEqual(squareArea * 1.001);
  });
});

describe('profileGrid', () => {
  it('lays covers out 3 across in 4:5 cells, like the Instagram profile', () => {
    const grid = profileGrid(10);
    expect(grid.rows).toBe(4);
    expect(grid.cellH / grid.cellW).toBeCloseTo(5 / 4, 2);
    expect(3 * grid.cellW + 2 * grid.gap).toBe(tokens.video.width);
    expect(grid.height).toBe(4 * grid.cellH + 3 * grid.gap);
  });

  it('places cell i by row and column, newest first', () => {
    const grid = profileGrid(4);
    expect(grid.cell(0)).toEqual({ x: 0, y: 0 });
    expect(grid.cell(2)).toEqual({ x: 2 * (grid.cellW + grid.gap), y: 0 });
    expect(grid.cell(3)).toEqual({ x: 0, y: grid.cellH + grid.gap });
  });

  it('crops the 9:16 cover to the centre of the cell', () => {
    const grid = profileGrid(1);
    const scale = grid.cellW / tokens.video.width;
    expect(grid.coverScale).toBeCloseTo(scale, 6);
    expect(grid.coverTop).toBeCloseTo(-((tokens.video.height * scale - grid.cellH) / 2), 6);
  });
});

describe('single-icon ring', () => {
  it('keeps a lone icon, corners included, inside its ring', () => {
    for (const kind of NODE_KINDS) {
      const { w, h } = nodeBox(kind);
      const diagonal = Math.hypot(w, h) * coverNodeScale(kind, 1);
      expect(diagonal, kind).toBeLessThanOrEqual(cover.ring - 2 * cover.ringPad);
    }
    expect(cover.stageY - cover.ring / 2).toBeGreaterThan(cover.titleBottom);
    expect(cover.stageY + cover.ring / 2).toBeLessThanOrEqual(cover.crop1x1.bottom);
  });
});
