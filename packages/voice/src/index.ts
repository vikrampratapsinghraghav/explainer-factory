export {
  makeVoice,
  type MakeVoiceDeps,
  type MakeVoiceResult,
  type VoiceSettings,
} from './use-cases/makeVoice';
export type { TtsProvider, TtsRequest } from './ports/ttsProvider';
export { createPiperProvider } from './adapters/piperProvider';
export {
  applyPronunciations,
  PronunciationDictionarySchema,
  type PronunciationDictionary,
} from './domain/pronunciation';
