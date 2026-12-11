/** Circuit 2.0 motion values. Colours and fonts still come from `tokens`; this file adds motion and layout. */
export const circuit2 = {
  caption: {
    /** Top of the kinetic caption band, just under the stage. */
    top: 1240,
    maxWords: 5,
    lineChars: 22,
    size: 64,
    lineHeight: 1.12,
  },
  camera: {
    push: 1.3,
    revealPush: 1.4,
    hookPush: 1.15,
    hookPushDelay: 10,
    pushFrames: 18,
    pullFrames: 12,
  },
  drift: { x: 14, y: 14, rotate: 0.6 },
  parallax: { far: 0.3, mid: 0.6 },
  particles: 30,
  whip: { frames: 8, copies: 4, blurPx: 12, copyOpacity: 0.25 },
  flashFrames: 6,
  /** Longest stretch without a visual event, in frames (2 s at 30 fps). */
  maxGapFrames: 60,
  stamp: { from: 1.6, frames: 6 },
  pulse: { frames: 24, toScale: 2.2 },
  countFrames: 18,
  bit: { x: 820, y: 1120, scale: 0.55 },
} as const;
