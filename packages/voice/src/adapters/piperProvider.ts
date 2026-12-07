import { basename } from 'node:path';
import type { TtsProvider, TtsRequest } from '../ports/ttsProvider';
import type { RunProcess } from '@ef/core/node';

export interface PiperOptions {
  pythonBin: string;
  /** Absolute path to the .onnx voice; its .onnx.json config must sit next to it. */
  modelPath: string;
  /** Folder that contains the `tts_cli` Python package. */
  cliDir: string;
  /** Changes when the model file changes (e.g. size + mtime), so stale cached clips are not reused. */
  modelVersion: string;
  run: RunProcess;
  timeoutMs?: number;
}

/** Piper (local, offline) through the Python `tts_cli`. Loads the model once per batch. */
export function createPiperProvider(options: PiperOptions): TtsProvider {
  const { pythonBin, modelPath, cliDir, modelVersion, run, timeoutMs = 10 * 60_000 } = options;
  return {
    id: 'piper',
    voiceId: `${basename(modelPath, '.onnx')}@${modelVersion}`,
    async synthesize(requests: TtsRequest[], outDir: string) {
      if (requests.length === 0) return;
      const args = [
        '-m',
        'tts_cli',
        '--engine',
        'piper',
        '--model',
        modelPath,
        '--out-dir',
        outDir,
      ];
      const stdin = requests.map((request) => JSON.stringify(request)).join('\n');
      const result = await run(pythonBin, args, { cwd: cliDir, stdin, timeoutMs });
      if (result.code !== 0) {
        throw new Error(
          `piper failed (exit ${result.code}): ${result.stderr.trim() || 'no error output'}`,
        );
      }
    },
  };
}
