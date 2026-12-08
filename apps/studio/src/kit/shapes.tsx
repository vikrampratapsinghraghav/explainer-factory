import type { NodeKind } from '@ef/core';
import type { ReactNode } from 'react';
import { glowFilter, nodeBox, tokens } from '../theme/tokens';
import { eyesFor, type Mood } from './life';

const { color: c, stroke: s } = tokens;

/** What makes an icon feel alive on this frame. */
export interface Life {
  mood: Mood;
  blinking: boolean;
  /** 0..1, drives lights and small swings. */
  pulse: number;
}

/** How the node's state recolours it: error turns it red, offline greys it out. */
export type Tone = 'normal' | 'error' | 'offline';

const STILL: Life = { mood: 'happy', blinking: false, pulse: 0.5 };

type IconKind = Exclude<NodeKind, 'phone'>;
/** Artwork is drawn in a 200×200 design space; `accent` is the lit colour. */
type Art = (life: Life, accent: string) => ReactNode;

const body = (accent: string, width: number = s) =>
  ({ fill: c.panel, stroke: accent, strokeWidth: width, strokeLinejoin: 'round' }) as const;
const line = (color: string, width: number = s) =>
  ({
    fill: 'none',
    stroke: color,
    strokeWidth: width,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  }) as const;

/** Two LED eyes on a screen that act out the node's mood. */
function Eyes({
  cx,
  cy,
  life,
  color,
  size = 1,
}: {
  cx: number;
  cy: number;
  life: Life;
  color: string;
  size?: number;
}) {
  const shape = eyesFor(life.mood, life.blinking);
  const gap = 22 * size;
  const eye = (x: number, inner: 1 | -1) => {
    switch (shape) {
      case 'dash':
        return <path d={`M${x - 10 * size} ${cy} h${20 * size}`} {...line(color, 6 * size)} />;
      case 'arc':
        return (
          <path
            d={`M${x - 10 * size} ${cy + 4 * size} Q${x} ${cy - 10 * size} ${x + 10 * size} ${cy + 4 * size}`}
            {...line(color, 6 * size)}
          />
        );
      case 'worried':
        return (
          <>
            <rect
              x={x - 7 * size}
              y={cy - 7 * size}
              width={14 * size}
              height={18 * size}
              rx={4 * size}
              fill={color}
            />
            <path
              d={`M${x - 12 * inner * size} ${cy - 14 * size} L${x + 12 * inner * size} ${cy - 20 * size}`}
              {...line(color, 5 * size)}
            />
          </>
        );
      default: {
        const k = shape === 'wide' ? 1.3 : 1;
        return (
          <rect
            x={x - 7 * k * size}
            y={cy - 10 * k * size}
            width={14 * k * size}
            height={20 * k * size}
            rx={4 * size}
            fill={color}
          />
        );
      }
    }
  };
  return (
    <g>
      {eye(cx - gap, 1)}
      {eye(cx + gap, -1)}
    </g>
  );
}

/** Small LED that flashes with the pulse; `offset` staggers lights in a row. */
function Led({
  cx,
  cy,
  color,
  life,
  offset = 0,
  r = 7,
}: {
  cx: number;
  cy: number;
  color: string;
  life: Life;
  offset?: number;
  r?: number;
}) {
  const lit = life.mood !== 'asleep' && (life.pulse + offset) % 1 > 0.3;
  return <circle cx={cx} cy={cy} r={r} fill={color} opacity={lit ? 1 : 0.3} />;
}

/** A dark screen inset where eyes live. */
function Screen({ x, y, w, h, r = 8 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} {...line(c.edge, 3)} fill={c.bg} />;
}

/** Lit colour of each icon when it is neither in error nor offline. */
const ACCENT: Record<IconKind, string> = {
  laptop: c.info,
  person: c.live,
  server: c.live,
  'load-balancer': c.warn,
  database: c.info,
  cache: c.ai,
  queue: c.subtle,
  internet: c.info,
  'api-gateway': c.warn,
  'push-service': c.warn,
  lock: c.live,
};

