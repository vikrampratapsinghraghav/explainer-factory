import { SOUND_KIT_FILES } from '@ef/audio/sounds';
import type { Mouth, Script } from '@ef/core';
import { Audio, Sequence, staticFile } from 'remotion';
import { musicVolume } from '../logic/sound';
import type { Timeline } from '../logic/timeline';
import { circuit2SoundCues } from './sound2';

/** Longest effect (the riser) is just under a second. */
const SFX_FRAMES = 30;

/** Circuit 2.0's pulse bed, ducked under the voice, and its sound effects. */
export function SoundLayer2({
  script,
  timeline,
  mouth,
}: {
  script: Script;
  timeline: Timeline;
  mouth: Mouth | null;
}) {
  return (
    <>
      <Audio
        src={staticFile(SOUND_KIT_FILES.music2)}
        loop
        volume={(frame) => musicVolume(frame, timeline.phrases, timeline.durationInFrames)}
      />
      {circuit2SoundCues(script, timeline, mouth).map((cue) => (
        <Sequence
          key={`${cue.sound}-${cue.at}`}
          from={cue.at}
          durationInFrames={SFX_FRAMES}
          layout="none"
        >
          <Audio src={staticFile(SOUND_KIT_FILES.sfx(cue.sound))} volume={cue.volume} />
        </Sequence>
      ))}
    </>
  );
}
