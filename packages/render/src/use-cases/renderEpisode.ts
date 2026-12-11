import { createHash } from 'node:crypto';
import { access, readFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import {
  allPhrases,
  EPISODE_FILES,
  MouthSchema,
  type Mouth,
  type Script,
  ScriptSchema,
  StoryboardSchema,
  TimingSchema,
  type Timing,
  validateStoryboard,
} from '@ef/core';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import { z } from 'zod';
import type { EpisodeProps, Renderer, RenderStyle } from '../ports/renderer';

export interface RenderEpisodeDeps {
  renderer: Renderer;
  /** Changes whenever the studio code changes, so videos are re-rendered with the new look. */
  studioVersion: string;
  /** Writes the sound kit (effects, music) into the episode folder before rendering. */
  prepareSounds?: (episodeDir: string) => Promise<void>;
  /** Final audio pass (loudness); without it the raw render is kept. */
  master?: (inFile: string, outFile: string) => Promise<void>;
  force?: boolean;
  /** Default `circuit`. Other styles write `video.<style>.mp4` and `render.<style>.json`. */
  style?: RenderStyle;
}

export interface RenderEpisodeResult {
  skipped: boolean;
  outFile: string;
}

const RenderRecordSchema = z.object({ hash: z.string(), renderedAt: z.string() });

/**
 * episodes/<id>/{script,storyboard,timing}.json + voice.wav → video.mp4.
 * Idempotent: skipped when the inputs and the studio are unchanged since the last render.
 */
export async function renderEpisode(
  episodeDir: string,
  deps: RenderEpisodeDeps,
): Promise<RenderEpisodeResult> {
  const file = (name: string) => join(episodeDir, name);
  const style = deps.style ?? 'circuit';
  const names = styleFiles(style);
  const outFile = file(names.video);
  const voicePath = file(EPISODE_FILES.voice);
  if (!(await exists(voicePath)))
    throw new Error(`${EPISODE_FILES.voice} not found — run pnpm voice make first`);

  const script = await readJsonFile(file(EPISODE_FILES.script), ScriptSchema);
  const timing = await readJsonFile(file(EPISODE_FILES.timing), TimingSchema);
  const storyboard = await readJsonFile(file(EPISODE_FILES.storyboard), StoryboardSchema);
  assertVoiceMatchesScript(script, timing);
  const problems = validateStoryboard(script, storyboard);
  if (problems.length > 0) {
    throw new Error(
      `${EPISODE_FILES.storyboard} has problems:\n${problems.map((p) => `  - ${p}`).join('\n')}`,
    );
  }

  const inputs: string[] = [
    EPISODE_FILES.script,
    EPISODE_FILES.storyboard,
    EPISODE_FILES.timing,
    EPISODE_FILES.voice,
  ];
  const mouthPath = file(EPISODE_FILES.mouth);
  const withMouth = style !== 'circuit' && (await exists(mouthPath));
  if (withMouth) inputs.push(EPISODE_FILES.mouth);
  const version = style === 'circuit' ? deps.studioVersion : `${deps.studioVersion}:${style}`;
  const hash = await inputHash(inputs.map(file), version);
  if (!deps.force && (await exists(outFile)) && (await previousHash(file(names.record))) === hash) {
    return { skipped: true, outFile };
  }

  const partial = file(names.partial);
  const props: EpisodeProps = { script, timing, storyboard, audio: EPISODE_FILES.voice };
  if (style !== 'circuit') {
    const mouth: Mouth | null = withMouth ? await readJsonFile(mouthPath, MouthSchema) : null;
    Object.assign(props, { style, mouth });
  }
  await deps.prepareSounds?.(episodeDir);
  await deps.renderer.render({ episodeDir, props, outFile: partial });
  if (deps.master) {
    const mastered = file(names.mastered);
    await deps.master(partial, mastered);
    await rm(partial, { force: true });
    await rename(mastered, outFile);
  } else {
    await rename(partial, outFile);
  }
  await writeJsonFile(file(names.record), { hash, renderedAt: new Date().toISOString() });
  return { skipped: false, outFile };
}

/** Output file names for a style: circuit keeps the original names. */
function styleFiles(style: RenderStyle) {
  const tag = style === 'circuit' ? '' : `.${style}`;
  return {
    video: tag ? `video${tag}.mp4` : EPISODE_FILES.video,
    record: tag ? `render${tag}.json` : EPISODE_FILES.render,
    partial: `video${tag}.partial.mp4`,
    mastered: `video${tag}.mastered.partial.mp4`,
  };
}

/** The voice (timing.json) must be made from this exact script, or captions and audio drift apart. */
function assertVoiceMatchesScript(script: Script, timing: Timing): void {
  const phrases = allPhrases(script);
  const length = Math.max(phrases.length, timing.phrases.length);
  for (let i = 0; i < length; i++) {
    const p = phrases[i];
    const t = timing.phrases[i];
    if (p?.id !== t?.id || p?.caption !== t?.caption) {
      throw new Error(
        `${EPISODE_FILES.timing} is out of date with ${EPISODE_FILES.script} (phrase "${p?.id ?? t?.id}") — run pnpm voice make`,
      );
    }
  }
}

async function inputHash(paths: string[], studioVersion: string): Promise<string> {
  const hash = createHash('sha256').update(studioVersion);
  for (const path of paths) hash.update(await readFile(path));
  return hash.digest('hex');
}

async function previousHash(path: string): Promise<string | undefined> {
  if (!(await exists(path))) return undefined;
  return (await readJsonFile(path, RenderRecordSchema)).hash;
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}