const ART: Record<IconKind, Art> = {
  laptop: (life, a) => (
    <>
      <rect x={28} y={36} width={144} height={96} rx={10} {...body(a)} />
      <Screen x={40} y={48} w={120} h={72} r={4} />
      <Eyes cx={100} cy={84} life={life} color={a} />
      <path d="M12 138 H188 L176 162 H24 Z" {...body(c.edge)} />
    </>
  ),
  person: (life, a) => (
    <>
      <circle cx={100} cy={66} r={40} {...body(a)} />
      <Eyes cx={100} cy={66} life={life} color={a} size={0.8} />
      <path d="M36 184 Q36 118 100 118 Q164 118 164 184 Z" {...body(a)} />
    </>
  ),
  server: (life, a) => (
    <>
      <rect x={40} y={18} width={120} height={164} rx={tokens.radius.node} {...body(a)} />
      <Screen x={54} y={32} w={92} h={74} />
      <Eyes cx={100} cy={69} life={life} color={a} />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect
            x={54}
            y={118 + i * 30}
            width={92}
            height={22}
            rx={5}
            {...line(c.edge, 3)}
            fill={c.bg}
          />
          <path d={`M64 ${129 + i * 30} h36`} {...line(c.edge, 4)} />
          <Led cx={132} cy={129 + i * 30} color={a} life={life} offset={i * 0.5} r={5} />
        </g>
      ))}
    </>
  ),
  'load-balancer': (life, a) => (
    <>
      <rect x={18} y={56} width={164} height={88} rx={16} {...body(a)} />
      <path
        d="M36 100 H84 M84 100 Q110 100 120 76 H164 M84 100 H164 M84 100 Q110 100 120 124 H164"
        {...line(a)}
      />
      <Led cx={36} cy={100} color={a} life={life} r={8 + 3 * life.pulse} />
    </>
  ),
  database: (life, a) => (
    <>
      <path d="M40 44 V156 A60 18 0 0 0 160 156 V44" {...body(a)} />
      <ellipse cx={100} cy={44} rx={60} ry={18} {...body(a)} />
      <path d="M40 132 A60 18 0 0 0 160 132" {...line(a, 3)} opacity={0.6} />
      <Eyes cx={100} cy={96} life={life} color={a} />
      <Led cx={142} cy={146} color={c.live} life={life} r={5} />
    </>
  ),
  cache: (life, a) => (
    <>
      <rect x={30} y={30} width={140} height={140} rx={tokens.radius.node} {...body(a)} />
      <g transform={`translate(100 100) scale(${1 + 0.08 * life.pulse}) translate(-100 -100)`}>
        <path d="M112 46 L66 106 H98 L86 156 L136 92 H102 Z" fill={c.warn} />
      </g>
    </>
  ),
  queue: (life, a) => (
    <>
      <rect x={10} y={62} width={180} height={76} rx={38} {...body(a)} />
      {[c.danger, c.warn, c.live].map((color, i) => (
        <rect
          key={color}
          x={34 + i * 46}
          y={80 + Math.sin((life.pulse + i / 3) * 2 * Math.PI) * 3}
          width={36}
          height={40}
          rx={8}
          fill={color}
        />
      ))}
      <path d="M178 100 l-10 -8 v16 z" fill={c.subtle} />
    </>
  ),
  internet: (life, a) => (
    <>
      <circle cx={100} cy={100} r={74} {...body(a)} />
      <ellipse cx={100} cy={100} rx={30} ry={74} {...line(a, 3)} opacity={0.5} />
      <path d="M26 100 H174 M38 62 H162 M38 138 H162" {...line(a, 3)} opacity={0.5} />
      <rect x={58} y={80} width={84} height={44} rx={10} fill={c.bg} />
      <Eyes cx={100} cy={102} life={life} color={a} />
    </>
  ),
  'api-gateway': (life, a) => (
    <>
      <rect x={24} y={30} width={152} height={140} rx={18} {...body(a)} />
      <path d="M70 170 V126 A30 30 0 0 1 130 126 V170" {...line(a, 6)} />
      <path d="M48 70 l-12 12 l12 12 M152 70 l12 12 l-12 12" {...line(c.text)} />
      <Eyes cx={100} cy={64} life={life} color={a} size={0.8} />
    </>
  ),
  'push-service': (life, a) => (
    <>
      <g transform={`rotate(${(life.pulse - 0.5) * 12} 100 26)`}>
        <path
          d="M100 26 C64 26 54 58 54 92 V122 L36 146 H164 L146 122 V92 C146 58 136 26 100 26 Z"
          {...body(a)}
        />
        <path d="M84 156 A16 16 0 0 0 116 156" {...line(a)} />
        <Eyes cx={100} cy={92} life={life} color={a} />
      </g>
      <circle cx={148} cy={40} r={12 + 3 * life.pulse} fill={c.danger} />
    </>
  ),
  lock: (life, a) => (
    <g transform={`rotate(${(life.pulse - 0.5) * 5} 100 180)`}>
      <path d="M64 92 V68 A36 36 0 0 1 136 68 V92" {...line(a, 8)} />
      <rect x={40} y={90} width={120} height={90} rx={16} {...body(a)} />
      <Eyes cx={100} cy={132} life={life} color={a} />
    </g>
  ),
};

/** Part of the 200×200 design space each icon shows; matches its box's shape. */
export const VIEW: Partial<Record<IconKind, [number, number, number, number]>> = {
  laptop: [0, 30, 200, 140],
  person: [20, 10, 160, 180],
  queue: [0, 50, 200, 100],
  'load-balancer': [0, 40, 200, 120],
};

const TONE: Record<Exclude<Tone, 'normal'>, string> = { error: c.danger, offline: c.subtle };

export function NodeShape({
  kind,
  life = STILL,
  tone = 'normal',
}: {
  kind: IconKind;
  life?: Life;
  tone?: Tone;
}) {
  const { w, h } = nodeBox(kind);
  const accent = tone === 'normal' ? ACCENT[kind] : TONE[tone];
  return (
    <svg
      width={w}
      height={h}
      viewBox={(VIEW[kind] ?? [0, 0, 200, 200]).join(' ')}
      style={{
        overflow: 'visible',
        display: 'block',
        filter: tone === 'offline' ? 'none' : glowFilter(accent),
      }}
    >
      {ART[kind](life, accent)}
    </svg>
  );
}
