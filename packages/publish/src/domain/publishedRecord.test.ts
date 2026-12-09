import { describe, expect, it } from 'vitest';
import { buildPublishedRecord, episodeIdFromPath, mergePublished } from './publishedRecord';

const row = (over: Record<string, unknown>) => ({
  status: 'published',
  account: 'techsimply',
  platform: 'instagram',
  username: 'techsimply.explained',
  file: '/x/episodes/2026-12-09-ocean-cables/video.mp4',
  mediaId: 'm1',
  permalink: 'https://www.instagram.com/reel/A/',
  time: '2026-12-08T11:33:27.194Z',
  ...over,
});

describe('episodeIdFromPath', () => {
  it('reads the episode folder for episodes/<id>/video.mp4', () => {
    expect(episodeIdFromPath('/a/episodes/2026-12-07-whatsapp-message/video.mp4')).toBe(
      '2026-12-07-whatsapp-message',
    );
  });

  it('reads the file name for a copied <id>.mp4', () => {
    expect(episodeIdFromPath('/tmp/queue/2026-12-09-gmail-undo-send.mp4')).toBe(
      '2026-12-09-gmail-undo-send',
    );
  });

  it('returns null when the path names no episode', () => {
    expect(episodeIdFromPath('/tmp/clip.mp4')).toBeNull();
  });
});

describe('buildPublishedRecord', () => {
  it('keeps only published rows, one per media id, oldest first', () => {
    const record = buildPublishedRecord([
      row({
        mediaId: 'm2',
        time: '2026-12-09T05:03:29.000Z',
        file: '/q/2026-12-09-incognito-not-hidden.mp4',
      }),
      row({ status: 'failed', mediaId: undefined, permalink: undefined }),
      row({}),
      row({}),
    ]);
    expect(record).toEqual([
      {
        episodeId: '2026-12-09-ocean-cables',
        platform: 'instagram',
        account: 'techsimply',
        username: 'techsimply.explained',
        mediaId: 'm1',
        permalink: 'https://www.instagram.com/reel/A/',
        publishedAt: '2026-12-08T11:33:27.194Z',
      },
      expect.objectContaining({ episodeId: '2026-12-09-incognito-not-hidden', mediaId: 'm2' }),
    ]);
  });

  it('marks posts whose file names no episode as unknown', () => {
    expect(buildPublishedRecord([row({ file: '/tmp/clip.mp4' })])[0]?.episodeId).toBe('unknown');
  });
});

describe('mergePublished', () => {
  const entry = (mediaId: string, publishedAt: string, permalink?: string) => ({
    episodeId: '2026-12-09-ocean-cables',
    platform: 'instagram',
    account: 'techsimply',
    mediaId,
    publishedAt,
    ...(permalink === undefined ? {} : { permalink }),
  });

  it('keeps both sides once per media id, the log winning, oldest first', () => {
    const merged = mergePublished(
      [entry('b', '2026-12-09T00:00:00Z'), entry('a', '2026-12-08T00:00:00Z')],
      [entry('b', '2026-12-09T00:00:00Z', 'https://www.instagram.com/reel/B/')],
    );
    expect(merged.map((e) => e.mediaId)).toEqual(['a', 'b']);
    expect(merged[1]?.permalink).toBe('https://www.instagram.com/reel/B/');
  });
});
