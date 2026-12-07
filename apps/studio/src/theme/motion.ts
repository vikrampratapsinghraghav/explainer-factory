import { Easing, interpolate, spring } from 'remotion';

/** Motion rules: pop in, draw, slide between scenes, glide to a new slot. Nothing else moves. */
export const SLIDE_FRAMES = 12;
export const SLIDE_LEAD = 10;
export const MOVE_FRAMES = 18;
export const STAGGER_FRAMES = 4;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 → 1 with a small overshoot, starting at `start`. */
export function pop(frame: number, start: number, fps: number): number {
  return spring({ frame: frame - start, fps, config: { damping: 12, stiffness: 160 } });
}

/** 0 → 1 eased over `durationFrames`, starting at `start`. */
export function ease(frame: number, start: number, durationFrames: number): number {
  return interpolate(frame, [start, start + durationFrames], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
}
