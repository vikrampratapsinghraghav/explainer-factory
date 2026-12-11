import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { allPhrases, ScriptSchema, StoryboardSchema, TimingSchema } from '@ef/core';
import { buildTimeline } from '../logic/timeline';

const dir = join(import.meta.dirname, '../../../../episodes/2026-12-09-sim-swap');
const read = (name: string): unknown => JSON.parse(readFileSync(join(dir, name), 'utf8'));

/** The real SIM-swap script and storyboard. */
export const simScript = ScriptSchema.parse(read('script.json'));
const simStoryboard = StoryboardSchema.parse(read('storyboard.json'));

/** Made-up timing: every phrase lasts 3 s (90 frames) with no gaps, so phrase i starts at frame 90·i. */
const simTiming = TimingSchema.parse({
  sampleRate: 24000,
  durationMs: allPhrases(simScript).length * 3000,
  phrases: allPhrases(simScript).map((p, i) => ({
    id: p.id,
    caption: p.caption,
    startMs: i * 3000,
    endMs: i * 3000 + 3000,
  })),
});

export const simTimeline = buildTimeline(simScript, simTiming, simStoryboard, 30);
