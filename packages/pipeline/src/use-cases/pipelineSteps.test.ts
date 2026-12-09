import { describe, expect, it } from 'vitest';
import { checkEpisodeGate, decideNextPost } from './pipelineSteps';

const files = (map: Record<string, string>) => async (path: string) => map[path];

const releases = JSON.stringify([
  { tagName: 'ep-2026-12-08-whatsapp-cant-read', isDraft: false },
  { tagName: 'ep-2026-12-10-face-id', isDraft: false },
]);
const published = JSON.stringify([
  {
    episodeId: '2026-12-09-ocean-cables',
    platform: 'instagram',
    account: 'techsimply',
    mediaId: 'm1',
    publishedAt: '2026-12-10T03:30:00.000Z',
  },
]);

describe('decideNextPost', () => {
  const read = files({ 'r.json': releases, 'p.json': published });
  const input = { releasesPath: 'r.json', publishedPath: 'p.json', ignoreSlot: false };

  it('names the oldest ready episode when the slot is open', async () => {
    const now = new Date('2026-12-10T06:30:00Z');
    expect(await decideNextPost({ ...input, now }, read)).toEqual({
      post: true,
      episodeId: '2026-12-08-whatsapp-cant-read',
    });
  });

  it('holds when the slot is closed, unless told to ignore it', async () => {
    const now = new Date('2026-12-10T04:00:00Z');
    expect(await decideNextPost({ ...input, now }, read)).toMatchObject({ post: false });
    expect(await decideNextPost({ ...input, now, ignoreSlot: true }, read)).toMatchObject({
      post: true,
    });
  });

  it('says so when nothing is ready', async () => {
    const empty = files({ 'r.json': '[]', 'p.json': published });
    const now = new Date('2026-12-10T09:30:00Z');
    expect(await decideNextPost({ ...input, now }, empty)).toEqual({
      post: false,
      reason: 'no ready episode left to post',
    });
  });

  it('fails loudly when published.json is unreadable', async () => {
    const bad = files({ 'r.json': releases, 'p.json': '{"x":1}' });
    await expect(decideNextPost({ ...input, now: new Date() }, bad)).rejects.toThrow('p.json');
  });
});

describe('checkEpisodeGate', () => {
  it('reads both QA reports from the episode folder', async () => {
    const read = files({
      'ep/qa/sync.json': '{"pass":true}',
      'ep/qa/script-review.json': '{"pass":false}',
    });
    expect(await checkEpisodeGate('ep', read)).toEqual(['qa/script-review.json: pass is not true']);
  });

  it('treats a file that is not JSON as unreadable', async () => {
    const read = files({ 'ep/qa/sync.json': 'oops', 'ep/qa/script-review.json': '{"pass":true}' });
    expect(await checkEpisodeGate('ep', read)).toEqual(['qa/sync.json: missing or unreadable']);
  });
});
