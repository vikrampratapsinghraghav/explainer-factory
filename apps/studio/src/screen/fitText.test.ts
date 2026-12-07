import { describe, expect, it } from 'vitest';
import { fitFontSize } from './fitText';

describe('fitFontSize', () => {
  it('keeps the full size when the text fits', () => {
    expect(fitFontSize('Step 1: to the server', 96, 56, 868, 2)).toBe(96);
  });

  it('shrinks a long title so it fits in two lines', () => {
    const size = fitFontSize(
      'What really happens inside the server when your friend is offline?',
      96,
      56,
      868,
      2,
    );
    expect(size).toBeLessThan(96);
    expect(size).toBeGreaterThanOrEqual(56);
  });

  it('never goes below the minimum', () => {
    expect(fitFontSize('word '.repeat(80), 96, 56, 868, 2)).toBe(56);
  });

  it('shrinks more for wider glyphs (titles use Nunito Black)', () => {
    const text = 'What happens when you hit Send?';
    expect(fitFontSize(text, 96, 56, 868, 2, 0.62)).toBeLessThan(fitFontSize(text, 96, 56, 868, 2));
  });
});
