import { describe, expect, it } from 'vitest';
import { gateEpisode } from './qaGate';

describe('gateEpisode', () => {
  it('passes when both reviews pass', () => {
    expect(gateEpisode({ pass: true }, { pass: true })).toEqual([]);
  });

  it('names each failing or missing review', () => {
    expect(gateEpisode({ pass: false }, undefined)).toEqual([
      'qa/sync.json: pass is not true',
      'qa/script-review.json: missing or unreadable',
    ]);
  });

  it('rejects a file without a boolean pass', () => {
    expect(gateEpisode({ pass: 'yes' }, { pass: true })).toEqual([
      'qa/sync.json: missing or unreadable',
    ]);
  });
});
