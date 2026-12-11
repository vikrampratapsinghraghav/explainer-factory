import { Easing, interpolate, spring } from 'remotion';
import { circuit2 as m } from '../theme/circuit2';
import { tokens } from '../theme/tokens';

/**
 * Circuit 2.0 motion moves. Each is pure: (frame, start, …) → numbers.
 * Before `start` a move is at rest; after its duration it holds its end value.
 */

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FPS = tokens.video.fps;

const eased = (f: number, start: number, frames: number, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [start, start + frames], [0, 1], { ...clamp, easing });

/** 0 → 1 with a small overshoot. */
export function popIn(f: number, start: number): number {
  return spring({ frame: f - start, fps: FPS, config: { damping: 20, stiffness: 200 } });
}

/** Scale 1.6 → 1 in 6 frames: a word or box stamped onto the screen. */
export function stampIn(f: number, start: number): number {
  return interpolate(f, [start, start + m.stamp.frames], [m.stamp.from, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });
}

/** A hook word dropping in from above, big and transparent, landing in 8 frames. */
export function slamWord(f: number, start: number): { scale: number; opacity: number; y: number } {
  const p = eased(f, start, 8, Easing.out(Easing.cubic));
  return { scale: 1.5 - 0.5 * p, opacity: p, y: 60 * (p - 1) + 0 };
}

/** How many characters of a `chars`-long text are visible, typing at `cps` characters a second. */
export function typeOn(f: number, start: number, chars: number, cps = 30): number {
  return Math.min(chars, Math.max(0, Math.floor(((f - start) * cps) / FPS)));
}

/** 0 → 1 for drawing a path on. */
export function drawOn(f: number, start: number, frames: number): number {
  return eased(f, start, frames);
}

/** 0 → 1 camera push towards a target. */
export function pushIn(f: number, start: number, frames: number): number {
  return eased(f, start, frames);
}

/** 1 → 0 camera pull back to the wide view. */
export function pullBack(f: number, start: number, frames: number): number {
  return 1 - eased(f, start, frames);
}

function hash(seed: string): number {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return h;
}

/** Slow hand-held float: a sum of three sines, phase-shifted by `seed`. */
export function drift(f: number, seed: string): { x: number; y: number; rotate: number } {
  const p = hash(seed);
  const wave = (period: number, phase: number) => Math.sin((2 * Math.PI * (f + phase)) / period);
  const mix = (a: number) =>
    wave(173, p + a) * 0.5 + wave(97, p * 3 + a) * 0.3 + wave(61, p * 7 + a) * 0.2;
  return {
    x: Math.round(mix(0) * m.drift.x * 100) / 100,
    y: Math.round(mix(41) * m.drift.y * 100) / 100,
    rotate: Math.round(mix(83) * m.drift.rotate * 1000) / 1000,
  };
}

/** 0 → 1 (ease in): the outgoing scene shooting off screen. */
export function whipOut(f: number, start: number): number {
  return eased(f, start, m.whip.frames, Easing.in(Easing.cubic));
}

/** 1 → 0 with a small overshoot: the incoming scene landing. */
export function whipIn(f: number, start: number): number {
  return 1 - spring({ frame: f - start, fps: FPS, config: { damping: 16, stiffness: 220 } });
}

/** White overlay opacity: 1 on the cut, gone in 6 frames. */
export function flash(f: number, start: number): number {
  if (f < start) return 0;
  return interpolate(f, [start, start + m.flashFrames], [1, 0], clamp);
}

/** Horizontal shake offset in px that dies out over 12 frames (errors). */
export function shake(f: number, start: number): number {
  const t = f - start;
  if (t < 0 || t >= 12) return 0;
  return Math.round(Math.sin(t * 2.4) * 14 * (1 - t / 12) * 10) / 10;
}

/** RGB-split glitch: a jumpy offset for 6 frames (danger). */
export function glitch(f: number, start: number, seed: string): { dx: number; on: boolean } {
  const t = f - start;
  if (t < 0 || t >= 6) return { dx: 0, on: false };
  const jump = ((hash(seed) + t * 37) % 13) - 6;
  return { dx: jump * 2, on: true };
}

/** A sonar ring around a node: grows to 2.2× and fades over 24 frames. */
export function pulseRing(f: number, start: number): { scale: number; opacity: number } {
  if (f < start) return { scale: 1, opacity: 0 };
  const p = interpolate(f, [start, start + m.pulse.frames], [0, 1], clamp);
  return { scale: 1 + (m.pulse.toScale - 1) * p, opacity: Math.round(0.8 * (1 - p) * 1000) / 1000 };
}

/** A number counting up from 0 to `value`, easing out. */
export function countUp(f: number, start: number, value: number, frames = m.countFrames): number {
  return Math.round(value * eased(f, start, frames, Easing.out(Easing.cubic)));
}

/** "$68M+" counts up as "$0M+" … "$68M+" when the word is stamped; "1,611" keeps its commas; decimals stay as they are. */
export function countingText(text: string, frame: number, start: number): string {
  const match = /^(\D*)(\d[\d,.]*\d|\d)(.*)$/.exec(text);
  if (!match) return text;
  const [, before = '', digits = '0', after = ''] = match;
  if (digits.includes('.')) return text;
  const value = countUp(frame, start, Number(digits.replaceAll(',', '')));
  const shown = digits.includes(',') ? value.toLocaleString('en-US') : String(value);
  return `${before}${shown}${after}`;
}
