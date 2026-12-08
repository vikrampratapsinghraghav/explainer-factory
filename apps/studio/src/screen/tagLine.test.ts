import { describe, expect, it } from 'vitest';
import { tagLine } from './tagLine';

describe('tagLine', () => {
  it('reads like a terminal prompt with a zero-padded step', () => {
    expect(tagLine('HOW WHATSAPP WORKS', 3, 7)).toBe('> how_whatsapp_works 03/07');
  });

  it('keeps two-digit steps as they are', () => {
    expect(tagLine('Bijli ka meter', 10, 12)).toBe('> bijli_ka_meter 10/12');
  });

  it('collapses runs of spaces into one underscore', () => {
    expect(tagLine('  cloud   storage ', 1, 3)).toBe('> cloud_storage 01/03');
  });
});
