import { describe, expect, it, vi } from 'vitest';
import { createPythonTtsProvider } from './pythonTtsProvider';
import type { RunProcess } from '@ef/core/node';

const options = (run: RunProcess) => ({
  engine: 'piper' as const,
  pythonBin: '/venv/bin/python',
  modelPath: '/models/hi_IN-pratham-medium.onnx',
  cliDir: '/repo/packages/voice/python',
  modelVersion: 'v1',
  run,
});

describe('createPiperProvider', () => {
  it('names the voice after the model file and its version', () => {
    expect(createPythonTtsProvider(options(vi.fn())).voiceId).toBe('hi_IN-pratham-medium@v1');
  });

  it('sends all phrases as JSON lines to one tts_cli call', async () => {
    const run = vi.fn<RunProcess>().mockResolvedValue({ code: 0, stdout: '', stderr: '' });
    await createPythonTtsProvider(options(run)).synthesize(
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
    await createPythonTtsProvider(options(run)).synthesize([], '/out');
    expect(run).not.toHaveBeenCalled();
  });

  it('surfaces the engine error output', async () => {
    const run = vi
      .fn<RunProcess>()
      .mockResolvedValue({ code: 2, stdout: '', stderr: 'model not found\n' });
    await expect(
      createPythonTtsProvider(options(run)).synthesize([{ key: 'aa', text: 'x' }], '/o'),
    ).rejects.toThrow('piper failed (exit 2): model not found');
  });

  it('runs Kokoro with its voices file and voice, and names the voice after it', async () => {
    const run = vi.fn<RunProcess>().mockResolvedValue({ code: 0, stdout: '', stderr: '' });
    const kokoro = createPythonTtsProvider({
      ...options(run),
      engine: 'kokoro',
      modelPath: '/models/kokoro-v1.0.onnx',
      voicesPath: '/models/voices-v1.0.bin',
      voice: 'af_heart',
    });
    expect(kokoro.id).toBe('kokoro');
    expect(kokoro.voiceId).toBe('af_heart@v1');
    await kokoro.synthesize([{ key: 'aa', text: 'hi' }], '/out');
    expect(run.mock.calls[0]![1]).toEqual([
      '-m',
      'tts_cli',
      '--engine',
      'kokoro',
      '--model',
      '/models/kokoro-v1.0.onnx',
      '--voices',
      '/models/voices-v1.0.bin',
      '--voice',
      'af_heart',
      '--out-dir',
      '/out',
    ]);
  });
});
