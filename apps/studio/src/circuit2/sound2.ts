import type { Mouth, Script } from '@ef/core';
import { type SoundCue, soundCues } from '../logic/sound';
import { beatFrame, type Timeline } from '../logic/timeline';
import { storyPoints } from './story';
import { wordTimes } from './wordTiming';

/** Frames the riser starts before the reveal scene (it is a little under a second long). */
export const RISER_LEAD = 28;

/** Circuit 2.0's sound effects: swipes and the flip impact, the riser, word ticks and glitches, plus the beat sounds. */
export function circuit2SoundCues(
  script: Script,
  timeline: Timeline,
  mouth: Mouth | null,
): SoundCue[] {
  const points = storyPoints(script, timeline);
  const sceneStarts = new Set(timeline.scenes.map((s) => s.from));
  const cues: SoundCue[] = soundCues(timeline).filter(
    (c) => !(c.sound === 'whoosh' && sceneStarts.has(c.at)),
  );
  for (const scene of timeline.scenes.slice(1)) {
    cues.push(
      scene.index === points.flashScene
        ? { sound: 'impact', at: scene.from, volume: 0.7 }
        : { sound: 'swipe', at: scene.from, volume: 0.5 },
    );
  }
  const reveal = timeline.scenes[points.revealScene];
  if (reveal && reveal.index > 0) {
    cues.push({ sound: 'riser', at: Math.max(0, reveal.from - RISER_LEAD), volume: 0.35 });
  }
  for (const phrase of timeline.phrases) {
    const stamp = wordTimes(phrase, mouth).find((w) => w.emphasis);
    if (!stamp) continue;
    cues.push({ sound: 'softTick', at: stamp.from, volume: 0.4 });
    if (/\d/.test(phrase.highlight ?? ''))
      cues.push({ sound: 'impact', at: stamp.from, volume: 0.6 });
  }
  cues.push(...glitchCues(timeline));
  return unique(cues).sort((a, b) => a.at - b.at);
}

function glitchCues(timeline: Timeline): SoundCue[] {
  const cues: SoundCue[] = [];
  for (const scene of timeline.scenes) {
    if (scene.scene.type !== 'diagram') continue;
    const broken = new Set(
      scene.scene.props.links.filter((l) => l.style === 'broken').map((l) => l.id),
    );
    for (const beat of scene.scene.props.beats) {
      const isError = beat.do === 'state' && beat.state === 'error';
      const breaks = beat.do === 'draw' && broken.has(beat.link);
      if (isError || breaks)
        cues.push({ sound: 'glitch', at: beatFrame(beat, timeline.phrases), volume: 0.5 });
    }
  }
  return cues;
}

/** One cue per sound per frame; the first one listed wins. */
function unique(cues: SoundCue[]): SoundCue[] {
  const seen = new Set<string>();
  return cues.filter((c) => {
    const key = `${c.sound}@${c.at}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
