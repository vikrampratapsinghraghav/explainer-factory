import { describe, expect, it, vi } from 'vitest';
import { runRenderCli } from './renderCli';

const deps = (result = { skipped: false, outFile: 'episodes/x/video.mp4' }) => ({
  render: vi.fn().mockResolvedValue(result),
  out: vi.fn(),
  err: vi.fn(),
});

describe('runRenderCli', () => {
  it('renders and prints where the video is', async () => {
    const d = deps();
    expect(await runRenderCli(['episodes/x'], d)).toBe(0);
    expect(d.render).toHaveBeenCalledWith('episodes/x', false, 'circuit');
    expect(d.out).toHaveBeenCalledWith('video ready: episodes/x/video.mp4');
  });

  it('passes --force and reports a skip', async () => {
    const d = deps({ skipped: true, outFile: 'episodes/x/video.mp4' });
    expect(await runRenderCli(['episodes/x', '--force'], d)).toBe(0);
    expect(d.render).toHaveBeenCalledWith('episodes/x', true, 'circuit');
    expect(d.out).toHaveBeenCalledWith(
      'up to date: episodes/x/video.mp4 (use --force to render again)',
    );
  });

  it('prints usage for wrong arguments and fails on errors', async () => {
    const d = deps();
    expect(await runRenderCli([], d)).toBe(2);
    d.render.mockRejectedValueOnce(new Error('boom'));
    expect(await runRenderCli(['episodes/x'], d)).toBe(1);
    expect(d.err).toHaveBeenCalledWith('render failed: boom');
  });

  it('passes --style circuit2', async () => {
    const d = deps();
    expect(await runRenderCli(['episodes/x', '--style', 'circuit2', '--force'], d)).toBe(0);
    expect(d.render).toHaveBeenCalledWith('episodes/x', true, 'circuit2');
  });

  it('rejects an unknown or missing style', async () => {
    const d = deps();
    expect(await runRenderCli(['episodes/x', '--style', 'neon'], d)).toBe(2);
    expect(await runRenderCli(['episodes/x', '--style'], d)).toBe(2);
    expect(d.render).not.toHaveBeenCalled();
  });
});
