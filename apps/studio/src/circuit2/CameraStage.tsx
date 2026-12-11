import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Timeline, TimelineScene } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { slotCenter, tokens } from '../theme/tokens';
import { CAMERA_ORIGIN, cameraAt, cameraTargets } from './camera';
import { pulseRing, shake } from './moves';
import { errorFrames } from './transitions';

const { color: c } = tokens;
const RING = 260;
const { titleBottom } = tokens.zone;
const FEATHER = 50;
/** The camera only films between the title and the captions; the edges fade instead of cutting hard. */
const STAGE_MASK = `linear-gradient(to bottom, transparent ${titleBottom - FEATHER}px, black ${titleBottom}px, black ${circuit2.caption.top - FEATHER}px, transparent ${circuit2.caption.top}px)`;

/** Films a scene with the moving camera, and adds a sonar ring on each pacing accent. */
export function CameraStage({
  scene,
  timeline,
  reveal,
  accents,
  children,
}: {
  scene: TimelineScene;
  timeline: Timeline;
  reveal: boolean;
  /** Accent frames that fall in this scene. */
  accents: number[];
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const pose = cameraAt(frame, scene, timeline, reveal);
  const targets = cameraTargets(scene, timeline, reveal);
  const jolt = errorFrames(scene, timeline).reduce((sum, at) => sum + shake(frame, at), 0);
  return (
    <AbsoluteFill style={{ maskImage: STAGE_MASK, WebkitMaskImage: STAGE_MASK }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${CAMERA_ORIGIN.x}px ${CAMERA_ORIGIN.y}px`,
          transform: `translate(${pose.x + jolt}px, ${pose.y}px) scale(${pose.scale}) rotate(${pose.rotate}deg)`,
        }}
      >
        {children}
        {accents.map((at) => {
          const ring = pulseRing(frame, at);
          if (ring.opacity <= 0) return null;
          const focus = [...targets].reverse().find((t) => t.at <= at) ?? slotCenter('center');
          return (
            <div
              key={at}
              style={{
                position: 'absolute',
                left: focus.x - RING / 2,
                top: focus.y - RING / 2,
                width: RING,
                height: RING,
                borderRadius: RING,
                border: `5px solid ${c.live}`,
                boxShadow: `0 0 24px ${c.live}`,
                scale: String(ring.scale),
                opacity: ring.opacity,
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
