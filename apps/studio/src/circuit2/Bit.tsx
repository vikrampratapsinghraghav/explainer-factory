import type { Mouth } from '@ef/core';
import { useCurrentFrame } from 'remotion';
import { idle, type Mood } from '../kit/life';
import { Eyes } from '../kit/shapes';
import type { Timeline } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { tokens } from '../theme/tokens';
import { type BitPoseName, bitPose, mouthOpen } from './bitPose';
import { popIn } from './moves';
import type { StoryPoints } from './story';

const { color: c, stroke: s } = tokens;
const SIZE = 200;

const MOOD: Record<BitPoseName, Mood> = {
  talk: 'happy',
  nod: 'happy',
  shock: 'excited',
  'point-left': 'happy',
  'point-right': 'happy',
  cheer: 'proud',
  hidden: 'happy',
};

/** Arm angles in degrees from straight down (left arm, right arm); positive swings outwards. */
const ARMS: Record<BitPoseName, [number, number]> = {
  talk: [25, 25],
  nod: [20, 20],
  shock: [150, 150],
  'point-left': [95, 20],
  'point-right': [20, 95],
  cheer: [160, 160],
  hidden: [20, 20],
};

/** Bit, the channel's chip mascot: LED eyes, a mouth that follows the voice, arms that act out the moment. */
export function Bit({
  timeline,
  mouth,
  points,
}: {
  timeline: Timeline;
  mouth: Mouth | null;
  points: StoryPoints;
}) {
  const frame = useCurrentFrame();
  const { pose, at } = bitPose(frame, timeline, points);
  if (pose === 'hidden') return null;
  const scene = [...timeline.scenes].reverse().find((sc) => frame >= sc.from);
  const appear = popIn(frame, scene?.from ?? 0);
  const speaking = timeline.phrases.some((p) => frame >= p.from && frame < p.to);
  const open = mouthOpen(frame, mouth, speaking);
  const { bobPx, blinking, pulse } = idle(frame, 'bit');
  const swing = Math.min(1, (frame - at) / 5);
  const wiggle = pose === 'cheer' ? Math.sin(frame / 2.5) * 12 : 0;
  const [left, right] = ARMS[pose].map((a) => 20 + (a - 20) * swing + wiggle);
  const nod = pose === 'nod' ? Math.sin(frame / 4) * 4 : 0;
  const { y, scale } = circuit2.bit;
  // Stand on the side away from the node being pointed at, so Bit never covers it.
  const x = pose === 'point-right' ? tokens.video.width - circuit2.bit.x : circuit2.bit.x;
  return (
    <svg
      width={SIZE}
      height={SIZE}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      style={{
        position: 'absolute',
        left: x - SIZE / 2,
        top: y - SIZE / 2,
        scale: String(scale * appear),
        translate: `0 ${bobPx}px`,
        rotate: `${nod}deg`,
        overflow: 'visible',
      }}
    >
      <Arm x={52} y={110} angle={left ?? 20} side={-1} />
      <Arm x={148} y={110} angle={right ?? 20} side={1} />
      {[78, 100, 122].map((py) => (
        <g key={py}>
          <rect x={36} y={py - 4} width={16} height={8} rx={2} fill={c.edge} />
          <rect x={148} y={py - 4} width={16} height={8} rx={2} fill={c.edge} />
        </g>
      ))}
      <rect x={44} y={46} width={112} height={112} rx={28} fill={c.live} opacity={0.12} />
      <rect
        x={50}
        y={52}
        width={100}
        height={100}
        rx={22}
        fill={c.panel}
        stroke={c.live}
        strokeWidth={s}
      />
      <rect x={62} y={64} width={76} height={58} rx={12} fill={c.bg} />
      <Eyes
        cx={100}
        cy={88}
        life={{ mood: MOOD[pose], blinking, pulse }}
        color={c.live}
        size={0.8}
      />
      <rect x={88} y={106 - open * 4} width={24} height={4 + open * 10} rx={3} fill={c.live} />
      <rect x={92} y={138} width={16} height={6} rx={3} fill={c.edge} />
    </svg>
  );
}

function Arm({ x, y, angle, side }: { x: number; y: number; angle: number; side: 1 | -1 }) {
  const rad = (angle * Math.PI) / 180;
  const ex = x + side * Math.sin(rad) * 44;
  const ey = y + Math.cos(rad) * 44;
  return (
    <g>
      <line
        x1={x}
        y1={y}
        x2={ex}
        y2={ey}
        stroke={c.live}
        strokeWidth={s + 2}
        strokeLinecap="round"
      />
      <circle cx={ex} cy={ey} r={7} fill={c.live} />
    </g>
  );
}
