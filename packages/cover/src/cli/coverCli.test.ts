import { describe, expect, it, vi } from 'vitest';
import { runCoverCli } from './coverCli';

const deps = () => ({
  cover: vi.fn().mockResolvedValue({ skipped: false, outFile: 'episodes/x/cover.png' }),
  grid: vi.fn().mockResolvedValue({ outFile: 'episodes/covers-grid.png', count: 10 }),
  brand: vi.fn().mockResolvedValue(['brand/instagram/profile-picture.png']),
  out: vi.fn(),
  err: vi.fn(),
});

describe('runCoverCli', () => {
  it('renders one episode cover, with --force', async () => {
    const d = deps();
    expect(await runCoverCli(['episodes/x'], d)).toBe(0);
    expect(d.cover).toHaveBeenCalledWith('episodes/x', false);
    expect(d.out).toHaveBeenCalledWith('cover ready: episodes/x/cover.png');
    await runCoverCli(['episodes/x', '--force'], d);
    expect(d.cover).toHaveBeenLastCalledWith('episodes/x', true);
  });

  it('reports a skipped cover', async () => {
    const d = deps();
    d.cover.mockResolvedValueOnce({ skipped: true, outFile: 'episodes/x/cover.png' });
    await runCoverCli(['episodes/x'], d);
    expect(d.out).toHaveBeenCalledWith(
      'up to date: episodes/x/cover.png (use --force to render again)',
    );
  });

  it('renders the grid and the brand kit', async () => {
    const d = deps();
    expect(await runCoverCli(['grid', 'episodes'], d)).toBe(0);
    expect(d.grid).toHaveBeenCalledWith('episodes');
    expect(d.out).toHaveBeenCalledWith('grid ready: episodes/covers-grid.png (10 covers)');
    expect(await runCoverCli(['brand', 'brand/instagram', 'episodes'], d)).toBe(0);
    expect(d.brand).toHaveBeenCalledWith('brand/instagram', 'episodes');
    expect(d.out).toHaveBeenCalledWith('written: brand/instagram/profile-picture.png');
  });

  it('prints usage for wrong arguments and fails on errors', async () => {
    const d = deps();
    expect(await runCoverCli([], d)).toBe(2);
    expect(await runCoverCli(['grid'], d)).toBe(2);
    expect(await runCoverCli(['brand', 'brand/instagram'], d)).toBe(2);
    expect(await runCoverCli(['a', 'b'], d)).toBe(2);
    d.cover.mockRejectedValueOnce(new Error('boom'));
    expect(await runCoverCli(['episodes/x'], d)).toBe(1);
    expect(d.err).toHaveBeenCalledWith('cover failed: boom');
  });
});
