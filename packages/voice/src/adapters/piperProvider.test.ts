import { describe, expect, it, vi } from 'vitest';
import { createPiperProvider } from './piperProvider';
import type { RunProcess } from '@ef/core/node';

const options = (run: RunProcess) => ({
  pythonBin: '/venv/bin/python',
  modelPath: '/models/hi_IN-pratham-medium.onnx',
  cliDir: '/repo/packages/voice/python',
  modelVersion: 'v1',
  run,
});

describe('createPiperProvider', () => {
  it('names the voice after the model file and its version', () => {
    expect(createPiperProvider(options(vi.fn())).voiceId).toBe('hi_IN-pratham-medium@v1');
  });

  it('sends all phrases as JSON lines to one tts_cli call', async () => {
    const run = vi.fn<RunProcess>().mockResolvedValue({ code: 0, stdout: '', stderr: '' });
    await createPiperProvider(options(run)).synthesize(
      [
        { key: 'aa', text: 'एक' },
        { key: 'bb', text: 'दो' },
      ],
      '/ep/voice/clips',
    );
    expect(run).toHaveBeenCalledOnce();
    const [command, args, opts] = run.mock.calls[0]!;
    expect(command).toBe('/venv/bin/python');
    expect(args).toEqual([
      '-m',
      'tts_cli',
      '--engine',
      'piper',
      '--model',
      '/models/hi_IN-pratham-medium.onnx',
      '--out-dir',
      '/ep/voice/clips',
    ]);
    expect(opts.cwd).toBe('/repo/packages/voice/python');
    expect(opts.stdin.split('\n').map((l) => JSON.parse(l))).toEqual([
      { key: 'aa', text: 'एक' },
      { key: 'bb', text: 'दो' },
    ]);
  });

  it('skips the process when there is nothing to synthesize', async () => {
    const run = vi.fn<RunProcess>();
    await createPiperProvider(options(run)).synthesize([], '/out');
    expect(run).not.toHaveBeenCalled();
  });

  it('surfaces the engine error output', async () => {
    const run = vi
      .fn<RunProcess>()
      .mockResolvedValue({ code: 2, stdout: '', stderr: 'model not found\n' });
    await expect(
      createPiperProvider(options(run)).synthesize([{ key: 'aa', text: 'x' }], '/o'),
    ).rejects.toThrow('piper failed (exit 2): model not found');
  });
});
