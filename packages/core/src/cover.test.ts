import { describe, expect, it } from 'vitest';
import { CoverSchema } from './cover';

const valid = {
  title: "A stranger's iPhone finds it",
  highlight: "stranger's iPhone",
  tag: 'HOW AIRTAGS WORK',
  nodes: ['tag', 'phone'],
};

describe('CoverSchema', () => {
  it('accepts a 3–6 word hook with 1–3 kit icons', () => {
    expect(CoverSchema.parse(valid)).toEqual(valid);
    expect(CoverSchema.parse({ title: 'It only listens', nodes: ['satellite'] }).nodes).toEqual([
      'satellite',
    ]);
  });

  it('rejects titles shorter than 3 or longer than 6 words', () => {
    expect(CoverSchema.safeParse({ ...valid, title: 'Too short' }).success).toBe(false);
    expect(
      CoverSchema.safeParse({ ...valid, title: 'one two three four five six seven' }).success,
    ).toBe(false);
  });

  it('needs 1 to 3 known kit icons', () => {
    expect(CoverSchema.safeParse({ ...valid, nodes: [] }).success).toBe(false);
    expect(CoverSchema.safeParse({ ...valid, nodes: ['tag', 'tag', 'tag', 'tag'] }).success).toBe(
      false,
    );
    expect(CoverSchema.safeParse({ ...valid, nodes: ['toaster'] }).success).toBe(false);
  });

  it('requires the highlight to be part of the title', () => {
    const result = CoverSchema.safeParse({ ...valid, highlight: 'Android' });
    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('highlight');
  });
});
