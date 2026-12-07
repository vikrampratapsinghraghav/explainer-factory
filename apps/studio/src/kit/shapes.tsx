import type { NodeKind } from '@ef/core';
import type { ReactNode } from 'react';
import { nodeBox, tokens } from '../theme/tokens';

const { color: c, stroke: s } = tokens;
const line = {
  stroke: c.ink,
  strokeWidth: s,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

type Art = (w: number, h: number) => ReactNode;

/** Artwork for every node kind except the phone (which holds live content). Drawn at pixel size. */
const ART: Record<Exclude<NodeKind, 'phone'>, Art> = {
  laptop: (w, h) => (
    <>
      <rect x={30} y={8} width={w - 60} height={h - 60} rx={14} fill={c.white} {...line} />
      <rect x={48} y={26} width={w - 96} height={h - 96} rx={6} fill={c.skyLight} />
      <path d={`M8 ${h - 44} H${w - 8} L${w - 26} ${h - 8} H26 Z`} fill={c.muted} {...line} />
    </>
  ),
  person: (w, h) => (
    <>
      <circle cx={w / 2} cy={58} r={46} fill={c.skin} {...line} />
      <circle cx={w / 2 - 16} cy={56} r={6} fill={c.ink} />
      <circle cx={w / 2 + 16} cy={56} r={6} fill={c.ink} />
      <path
        d={`M10 ${h - 6} Q10 118 ${w / 2} 118 Q${w - 10} 118 ${w - 10} ${h - 6} Z`}
        fill={c.mint}
        {...line}
      />
    </>
  ),
  server: (w, h) => (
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
      {[1, 2].map((i) => (
        <line
          key={i}
          x1={28}
          x2={w - 28}
          y1={6 + ((h - 12) / 3) * i}
          y2={6 + ((h - 12) / 3) * i}
          {...line}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={w - 44}
          cy={6 + ((h - 12) / 3) * (i + 0.5)}
          r={10}
          fill={c.mint}
          {...line}
          strokeWidth={5}
        />
      ))}
    </>
  ),
  'load-balancer': (w, h) => (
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
      <circle cx={48} cy={h / 2} r={12} fill={c.ink} />
    </>
  ),
  database: (w, h) => (
    <>
      <path
        d={`M14 34 V${h - 34} A${w / 2 - 14} 26 0 0 0 ${w - 14} ${h - 34} V34`}
        fill={c.sky}
        {...line}
      />
      <ellipse cx={w / 2} cy={34} rx={w / 2 - 14} ry={26} fill={c.skyLight} {...line} />
      <path d={`M14 ${h / 2} A${w / 2 - 14} 26 0 0 0 ${w - 14} ${h / 2}`} fill="none" {...line} />
    </>
  ),
  cache: (w, h) => (
    <>
      <rect x={10} y={10} width={w - 20} height={h - 20} rx={40} fill={c.lilac} {...line} />
      <path
        d={`M${w / 2 + 14} 34 L${w / 2 - 34} ${h / 2 + 8} H${w / 2} L${w / 2 - 14} ${h - 34} L${w / 2 + 38} ${h / 2 - 12} H${w / 2} Z`}
        fill={c.yellow}
        {...line}
      />
    </>
  ),
  queue: (w, h) => (
    <>
      <rect x={6} y={6} width={w - 12} height={h - 12} rx={(h - 12) / 2} fill={c.white} {...line} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={38 + i * 66}
          y={h / 2 - 26}
          width={54}
          height={52}
          rx={10}
          fill={c.coral}
          {...line}
          strokeWidth={6}
        />
      ))}
    </>
  ),
  internet: (w, h) => (
    <>
      <path
        d={`M60 ${h - 16} A44 44 0 0 1 64 ${h / 2 - 6} A62 62 0 0 1 ${w - 70} ${h / 2 - 16} A44 44 0 0 1 ${w - 52} ${h - 16} Z`}
        fill={c.white}
        {...line}
      />
      <path
        d={`M${w / 2 - 36} ${h - 52} H${w / 2 + 36} M${w / 2 - 20} ${h - 76} H${w / 2 + 20}`}
        {...line}
        stroke={c.sky}
      />
    </>
  ),
  'api-gateway': (w, h) => (
    <>
      <rect x={10} y={10} width={w - 20} height={h - 20} rx={28} fill={c.white} {...line} />
      <path
        d={`M${w / 2 - 44} ${h - 10} V${h / 2} A44 44 0 0 1 ${w / 2 + 44} ${h / 2} V${h - 10}`}
        fill={c.yellow}
        {...line}
      />
    </>
  ),
  'push-service': (w, h) => (
    <>
      <path
        d={`M${w / 2} 22 C${w / 2 - 50} 22 ${w / 2 - 60} 60 ${w / 2 - 60} 96 V124 L${w / 2 - 80} 148 H${w / 2 + 80} L${w / 2 + 60} 124 V96 C${w / 2 + 60} 60 ${w / 2 + 50} 22 ${w / 2} 22 Z`}
        fill={c.yellow}
        {...line}
      />
      <path d={`M${w / 2 - 22} 160 A22 22 0 0 0 ${w / 2 + 22} 160`} fill={c.white} {...line} />
      <circle cx={w / 2 + 58} cy={36} r={20} fill={c.coral} {...line} strokeWidth={6} />
      <rect x={0} y={0} width={w} height={h} fill="none" />
    </>
  ),
  lock: (w, h) => (
    <>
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
      <circle cx={w / 2} cy={h / 2 + 40} r={13} fill={c.ink} />
    </>
  ),
};

export function NodeShape({ kind }: { kind: Exclude<NodeKind, 'phone'> }) {
  const { w, h } = nodeBox(kind);
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ overflow: 'visible', display: 'block' }}
    >
      {ART[kind](w, h)}
    </svg>
  );
}
