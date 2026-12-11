import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { TimelineScene } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { tokens } from '../theme/tokens';
import { whipIn, whipOut } from './moves';
import type { Entry } from './transitions';

const { width } = tokens.video;
/** How far a carried-over diagram jolts sideways when the scene changes, in px. */
const JOLT = 70;

/** Shows a scene in its range, whipping in and out with a directional motion blur. */
export function SceneSlot2({
  scene,
  entry,
  exitsByWhip,
  children,
}: {
  scene: TimelineScene;
  entry: Entry;
  /** The next scene whips in, so this one whips out (stays a few frames longer). */
  exitsByWhip: boolean;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const end = exitsByWhip ? scene.to + circuit2.whip.frames : scene.to;
  if (frame < scene.from || frame >= end) return null;
  const out = exitsByWhip ? whipOut(frame, scene.to) : 0;
  const into = entry === 'whip' ? whipIn(frame, scene.from) : 0;
  const jolt = entry === 'jolt' ? whipIn(frame, scene.from) : 0;
  const x = (into - out) * width + jolt * JOLT;
  const speed = Math.min(1, Math.abs(into - out) * 3 + Math.abs(jolt) * 2);
  const blur = Math.round(speed * circuit2.whip.blurPx * 10) / 10;
  const id = `c2-whip-${scene.index}`;
  return (
    <AbsoluteFill style={{ translate: `${x}px 0`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
      {blur > 0.5 && (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} x="-10%" width="120%">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
}
