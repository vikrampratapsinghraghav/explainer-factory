import { SOUND_KIT_FILES } from '@ef/audio/sounds';
import { Audio, Sequence, staticFile } from 'remotion';
import { musicVolume, soundCues } from '../logic/sound';
import type { Timeline } from '../logic/timeline';

const SFX_FRAMES = 30;

/** Music bed (ducked under the voice) and the storyboard's sound effects. */
export function SoundLayer({ timeline }: { timeline: Timeline }) {
  return (
    <>
      <Audio
        src={staticFile(SOUND_KIT_FILES.music)}
        loop
        volume={(frame) => musicVolume(frame, timeline.phrases, timeline.durationInFrames)}
      />
      {soundCues(timeline).map((cue) => (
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
