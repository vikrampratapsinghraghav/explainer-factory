import { describe, expect, it, vi } from 'vitest';
import { runVoiceCli, type VoiceCliDeps } from './voiceCli';

const result = {
  episodeDir: 'episodes/x',
  phrases: 3,
  synthesized: 2,
  reused: 1,
  durationMs: 4200,
};

function deps(make: VoiceCliDeps['make'] = vi.fn().mockResolvedValue(result)) {
  return { make, out: vi.fn(), err: vi.fn() };
}

describe('runVoiceCli', () => {
  it('runs make and prints a summary', async () => {
    const d = deps();
    expect(await runVoiceCli(['make', 'episodes/x/script.json'], d)).toBe(0);
    expect(d.make).toHaveBeenCalledWith('episodes/x/script.json');
    expect(d.out).toHaveBeenCalledWith(
      'voice ready in episodes/x: 3 phrases (2 new, 1 reused), 4.2 s',
    );
  });

  it('prints usage for wrong arguments', async () => {
    const d = deps();
    expect(await runVoiceCli(['make'], d)).toBe(2);
    expect(await runVoiceCli(['speak', 'a'], d)).toBe(2);
    expect(d.err).toHaveBeenCalledWith(expect.stringContaining('usage: voice make'));
    expect(d.make).not.toHaveBeenCalled();
  });

  it('reports failures with exit code 1', async () => {
    const d = deps(vi.fn().mockRejectedValue(new Error('piper failed')));
    expect(await runVoiceCli(['make', 's.json'], d)).toBe(1);
    expect(d.err).toHaveBeenCalledWith('voice make failed: piper failed');
  });
});
