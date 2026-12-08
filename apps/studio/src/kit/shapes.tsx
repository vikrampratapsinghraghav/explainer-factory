import type { NodeKind } from '@ef/core';
import type { ReactNode } from 'react';
import { nodeBox, tokens } from '../theme/tokens';
import type { Mood } from './life';

const { color: c, stroke: s } = tokens;
const line = {
  stroke: c.ink,
  strokeWidth: s,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** What makes an icon feel alive on this frame. */
export interface Life {
  mood: Mood;
  blinking: boolean;
  /** 0..1, drives lights and small swings. */
  pulse: number;
}

const STILL: Life = { mood: 'happy', blinking: false, pulse: 0.5 };

type Art = (w: number, h: number, life: Life) => ReactNode;

/** Two eyes and a mouth that act out the node's mood. */
function Face({ cx, cy, life, size = 1 }: { cx: number; cy: number; life: Life; size?: number }) {
  const gap = 26 * size;
  const shut = life.blinking || life.mood === 'asleep' || life.mood === 'proud';
  const eye = (x: number) =>
    shut ? (
      <path
        d={
          life.mood === 'proud'
            ? `M${x - 10 * size} ${cy + 3 * size} Q${x} ${cy - 9 * size} ${x + 10 * size} ${cy + 3 * size}`
            : `M${x - 10 * size} ${cy} Q${x} ${cy + 7 * size} ${x + 10 * size} ${cy}`
        }
        {...line}
        strokeWidth={6 * size}
        fill="none"
      />
    ) : (
      <ellipse cx={x} cy={cy} rx={8 * size} ry={11 * size} fill={c.ink} />
    );
  const my = cy + 30 * size;
  const mouths: Record<Mood, ReactNode> = {
    happy: (
      <path
        d={`M${cx - 18 * size} ${my - 4 * size} Q${cx} ${my + 10 * size} ${cx + 18 * size} ${my - 4 * size}`}
        {...line}
        strokeWidth={6 * size}
        fill="none"
      />
    ),
    proud: (
      <path
        d={`M${cx - 22 * size} ${my - 6 * size} Q${cx} ${my + 14 * size} ${cx + 22 * size} ${my - 6 * size}`}
        {...line}
        strokeWidth={6 * size}
        fill="none"
      />
    ),
    excited: (
      <path
        d={`M${cx - 20 * size} ${my - 6 * size} H${cx + 20 * size} Q${cx + 18 * size} ${my + 18 * size} ${cx} ${my + 18 * size} Q${cx - 18 * size} ${my + 18 * size} ${cx - 20 * size} ${my - 6 * size} Z`}
        fill={c.ink}
        {...line}
        strokeWidth={4 * size}
      />
    ),
    worried: (
      <>
        <path
          d={`M${cx - 18 * size} ${my + 6 * size} Q${cx} ${my - 8 * size} ${cx + 18 * size} ${my + 6 * size}`}
          {...line}
          strokeWidth={6 * size}
          fill="none"
        />
        <path
          d={`M${cx - gap - 12 * size} ${cy - 20 * size} L${cx - gap + 8 * size} ${cy - 15 * size} M${cx + gap + 12 * size} ${cy - 20 * size} L${cx + gap - 8 * size} ${cy - 15 * size}`}
          {...line}
          strokeWidth={5 * size}
        />
      </>
    ),
    asleep: (
      <ellipse
        cx={cx}
        cy={my + 2 * size}
        rx={6 * size}
        ry={7 * size}
        fill="none"
        {...line}
        strokeWidth={5 * size}
      />
    ),
  };
  return (
    <g>
      {eye(cx - gap)}
      {eye(cx + gap)}
      {mouths[life.mood]}
    </g>
  );
}

/** Small light that flashes with the pulse; `offset` staggers lights in a row. */
function Light({
  cx,
  cy,
  color,
  life,
  offset,
}: {
  cx: number;
  cy: number;
  color: string;
  life: Life;
  offset: number;
}) {
  const lit = life.mood !== 'asleep' && (life.pulse + offset) % 1 > 0.35;
  return (
    <circle cx={cx} cy={cy} r={9} fill={color} opacity={lit ? 1 : 0.25} {...line} strokeWidth={4} />
  );
}

/** Four-point sparkle that grows and shrinks with the pulse. */
function Sparkle({ cx, cy, life }: { cx: number; cy: number; life: Life }) {
  const r = 10 + 10 * life.pulse;
  return (
    <path
      d={`M${cx} ${cy - r} L${cx + r * 0.3} ${cy - r * 0.3} L${cx + r} ${cy} L${cx + r * 0.3} ${cy + r * 0.3} L${cx} ${cy + r} L${cx - r * 0.3} ${cy + r * 0.3} L${cx - r} ${cy} L${cx - r * 0.3} ${cy - r * 0.3} Z`}
      fill={c.yellow}
      {...line}
      strokeWidth={4}
    />
  );
}

/** Artwork for every node kind except the phone (which holds live content). Drawn at pixel size. */
const ART: Record<Exclude<NodeKind, 'phone'>, Art> = {
  laptop: (w, h, life) => (
    <>
      <rect x={30} y={8} width={w - 60} height={h - 60} rx={14} fill={c.white} {...line} />
      <rect x={48} y={26} width={w - 96} height={h - 96} rx={6} fill={c.skyLight} />
      <Face cx={w / 2} cy={50} life={life} size={0.75} />
      <path d={`M8 ${h - 44} H${w - 8} L${w - 26} ${h - 8} H26 Z`} fill={c.muted} {...line} />
    </>
  ),
  person: (w, h, life) => (
    <>
      <circle cx={w / 2} cy={58} r={46} fill={c.skin} {...line} />
      <Face cx={w / 2} cy={50} life={life} size={0.55} />
      <path
        d={`M10 ${h - 6} Q10 118 ${w / 2} 118 Q${w - 10} 118 ${w - 10} ${h - 6} Z`}
        fill={c.mint}
        {...line}
      />
    </>
  ),
  server: (w, h, life) => (
    <>
      <rect
        x={6}
        y={6}
        width={w - 12}
        height={h - 12}
        rx={tokens.radius.node}
        fill={c.yellow}
        {...line}
      />
      <Light cx={38} cy={36} color={c.mint} life={life} offset={0} />
      <Light cx={64} cy={36} color={c.coral} life={life} offset={0.33} />
      <Light cx={90} cy={36} color={c.mint} life={life} offset={0.66} />
      <Face cx={w / 2} cy={h / 2 + 4} life={life} />
    </>
  ),
  'load-balancer': (w, h, life) => (
    <>
      <rect
        x={6}
        y={26}
        width={w - 12}
        height={h - 52}
        rx={tokens.radius.node}
        fill={c.yellow}
        {...line}
      />
      <path
        d={`M48 ${h / 2} H${w / 2} M${w / 2} ${h / 2} L${w - 48} ${h / 2 - 34} M${w / 2} ${h / 2} L${w - 48} ${h / 2 + 34}`}
        fill="none"
        {...line}
      />
      <circle cx={48} cy={h / 2} r={10 + 4 * life.pulse} fill={c.ink} />
    </>
  ),
  database: (w, h, life) => (
    <>
      <path
        d={`M14 34 V${h - 34} A${w / 2 - 14} 26 0 0 0 ${w - 14} ${h - 34} V34`}
        fill={c.sky}
        {...line}
      />
      <ellipse cx={w / 2} cy={34} rx={w / 2 - 14} ry={26} fill={c.skyLight} {...line} />
      <Face cx={w / 2} cy={h / 2 + 8} life={life} size={0.9} />
      <Sparkle cx={w - 14} cy={12} life={life} />
    </>
  ),
  cache: (w, h, life) => (
    <>
      <rect x={10} y={10} width={w - 20} height={h - 20} rx={40} fill={c.lilac} {...line} />
      <g
        transform={`translate(${w / 2} ${h / 2}) scale(${1 + 0.08 * life.pulse}) translate(${-w / 2} ${-h / 2})`}
      >
        <path
          d={`M${w / 2 + 14} 34 L${w / 2 - 34} ${h / 2 + 8} H${w / 2} L${w / 2 - 14} ${h - 34} L${w / 2 + 38} ${h / 2 - 12} H${w / 2} Z`}
          fill={c.yellow}
          {...line}
        />
      </g>
      <Sparkle cx={w - 22} cy={22} life={life} />
    </>
  ),
  queue: (w, h, life) => (
    <>
      <rect x={6} y={6} width={w - 12} height={h - 12} rx={(h - 12) / 2} fill={c.white} {...line} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={46 + i * 80}
          y={h / 2 - 26 + Math.sin((life.pulse + i / 3) * 2 * Math.PI) * 4}
          width={60}
          height={52}
          rx={10}
          fill={c.coral}
          {...line}
          strokeWidth={6}
        />
      ))}
    </>
  ),
  internet: (w, h, life) => (
    <>
      <path
        d={`M60 ${h - 16} A44 44 0 0 1 64 ${h / 2 - 6} A62 62 0 0 1 ${w - 70} ${h / 2 - 16} A44 44 0 0 1 ${w - 52} ${h - 16} Z`}
        fill={c.white}
        {...line}
      />
      <Face cx={w / 2 + 4} cy={h / 2 + 10} life={life} size={0.8} />
    </>
  ),
  'api-gateway': (w, h, life) => (
    <>
      <rect x={10} y={10} width={w - 20} height={h - 20} rx={28} fill={c.white} {...line} />
      <path
        d={`M${w / 2 - 44} ${h - 10} V${h / 2 + 10} A44 44 0 0 1 ${w / 2 + 44} ${h / 2 + 10} V${h - 10}`}
        fill={c.yellow}
        {...line}
      />
      <Face
        cx={w / 2}
        cy={44}
        life={{ ...life, mood: life.mood === 'excited' ? 'happy' : life.mood }}
        size={0.6}
      />
    </>
  ),
  'push-service': (w, h, life) => (
    <>
      <g transform={`rotate(${(life.pulse - 0.5) * 14} ${w / 2} 22)`}>
        <path
          d={`M${w / 2} 22 C${w / 2 - 50} 22 ${w / 2 - 60} 60 ${w / 2 - 60} 96 V124 L${w / 2 - 80} 148 H${w / 2 + 80} L${w / 2 + 60} 124 V96 C${w / 2 + 60} 60 ${w / 2 + 50} 22 ${w / 2} 22 Z`}
          fill={c.yellow}
          {...line}
        />
        <path d={`M${w / 2 - 22} 160 A22 22 0 0 0 ${w / 2 + 22} 160`} fill={c.white} {...line} />
        <Face cx={w / 2} cy={84} life={life} size={0.7} />
      </g>
      <circle
        cx={w / 2 + 58}
        cy={36}
        r={18 + 4 * life.pulse}
        fill={c.coral}
        {...line}
        strokeWidth={6}
      />
    </>
  ),
  lock: (w, h, life) => (
    <g transform={`rotate(${(life.pulse - 0.5) * 6} ${w / 2} ${h - 16})`}>
      <path
        d={`M${w / 2 - 44} ${h / 2} V${h / 2 - 34} A44 44 0 0 1 ${w / 2 + 44} ${h / 2 - 34} V${h / 2}`}
        fill="none"
        {...line}
      />
      <rect
        x={w / 2 - 70}
        y={h / 2}
        width={140}
        height={h / 2 - 16}
        rx={20}
        fill={c.yellow}
        {...line}
      />
      <Face cx={w / 2} cy={h / 2 + 26} life={life} size={0.7} />
    </g>
  ),
};

export function NodeShape({
  kind,
  life = STILL,
}: {
  kind: Exclude<NodeKind, 'phone'>;
  life?: Life;
}) {
  const { w, h } = nodeBox(kind);
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      {ART[kind](w, h, life)}
    </svg>
  );
}
