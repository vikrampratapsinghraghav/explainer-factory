import { basename } from 'node:path';
import type { RunProcess } from '@ef/core/node';
import type { TtsProvider, TtsRequest } from '../ports/ttsProvider';

export interface PythonTtsOptions {
  /** Which engine the Python `tts_cli` runs. */
  engine: 'piper' | 'kokoro';
  pythonBin: string;
  /** Absolute path to the voice model (.onnx). */
  modelPath: string;
  /** Kokoro only: the voices file and the voice name (e.g. af_heart). */
  voicesPath?: string;
  voice?: string;
  /** Folder that contains the `tts_cli` Python package. */
  cliDir: string;
  /** Changes when the model file changes (e.g. size + mtime), so stale cached clips are not reused. */
  modelVersion: string;
  run: RunProcess;
  timeoutMs?: number;
}

/** A local engine through the Python `tts_cli`; loads the model once per batch. */
export function createPythonTtsProvider(options: PythonTtsOptions): TtsProvider {
  const { engine, pythonBin, modelPath, voicesPath, voice, cliDir, modelVersion, run } = options;
  const timeoutMs = options.timeoutMs ?? 10 * 60_000;
  const voiceArgs = [
    ...(voicesPath ? ['--voices', voicesPath] : []),
    ...(voice ? ['--voice', voice] : []),
  ];
  return {
    id: engine,
    voiceId: `${voice ?? basename(modelPath, '.onnx')}@${modelVersion}`,
    async synthesize(requests: TtsRequest[], outDir: string) {
      if (requests.length === 0) return;
      const args = [
        '-m',
        'tts_cli',
        '--engine',
        engine,
        '--model',
        modelPath,
        ...voiceArgs,
        '--out-dir',
        outDir,
      ];
      const stdin = requests.map((request) => JSON.stringify(request)).join('\n');
      const result = await run(pythonBin, args, { cwd: cliDir, stdin, timeoutMs });
      if (result.code !== 0) {
        throw new Error(
          `${engine} failed (exit ${result.code}): ${result.stderr.trim() || 'no error output'}`,
        );
      }
    },
  };
}
