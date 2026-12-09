// Composition root for the `voice` CLI: reads env, wires adapters into the use-case.
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { createPythonTtsProvider } from './adapters/pythonTtsProvider';
import { readJsonFile, runProcess } from '@ef/core/node';
import { runVoiceCli } from './cli/voiceCli';
import { loadVoiceEnv } from './config/env';
import { PronunciationDictionarySchema } from './domain/pronunciation';
import { makeVoice } from './use-cases/makeVoice';

if (existsSync('.env')) process.loadEnvFile('.env');
const env = loadVoiceEnv(process.env);

/** Size + mtime: a replaced model file must not reuse old cached clips. */
function fileVersion(path: string): string {
  if (!existsSync(path)) return 'missing';
  const stat = statSync(path);
  return `${stat.size}-${Math.round(stat.mtimeMs)}`;
}

const common = {
  pythonBin: resolve(env.PYTHON_BIN),
  cliDir: resolve(import.meta.dirname, '../python'),
  run: runProcess,
};
const provider =
  env.VOICE_PROVIDER === 'kokoro'
    ? createPythonTtsProvider({
        ...common,
        engine: 'kokoro',
        modelPath: resolve(env.KOKORO_MODEL),
        voicesPath: resolve(env.KOKORO_VOICES),
        voice: env.KOKORO_VOICE,
        modelVersion: `${fileVersion(resolve(env.KOKORO_MODEL))}+${fileVersion(resolve(env.KOKORO_VOICES))}`,
      })
    : createPythonTtsProvider({
        ...common,
        engine: 'piper',
        modelPath: resolve(env.PIPER_MODEL),
        modelVersion: fileVersion(resolve(env.PIPER_MODEL)),
      });

process.exitCode = await runVoiceCli(process.argv.slice(2), {
  make: async (scriptPath) =>
    makeVoice(resolve(scriptPath), {
      provider,
      dictionary: await readJsonFile(
        resolve(env.PRONUNCIATION_DICT),
        PronunciationDictionarySchema,
      ),
      settings: {
        gapMs: env.VOICE_PHRASE_GAP_MS,
        sectionGapMs: env.VOICE_SECTION_GAP_MS,
        leadMs: 150,
        tailMs: 400,
        fps: env.VIDEO_FPS,
      },
    }),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
