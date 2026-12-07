// Composition root for the `voice` CLI: reads env, wires adapters into the use-case.
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { readJsonFile } from '@ef/core/node';
import { createPiperProvider } from './adapters/piperProvider';
import { runProcess } from './adapters/runProcess';
import { runVoiceCli } from './cli/voiceCli';
import { loadVoiceEnv } from './config/env';
import { PronunciationDictionarySchema } from './domain/pronunciation';
import { makeVoice } from './use-cases/makeVoice';

if (existsSync('.env')) process.loadEnvFile('.env');
const env = loadVoiceEnv(process.env);

const modelPath = resolve(env.PIPER_MODEL);
const model = existsSync(modelPath) ? statSync(modelPath) : undefined;

const provider = createPiperProvider({
  pythonBin: resolve(env.PYTHON_BIN),
  modelPath,
  modelVersion: model ? `${model.size}-${Math.round(model.mtimeMs)}` : 'missing',
  cliDir: resolve(import.meta.dirname, '../python'),
  run: runProcess,
});

process.exitCode = await runVoiceCli(process.argv.slice(2), {
  make: async (scriptPath) =>
    makeVoice(resolve(scriptPath), {
      provider,
      dictionary: await readJsonFile(
        resolve(env.PRONUNCIATION_DICT),
        PronunciationDictionarySchema,
      ),
      settings: { gapMs: env.VOICE_PHRASE_GAP_MS, leadMs: 150, tailMs: 400, fps: env.VIDEO_FPS },
    }),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
