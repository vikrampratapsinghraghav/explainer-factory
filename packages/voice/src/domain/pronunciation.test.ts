import { describe, expect, it } from 'vitest';
import { applyPronunciations, type PronunciationDictionary } from './pronunciation';

const dict = (entries: PronunciationDictionary['entries']): PronunciationDictionary => ({
  language: 'hi',
  entries,
});

describe('applyPronunciations', () => {
  it('replaces approved whole words', () => {
    const d = dict([{ word: 'किलोवाट', say: 'किलो वाट', approved: true }]);
    expect(applyPronunciations('एक किलोवाट बिजली', d)).toBe('एक किलो वाट बिजली');
  });

  it('skips entries not yet approved by ear', () => {
    const d = dict([{ word: 'मीटर', say: 'मी टर', approved: false }]);
    expect(applyPronunciations('मीटर', d)).toBe('मीटर');
  });

  it('does not touch a word inside a longer Devanagari word (matras count as letters)', () => {
    const d = dict([{ word: 'बिल', say: 'बील', approved: true }]);
    expect(applyPronunciations('बिजली बिलों का बिल', d)).toBe('बिजली बिलों का बील');
  });

  it('prefers the longer entry when entries overlap', () => {
    const d = dict([
      { word: 'ए सी', say: 'एसी', approved: true },
      { word: 'ए', say: 'ऐ', approved: true },
    ]);
    expect(applyPronunciations('ए सी चलेगा', d)).toBe('एसी चलेगा');
  });

  it('treats regex characters in words literally', () => {
    const d = dict([{ word: '1.5', say: 'डेढ़', approved: true }]);
    expect(applyPronunciations('1.5 टन, 125 टन', d)).toBe('डेढ़ टन, 125 टन');
  });
});
