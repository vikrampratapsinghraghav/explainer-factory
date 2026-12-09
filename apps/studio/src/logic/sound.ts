import type { SfxName } from '@ef/audio/sounds';
import { SLIDE_FRAMES } from '../theme/motion';
import { beatFrame, type Timeline, type TimelinePhrase, type TimelineScene } from './timeline';

export interface SoundCue {
  sound: SfxName;
  /** Frame the sound starts. */
  at: number;
  volume: number;
}

/** Frames after a recap item appears that its checkmark fills in (and ticks). */
export const RECAP_TICK_DELAY = 8;

/** Frame each recap item appears: spread evenly, all done before the last line (teaser/share) starts. */
export function recapItemFrames(scene: TimelineScene, timeline: Timeline): number[] {
  if (scene.scene.type !== 'recap') return [];
  const phrases = scene.scene.phraseIds
    .map((id) => timeline.phrases.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  const lastPhrase = phrases.at(-1);
  const listEnd =
    phrases.length > 1 ? (phrases.at(-2)?.to ?? scene.to) : (lastPhrase?.to ?? scene.to);
  const listStart = scene.from + SLIDE_FRAMES;
  const count = scene.scene.props.items.length;
  const step = Math.max(0, (listEnd - listStart) / count);
  return Array.from({ length: count }, (_, i) => Math.round(listStart + step * i));
}

/** Every sound effect in the episode, derived from the storyboard so no episode needs sound work. */
export function soundCues(timeline: Timeline): SoundCue[] {
  const cues: SoundCue[] = [];
  for (const scene of timeline.scenes) {
    if (scene.index > 0 && !scene.cutIn)
      cues.push({ sound: 'whoosh', at: scene.from, volume: 0.5 });
    if (scene.scene.type === 'recap') {
      for (const at of recapItemFrames(scene, timeline)) {
        cues.push({ sound: 'tick', at: at + RECAP_TICK_DELAY, volume: 0.5 });
      }
    }
    if (scene.scene.type !== 'diagram') continue;
    for (const beat of scene.scene.props.beats) {
      const at = beatFrame(beat, timeline.phrases);
      if (beat.do === 'send') {
        cues.push(
          beat.packet === 'encrypted'
            ? { sound: 'click', at, volume: 0.6 }
            : { sound: 'whoosh', at, volume: 0.25 },
        );
      }
      if (beat.do === 'bubble') {
        cues.push(
          (beat.mine ?? true)
            ? { sound: 'pop', at, volume: 0.5 }
            : { sound: 'buzz', at, volume: 0.6 },
        );
      }
      if (beat.do === 'ticks') cues.push({ sound: 'ding', at, volume: 0.45 });
      if (beat.do === 'state' && beat.state === 'done')
        cues.push({ sound: 'tick', at, volume: 0.5 });
    }
  }
  return dedupe(cues).sort((a, b) => a.at - b.at);
}

const MUSIC_LEVEL = 0.16;
const MUSIC_UNDER_VOICE = 0.06;
const RAMP_FRAMES = 6;
const FADE_IN = 15;
const FADE_OUT = 30;

/** Music bed volume at `frame`: quiet under the voice, a little up between lines, faded at both ends. */
export function musicVolume(
  frame: number,
  phrases: TimelinePhrase[],
  durationInFrames: number,
): number {
  const distance = Math.min(
    ...phrases.map((p) => (frame < p.from ? p.from - frame : frame > p.to ? frame - p.to : 0)),
  );
  const awayFromVoice = Math.min(1, Math.max(0, distance / RAMP_FRAMES));
  const level = MUSIC_UNDER_VOICE + (MUSIC_LEVEL - MUSIC_UNDER_VOICE) * awayFromVoice;
  const fade = Math.min(1, frame / FADE_IN, (durationInFrames - 1 - frame) / FADE_OUT);
  return Math.round(level * Math.max(0, fade) * 1000) / 1000;
}

function dedupe(cues: SoundCue[]): SoundCue[] {
  const seen = new Set<string>();
  return cues.filter((cue) => {
    const key = `${cue.sound}@${cue.at}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
