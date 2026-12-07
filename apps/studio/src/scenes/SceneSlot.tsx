import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { TimelineScene } from '../logic/timeline';
import { ease, SLIDE_FRAMES } from '../theme/motion';
import { tokens } from '../theme/tokens';

/** Shows a scene during its range; slides in from the right and out to the left (paper slide). */
export function SceneSlot({
  scene,
  isLast,
  children,
}: {
  scene: TimelineScene;
  isLast: boolean;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const end = isLast ? scene.to : scene.to + SLIDE_FRAMES;
  if (frame < scene.from || frame >= end) return null;
  const slideIn = scene.index === 0 ? 0 : 1 - ease(frame, scene.from, SLIDE_FRAMES);
  const slideOut = isLast ? 0 : ease(frame, scene.to, SLIDE_FRAMES);
  return (
    <AbsoluteFill style={{ translate: `${(slideIn - slideOut) * tokens.video.width}px 0` }}>
      {children}
    </AbsoluteFill>
  );
}
