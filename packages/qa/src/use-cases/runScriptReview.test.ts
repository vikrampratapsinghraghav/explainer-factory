import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { runScriptReview } from './runScriptReview';

// The proposed "WhatsApp delivers it, but can't read it" script (not an episode yet).
const FIXTURE = join(import.meta.dirname, '../../fixtures/whatsapp-cant-read/script.json');

const statusOf = (checks: { id: string; status: string }[], id: string) =>
  checks.find((c) => c.id === id)?.status;

describe('runScriptReview', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-qa-script-'));
    await copyFile(FIXTURE, join(dir, 'script.json'));
  });

  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('reviews script.json and writes qa/script-review.json', async () => {
    const review = await runScriptReview(dir);
    expect(statusOf(review.checks, 'section-order')).toBe('pass');
    expect(statusOf(review.checks, 'storyboard')).toBe('skip');
    const saved = await readJsonFile(
      join(dir, 'qa/script-review.json'),
      z.object({ pass: z.boolean(), checks: z.array(z.object({ id: z.string() })) }),
    );
    expect(saved.pass).toBe(review.pass);
    expect(saved.checks.length).toBe(review.checks.length);
  });

  it('flags the unexplained "servers" and the unsourced 100 in the proposed script', async () => {
    const review = await runScriptReview(dir);
    expect(statusOf(review.checks, 'jargon')).toBe('fail');
    expect(statusOf(review.checks, 'unsourced-numbers')).toBe('warn');
    expect(review.pass).toBe(false);
  });

  it('reads storyboard.json when present and names a broken one', async () => {
    await writeJsonFile(join(dir, 'storyboard.json'), { episodeId: 'nope' });
    await expect(runScriptReview(dir)).rejects.toThrow(/storyboard\.json is invalid/);
  });

  it('checks cover.json when present, so a bad cover fails before render', async () => {
    await writeJsonFile(join(dir, 'cover.json'), {
      title: '4 clues find you, not just GPS',
      nodes: ['phone'],
    });
    await expect(runScriptReview(dir)).rejects.toThrow(/cover\.json is invalid/);
    await writeJsonFile(join(dir, 'cover.json'), { title: '4 clues find you', nodes: ['phone'] });
    await expect(runScriptReview(dir)).resolves.toBeDefined();
  });

  it('names script.json when it is missing', async () => {
    await rm(join(dir, 'script.json'));
    await expect(runScriptReview(dir)).rejects.toThrow(/script\.json/);
  });
});
