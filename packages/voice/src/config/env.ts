import { z } from 'zod';

const VoiceEnvSchema = z.object({
  VOICE_PROVIDER: z.enum(['piper', 'kokoro']).default('kokoro'),
  KOKORO_MODEL: z.string().min(1).default('models/kokoro/kokoro-v1.0.onnx'),
  KOKORO_VOICES: z.string().min(1).default('models/kokoro/voices-v1.0.bin'),
  KOKORO_VOICE: z.string().min(1).default('af_heart'),
  PIPER_MODEL: z.string().min(1).default('models/piper/hi_IN-pratham-medium.onnx'),
  PYTHON_BIN: z.string().min(1).default('packages/voice/python/.venv/bin/python'),
  PRONUNCIATION_DICT: z.string().min(1).default('packages/voice/dictionary/hi.json'),
  /** Pause between lines of one thought. */
  VOICE_PHRASE_GAP_MS: z.coerce.number().int().min(100).max(2000).default(280),
  /** Pause where one section (beat) ends and the next begins. */
  VOICE_SECTION_GAP_MS: z.coerce.number().int().min(100).max(3000).default(600),
  VIDEO_FPS: z.coerce.number().int().min(1).max(120).default(30),
});

export type VoiceEnv = z.infer<typeof VoiceEnvSchema>;

/** Validates voice settings from the environment; fails fast with every bad variable named. */
export function loadVoiceEnv(source: NodeJS.ProcessEnv): VoiceEnv {
  const result = VoiceEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`invalid environment:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
