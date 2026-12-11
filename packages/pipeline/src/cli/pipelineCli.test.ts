import { describe, expect, it, vi } from 'vitest';
import { runPipelineCli, type PipelineCliDeps } from './pipelineCli';

function fakeDeps(over: Partial<PipelineCliDeps> = {}) {
  const lines: string[] = [];
  const errors: string[] = [];
  const deps: PipelineCliDeps = {
    next: vi.fn(async () => ({ post: true as const, episodeId: '2026-12-10-a' })),
    gate: vi.fn(async () => []),
    queue: vi.fn(async () => '- [ ] 14 · Optimized charging — hook\n'),
    now: () => new Date('2026-12-10T06:30:00Z'),
    out: (l) => lines.push(l),
    err: (l) => errors.push(l),
    ...over,
  };
  return { deps, lines, errors };
}

describe('runPipelineCli', () => {
  it('prints the next-post decision as JSON', async () => {
    const { deps, lines } = fakeDeps();
    const code = await runPipelineCli(
      ['next', '--releases', 'r.json', '--published', 'p.json', '--ignore-slot'],
      deps,
    );
    expect(code).toBe(0);
    expect(JSON.parse(lines[0] ?? '')).toEqual({ post: true, episodeId: '2026-12-10-a' });
    expect(deps.next).toHaveBeenCalledWith({
      releasesPath: 'r.json',
      publishedPath: 'p.json',
      now: new Date('2026-12-10T06:30:00Z'),
      ignoreSlot: true,
    });
  });

  it('fails the gate with every problem listed', async () => {
    const { deps, errors } = fakeDeps({ gate: async () => ['qa/sync.json: pass is not true'] });
    expect(await runPipelineCli(['gate', 'episodes/x'], deps)).toBe(1);
    expect(errors.join('\n')).toContain('qa/sync.json: pass is not true');
  });

  it('prints picked ideas and the count left', async () => {
    const { deps, lines } = fakeDeps();
    expect(await runPipelineCli(['ideas', 'docs/ideas/queue.md', '--count', '5'], deps)).toBe(0);
    expect(JSON.parse(lines[0] ?? '')).toMatchObject({ remaining: 0, picked: [{ number: '14' }] });
  });

  it('prints the month projection for measured minutes', async () => {
    const { deps, lines } = fakeDeps();
    expect(await runPipelineCli(['budget', '10'], deps)).toBe(0);
    expect(JSON.parse(lines[0] ?? '')).toEqual({ projected: 1550 + 930, limit: 1800, over: true });
  });

  it('returns 2 with usage on bad input', async () => {
    for (const argv of [
      [],
      ['next'],
      ['budget', 'ten'],
      ['gate'],
      ['ideas', 'q.md', '--count', '0'],
    ]) {
      const { deps, errors } = fakeDeps();
      expect(await runPipelineCli(argv, deps)).toBe(2);
      expect(errors[0]).toMatch(/^usage:/);
    }
  });

  it('returns 1 with the reason when a step throws', async () => {
    const { deps, errors } = fakeDeps({
      next: async () => Promise.reject(new Error('p.json not found')),
    });
    expect(await runPipelineCli(['next', '--releases', 'r', '--published', 'p'], deps)).toBe(1);
    expect(errors[0]).toBe('daily next failed: p.json not found');
  });
});
