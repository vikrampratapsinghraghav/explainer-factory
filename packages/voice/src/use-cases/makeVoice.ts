import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { type AudioClip, concatWithGaps, readWavFile, trimSilence, writeWavFile } from '@ef/audio';
import { allPhrases, EPISODE_FILES, ScriptSchema, type Script } from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { clipKey } from '../domain/clipKey';
import { buildMouth } from '../domain/mouth';
import { applyPronunciations, type PronunciationDictionary } from '../domain/pronunciation';
import { buildTiming } from '../domain/timing';
import type { TtsProvider } from '../ports/ttsProvider';

export interface VoiceSettings {
  /** Pause between lines of one thought. */
  gapMs: number;
  /** Longer pause where a section ends and the next begins. */
  sectionGapMs: number;
  leadMs: number;
  tailMs: number;
  fps: number;
}

export interface MakeVoiceDeps {
  provider: TtsProvider;
  dictionary: PronunciationDictionary;
  settings: VoiceSettings;
}

export interface MakeVoiceResult {
  episodeDir: string;
  phrases: number;
  synthesized: number;
  reused: number;
  durationMs: number;
}

/**
 * script.json → voice.wav + timing.json + mouth.json, one phrase at a time so caption timing is exact.
 * Idempotent: phrase clips are cached by (voice, text), so a re-run only synthesizes changed phrases;
 * a cached clip that is unreadable or silent is synthesized again.
 */
export async function makeVoice(scriptPath: string, deps: MakeVoiceDeps): Promise<MakeVoiceResult> {
  const { provider, dictionary, settings } = deps;
  const episodeDir = dirname(scriptPath);
  const clipsDir = join(episodeDir, EPISODE_FILES.voiceClipsDir);
  const script = await readJsonFile(scriptPath, ScriptSchema);

  const phrases = allPhrases(script).map((phrase) => {
    const text = applyPronunciations(phrase.tts, dictionary);
    return { ...phrase, key: clipKey(provider.id, provider.voiceId, text), text };
  });

  const cached = await Promise.all(phrases.map((p) => loadUsableClip(clipsDir, p.key)));
  const missing = phrases.filter((_, i) => !cached[i]);
  if (missing.length > 0) {
    await mkdir(clipsDir, { recursive: true });
    await provider.synthesize(
      missing.map(({ key, text }) => ({ key, text })),
      clipsDir,
    );
  }

  const clips = await Promise.all(
    phrases.map(async (p, i) => {
      const clip = cached[i] ?? (await loadUsableClip(clipsDir, p.key));
      if (!clip) throw new Error(`phrase "${p.id}" produced no audible speech`);
      return clip;
    }),
  );

  const { clip: voice, placements } = concatWithGaps(clips, {
    gapMs: boundaryGaps(script, settings),
    leadMs: settings.leadMs,
    tailMs: settings.tailMs,
  });
  const timing = buildTiming(phrases, placements, voice.sampleRate, voice.samples.length);

  await writeWavFile(join(episodeDir, EPISODE_FILES.voice), voice);
  await writeJsonFile(join(episodeDir, EPISODE_FILES.timing), timing);
  await writeJsonFile(join(episodeDir, EPISODE_FILES.mouth), buildMouth(voice, settings.fps));

  return {
    episodeDir,
    phrases: phrases.length,
    synthesized: missing.length,
    reused: phrases.length - missing.length,
    durationMs: timing.durationMs,
  };
}

/** The cached clip with silence trimmed, or undefined if it is missing, unreadable or silent. */
async function loadUsableClip(clipsDir: string, key: string): Promise<AudioClip | undefined> {
  try {
    return trimSilence(await readWavFile(join(clipsDir, `${key}.wav`)));
  } catch {
    return undefined;
  }
}

/** Pause after each phrase but the last: longer where the next phrase starts a new section. */
function boundaryGaps(script: Script, { gapMs, sectionGapMs }: VoiceSettings): number[] {
  const firsts = new Set(script.sections.map((section) => section.phrases[0]?.id));
  return allPhrases(script)
    .slice(1)
    .map((next) => (firsts.has(next.id) ? sectionGapMs : gapMs));
}
