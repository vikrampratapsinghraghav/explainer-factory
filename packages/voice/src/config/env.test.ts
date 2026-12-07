import { describe, expect, it } from 'vitest';
import { loadVoiceEnv } from './env';

describe('loadVoiceEnv', () => {
  it('applies defaults', () => {
    expect(loadVoiceEnv({})).toMatchObject({
      VOICE_PROVIDER: 'piper',
      VOICE_PHRASE_GAP_MS: 400,
      VIDEO_FPS: 30,
    });
  });

  it('coerces numbers from strings', () => {
    expect(loadVoiceEnv({ VOICE_PHRASE_GAP_MS: '500' }).VOICE_PHRASE_GAP_MS).toBe(500);
  });

  it('names the bad variable', () => {
    expect(() => loadVoiceEnv({ VOICE_PROVIDER: 'nope' })).toThrow('VOICE_PROVIDER');
  });
});
