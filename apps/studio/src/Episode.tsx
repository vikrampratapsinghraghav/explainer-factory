import type { Script, Storyboard, StoryboardScene, Timing } from '@ef/core';
import type { ComponentType } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { buildTimeline, type Timeline, type TimelineScene } from './logic/timeline';
import { DiagramScene } from './scenes/DiagramScene';
import { HookScene } from './scenes/HookScene';
import { RecapScene } from './scenes/RecapScene';
import { SceneSlot } from './scenes/SceneSlot';
import { Background, CaptionCard, Handle, Header, ProgressDots } from './screen/BaseScreen';
import { SoundLayer } from './screen/SoundLayer';
import { headFont } from './theme/fonts';
import { tokens } from './theme/tokens';

export interface EpisodeProps extends Record<string, unknown> {
  script: Script;
  timing: Timing;
  storyboard: Storyboard;
  /** Voice file inside the bundle's public dir; null to preview without sound. */
  audio: string | null;
}

const SCENES: Record<
  StoryboardScene['type'],
  ComponentType<{ scene: TimelineScene; timeline: Timeline }>
> = {
  hook: HookScene,
  diagram: DiagramScene,
  recap: RecapScene,
};

export function episodeDuration({ script, timing, storyboard }: EpisodeProps): number {
  return buildTimeline(script, timing, storyboard, tokens.video.fps).durationInFrames;
}

/** A whole episode: base screen + scenes from the storyboard + synced captions + voice. */
export function Episode({ script, timing, storyboard, audio }: EpisodeProps) {
  const timeline = buildTimeline(script, timing, storyboard, tokens.video.fps);
  return (
    <AbsoluteFill style={{ fontFamily: headFont }}>
      <Background />
      {audio && <Audio src={staticFile(audio)} />}
      {audio && <SoundLayer timeline={timeline} />}
      {timeline.scenes.map((scene) => {
        const Scene = SCENES[scene.scene.type];
        return (
          <SceneSlot
            key={scene.scene.id}
            scene={scene}
            cutOut={timeline.scenes[scene.index + 1]?.cutIn ?? true}
          >
            <Scene scene={scene} timeline={timeline} />
          </SceneSlot>
        );
      })}
      <SceneChrome timeline={timeline} tag={storyboard.tag} />
      <CaptionCard phrases={timeline.phrases} />
      <Handle />
    </AbsoluteFill>
  );
}

/** Progress bars and the title of whichever scene is on screen. */
function SceneChrome({ timeline, tag }: { timeline: Timeline; tag: string }) {
  const frame = useCurrentFrame();
  const current = [...timeline.scenes].reverse().find((s) => frame >= s.from) ?? timeline.scenes[0];
  if (!current) return null;
  const total = timeline.scenes.length;
  return (
    <>
      <ProgressDots count={total} active={current.index} />
      <Header
        key={current.scene.id}
        tag={tag}
        step={current.index + 1}
        total={total}
        title={current.scene.title.text}
        highlight={current.scene.title.highlight}
        startFrame={current.from}
      />
    </>
  );
}
