import type { NodeState } from '@ef/core';

/** How a node's face looks. Follows its state so the diagram "acts out" what is happening. */
export type Mood = 'happy' | 'excited' | 'asleep' | 'worried' | 'proud';

export interface Idle {
  /** Vertical offset for a gentle bob. */
  bobPx: number;
  /** True for the few frames the eyes are shut. */
  blinking: boolean;
  /** 0..1, for flashing lights and soft pulses. */
  pulse: number;
}

const BOB_PERIOD = 66;
const BOB_AMPLITUDE = 3.5;
const BLINK_PERIOD = 105;
const BLINK_FRAMES = 5;
const PULSE_PERIOD = 34;

/** Idle motion at `frame`, phase-shifted by `seed` so nodes never move in lockstep. Pure: same input, same frame. */
export function idle(frame: number, seed: string): Idle {
  const phase = hash(seed);
  const t = frame + phase;
  return {
    bobPx: Math.round(Math.sin((2 * Math.PI * t) / BOB_PERIOD) * BOB_AMPLITUDE * 10) / 10,
    blinking: (t + phase * 7) % BLINK_PERIOD < BLINK_FRAMES,
    pulse: (Math.sin((2 * Math.PI * t) / PULSE_PERIOD) + 1) / 2,
  };
}

const MOODS: Record<NodeState, Mood> = {
  normal: 'happy',
  active: 'excited',
  offline: 'asleep',
  error: 'worried',
  done: 'proud',
};

export function moodFor(state: NodeState): Mood {
  return MOODS[state];
}

function hash(seed: string): number {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return h;
}

/** The LED eyes drawn on a screen face. */
export type EyeShape = 'open' | 'wide' | 'dash' | 'worried' | 'arc';

const EYES: Record<Mood, EyeShape> = {
  happy: 'open',
  excited: 'wide',
  asleep: 'dash',
  worried: 'worried',
  proud: 'arc',
};

/** Which eyes to draw for a mood; a blink shuts them for a few frames. */
export function eyesFor(mood: Mood, blinking: boolean): EyeShape {
  return blinking ? 'dash' : EYES[mood];
}
