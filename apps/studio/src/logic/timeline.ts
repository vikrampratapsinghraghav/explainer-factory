import {
  allPhrases,
  type Beat,
  type Script,
  type Storyboard,
  type StoryboardScene,
  type Timing,
} from '@ef/core';
import { SLIDE_LEAD } from '../theme/motion';

export interface TimelinePhrase {
  id: string;
  caption: string;
  highlight?: string;
  from: number;
  to: number;
}

export interface TimelineScene {
  scene: StoryboardScene;
  index: number;
  from: number;
  to: number;
  prev?: TimelineScene;
  /** True when this and the previous scene are diagrams: cut instead of slide, so carried nodes stay put. */
  cutIn: boolean;
}

export interface Timeline {
  durationInFrames: number;
  phrases: TimelinePhrase[];
  scenes: TimelineScene[];
}

const TAIL_FRAMES = 15;

const toFrame = (ms: number, fps: number) => Math.round((ms / 1000) * fps);

/** Frame ranges for every phrase and scene. Scenes start a slide-lead before their first phrase. */
export function buildTimeline(
  script: Script,
  timing: Timing,
  storyboard: Storyboard,
  fps: number,
): Timeline {
  const scriptPhrases = new Map(allPhrases(script).map((p) => [p.id, p]));
  const phrases = timing.phrases.map((t): TimelinePhrase => {
    const highlight = scriptPhrases.get(t.id)?.highlight;
    return {
      id: t.id,
      caption: t.caption,
      ...(highlight ? { highlight } : {}),
      from: toFrame(t.startMs, fps),
      to: toFrame(t.endMs, fps),
    };
  });
  const durationInFrames = Math.ceil((timing.durationMs / 1000) * fps) + TAIL_FRAMES;

  const starts = storyboard.scenes.map((scene, index) => {
    if (index === 0) return 0;
    const first = phrases.find((p) => p.id === scene.phraseIds[0]);
    if (!first)
      throw new Error(
        `scene "${scene.id}" starts with phrase "${scene.phraseIds[0]}" which has no timing`,
      );
    const prevLast = phrases.find((p) => p.id === storyboard.scenes[index - 1]?.phraseIds.at(-1));
    // Lead in early for the slide, but never cut off the previous scene's last words.
    return Math.max(prevLast?.to ?? 0, first.from - SLIDE_LEAD);
  });

  const scenes: TimelineScene[] = [];
  storyboard.scenes.forEach((scene, index) => {
    const prev = scenes[index - 1];
    scenes.push({
      scene,
      index,
      from: starts[index] ?? 0,
      to: starts[index + 1] ?? durationInFrames,
      cutIn: scene.type === 'diagram' && prev?.scene.type === 'diagram',
      ...(prev ? { prev } : {}),
    });
  });
  return { durationInFrames, phrases, scenes };
}

/** The frame a beat happens: `at` of the way through its phrase. */
export function beatFrame(beat: Pick<Beat, 'phrase' | 'at'>, phrases: TimelinePhrase[]): number {
  const phrase = phrases.find((p) => p.id === beat.phrase);
  if (!phrase) throw new Error(`beat phrase "${beat.phrase}" has no timing`);
  return Math.round(phrase.from + beat.at * (phrase.to - phrase.from));
}
