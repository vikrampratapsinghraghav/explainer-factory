import { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { Bit } from './circuit2/Bit';
import { cameraAt } from './circuit2/camera';
import { CameraStage } from './circuit2/CameraStage';
import { DepthBackground } from './circuit2/DepthBackground';
import { HookTitle } from './circuit2/HookTitle';
import { KineticCaption } from './circuit2/KineticCaption';
import { flash } from './circuit2/moves';
import { accentFrames, visualEvents } from './circuit2/pacing';
import { SceneSlot2 } from './circuit2/SceneSlot2';
import { entryOf } from './circuit2/transitions';
import { SoundLayer2 } from './circuit2/SoundLayer2';
import { storyPoints } from './circuit2/story';
import { type EpisodeProps, SCENES } from './Episode';
import { buildTimeline, type Timeline } from './logic/timeline';
import { Handle, Header, ProgressDots } from './screen/BaseScreen';
import { headFont } from './theme/fonts';
import { tokens } from './theme/tokens';

/** Circuit 2.0: the same episode files, filmed with a moving camera, kinetic captions, Bit and new sound. */
export function Episode2({ script, timing, storyboard, audio, mouth = null }: EpisodeProps) {
  const frame = useCurrentFrame();
  const timeline = useMemo(
    () => buildTimeline(script, timing, storyboard, tokens.video.fps),
    [script, timing, storyboard],
  );
  const points = useMemo(() => storyPoints(script, timeline), [script, timeline]);
  const accents = useMemo(() => {
    const events = visualEvents(script, timeline, mouth);
    return accentFrames(events, timeline.durationInFrames);
  }, [script, timeline, mouth]);
  const current = currentScene(timeline, frame);
  const flashScene = timeline.scenes[points.flashScene ?? -1];
  return (
    <AbsoluteFill style={{ fontFamily: headFont }}>
      <DepthBackground
        camera={
          current
            ? cameraAt(frame, current, timeline, current.index === points.revealScene)
            : { scale: 1, x: 0, y: 0, rotate: 0 }
        }
      />
      {audio && <Audio src={staticFile(audio)} />}
      {audio && <SoundLayer2 script={script} timeline={timeline} mouth={mouth} />}
      {timeline.scenes.map((scene) => {
        const Scene = SCENES[scene.scene.type];
        const next = timeline.scenes[scene.index + 1];
        return (
          <SceneSlot2
            key={scene.scene.id}
            scene={scene}
            entry={entryOf(scene, points.flashScene)}
            exitsByWhip={next !== undefined && entryOf(next, points.flashScene) === 'whip'}
          >
            <CameraStage
              scene={scene}
              timeline={timeline}
              reveal={scene.index === points.revealScene}
              accents={accents.filter((a) => a >= scene.from && a < scene.to)}
            >
              <Scene scene={scene} timeline={timeline} />
            </CameraStage>
          </SceneSlot2>
        );
      })}
      {flashScene && (
        <AbsoluteFill
          style={{ background: tokens.color.white, opacity: flash(frame, flashScene.from) }}
        />
      )}
      {current && <Chrome timeline={timeline} tag={storyboard.tag} index={current.index} />}
      <KineticCaption timeline={timeline} mouth={mouth} />
      <Bit timeline={timeline} mouth={mouth} points={points} />
      <Handle />
    </AbsoluteFill>
  );
}

function currentScene(timeline: Timeline, frame: number) {
  return [...timeline.scenes].reverse().find((s) => frame >= s.from) ?? timeline.scenes[0];
}

/** Progress bars and the title, fixed to the screen (outside the camera). */
function Chrome({ timeline, tag, index }: { timeline: Timeline; tag: string; index: number }) {
  const scene = timeline.scenes[index];
  if (!scene) return null;
  const total = timeline.scenes.length;
  const { text, highlight } = scene.scene.title;
  return (
    <>
      <ProgressDots count={total} active={index} />
      {index === 0 ? (
        <HookTitle
          tag={tag}
          total={total}
          title={text}
          highlight={highlight}
          startFrame={scene.from}
        />
      ) : (
        <Header
          key={scene.scene.id}
          tag={tag}
          step={index + 1}
          total={total}
          title={text}
          highlight={highlight}
          startFrame={scene.from}
        />
      )}
    </>
  );
}
