import { describe, expect, it } from 'vitest';
import { pickNextEpisode, readyIds } from './nextEpisode';

describe('readyIds', () => {
  it('keeps published ep-<id> releases and drops drafts and odd tags', () => {
    expect(
      readyIds([
        { tagName: 'ep-2026-12-10-face-id', isDraft: false },
        { tagName: 'ep-2026-12-10-half-uploaded', isDraft: true },
        { tagName: 'v1.0', isDraft: false },
        { tagName: 'ep-../etc', isDraft: false },
      ]),
    ).toEqual(['2026-12-10-face-id']);
  });
});

describe('pickNextEpisode', () => {
  const posted = (episodeId: string, platform = 'instagram') => ({ episodeId, platform });

  it('picks the oldest ready episode not yet posted', () => {
    const ready = ['2026-12-11-b', '2026-12-08-whatsapp-cant-read', '2026-12-10-a'];
    expect(pickNextEpisode(ready, [posted('2026-12-08-whatsapp-cant-read')])).toBe('2026-12-10-a');
  });

  it('ignores posts on other platforms', () => {
    expect(pickNextEpisode(['2026-12-10-a'], [posted('2026-12-10-a', 'youtube')])).toBe(
      '2026-12-10-a',
    );
  });

  it('returns null when everything ready is already posted', () => {
    expect(pickNextEpisode(['2026-12-10-a'], [posted('2026-12-10-a')])).toBeNull();
    expect(pickNextEpisode([], [])).toBeNull();
  });
});
