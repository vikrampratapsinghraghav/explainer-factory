import { describe, expect, it } from 'vitest';
import { parseQueue, pickIdeas } from './ideaQueue';

const md = `# Idea queue

- [x] 11 · Fake "From" address — Anyone can send an email "from" your bank.
- [ ] 14 · Optimized charging — Your iPhone pauses at 80% on purpose.
- [ ] 15 · SIM swap and passkeys — One phone call can steal your text codes.
not a queue line
- [ ] N3 · Brand new idea — A hook.
`;

describe('parseQueue', () => {
  it('reads every checkbox line with its number, title and state', () => {
    expect(parseQueue(md)).toEqual([
      { number: '11', title: 'Fake "From" address', done: true },
      { number: '14', title: 'Optimized charging', done: false },
      { number: '15', title: 'SIM swap and passkeys', done: false },
      { number: 'N3', title: 'Brand new idea', done: false },
    ]);
  });
});

describe('pickIdeas', () => {
  it('picks the first open ideas in order and counts what is left', () => {
    const { picked, remaining } = pickIdeas(md, 2);
    expect(picked.map((i) => i.number)).toEqual(['14', '15']);
    expect(remaining).toBe(1);
  });

  it('picks fewer when the queue runs short', () => {
    expect(pickIdeas(md, 5)).toMatchObject({ remaining: 0 });
    expect(pickIdeas(md, 5).picked).toHaveLength(3);
  });
});
