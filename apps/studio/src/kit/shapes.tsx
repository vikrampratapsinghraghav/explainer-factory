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
export function Eyes({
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
  satellite: c.info,
  'undersea-cable': c.warn,
  tag: c.text,
  card: c.ai,
  'payment-terminal': c.live,
  car: c.info,
  'map-pin': c.danger,
  'cloud-storage': c.info,
  key: c.warn,
  browser: c.info,
  camera: c.text,
  battery: c.live,
  'cell-tower': c.text,
  'wifi-router': c.info,
  'ai-chip': c.ai,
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
  satellite: (life, a) => (
    <>
      <g transform={`rotate(${-30 + (life.pulse - 0.5) * 6} 100 100)`}>
        <rect x={14} y={84} width={56} height={32} rx={3} {...body(a)} />
        <rect x={130} y={84} width={56} height={32} rx={3} {...body(a)} />
        <path
          d="M28 84 V116 M42 84 V116 M56 84 V116 M144 84 V116 M158 84 V116 M172 84 V116 M70 100 H80 M120 100 H130"
          {...line(a, 3)}
        />
        <rect x={80} y={76} width={40} height={48} rx={6} {...body(c.text)} />
        <path d="M88 76 Q100 52 112 76" {...line(c.text, 4)} />
        <Led cx={100} cy={56} color={c.live} life={life} r={6} />
      </g>
      <path d="M146 150 a24 24 0 0 1 -24 24 M162 150 a40 40 0 0 1 -40 40" {...line(c.live, 4)} />
    </>
  ),
  'undersea-cable': (life, a) => (
    <>
      <path d="M0 52 Q25 38 50 52 T100 52 T150 52 T200 52" {...line(c.info)} />
      <path d="M0 72 Q25 58 50 72 T100 72 T150 72 T200 72" {...line(c.info, 3)} opacity={0.4} />
      <path d="M8 172 H192" {...line(c.edge, 4)} />
      <path d="M10 152 Q60 142 100 152 T190 148" {...line(a, 8)} />
      <rect x={84} y={138} width={32} height={26} rx={6} {...body(a, 4)} />
      {[0.2, 0.55, 0.85].map((t) => (
        <circle key={t} cx={10 + 180 * ((life.pulse + t) % 1)} cy={150} r={5} fill={c.text} />
      ))}
    </>
  ),
  tag: (life, a) => (
    <>
      <circle cx={100} cy={112} r={56} {...body(a)} />
      <circle cx={100} cy={112} r={36} {...line(c.edge, 3)} fill={c.bg} />
      <Eyes cx={100} cy={112} life={life} color={a} size={0.75} />
      <g opacity={0.4 + 0.6 * life.pulse}>
        <path d="M70 44 a44 44 0 0 1 60 0 M56 28 a64 64 0 0 1 88 0" {...line(c.live)} />
      </g>
    </>
  ),
  card: (life, a) => (
    <>
      <rect x={18} y={48} width={164} height={104} rx={14} {...body(a)} />
      <rect x={36} y={76} width={34} height={26} rx={5} fill={c.warn} />
      <path d="M36 128 h22 M66 128 h22 M96 128 h22" {...line(c.text)} />
      <g opacity={0.4 + 0.6 * life.pulse}>
        <path d="M148 74 a12 12 0 0 1 0 18 M156 66 a22 22 0 0 1 0 34" {...line(c.text, 4)} />
      </g>
    </>
  ),
  'payment-terminal': (life, a) => (
    <>
      <rect x={52} y={20} width={96} height={164} rx={16} {...body(a)} />
      <Screen x={64} y={34} w={72} h={44} r={6} />
      <Eyes cx={100} cy={56} life={life} color={a} size={0.75} />
      {[0, 1, 2].flatMap((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={66 + col * 24}
            y={92 + row * 26}
            width={18}
            height={18}
            rx={4}
            fill={c.edge}
          />
        )),
      )}
      <g opacity={0.4 + 0.6 * life.pulse}>
        <path d="M162 70 a14 14 0 0 1 0 22 M172 62 a26 26 0 0 1 0 38" {...line(a, 4)} />
      </g>
    </>
  ),
  car: (life, a) => (
    <>
      <path d="M8 168 H192" {...line(c.edge, 4)} strokeDasharray="18 14" />
      <path
        d="M26 132 V112 Q26 102 36 100 L58 98 L76 70 Q80 64 90 64 H128 Q138 64 144 72 L162 98 Q176 100 176 114 V132 Z"
        {...body(a)}
      />
      <path d="M80 98 L92 76 H124 L138 98 Z" {...line(c.edge, 3)} fill={c.bg} />
      <circle cx={60} cy={136} r={16} {...body(c.text)} />
      <circle cx={142} cy={136} r={16} {...body(c.text)} />
      <Led cx={172} cy={110} color={c.warn} life={life} r={6} />
    </>
  ),
  'map-pin': (life, a) => (
    <>
      <ellipse cx={100} cy={178} rx={40 - 8 * life.pulse} ry={10} fill={c.edge} />
      <g transform={`translate(0 ${-6 * life.pulse})`}>
        <path
          d="M100 168 C70 128 46 104 46 76 A54 54 0 0 1 154 76 C154 104 130 128 100 168 Z"
          {...body(a)}
        />
        <circle cx={100} cy={76} r={18} fill={a} />
      </g>
    </>
  ),
  'cloud-storage': (life, a) => (
    <>
      <path
        d="M52 150 A34 34 0 0 1 56 84 A48 48 0 0 1 146 78 A36 36 0 0 1 150 150 Z"
        {...body(a)}
      />
      <Eyes cx={92} cy={122} life={life} color={a} size={0.85} />
      <path d="M142 136 V106 M130 118 L142 104 L154 118" {...line(c.live, 6)} />
    </>
  ),
  key: (life, a) => (
    <g transform={`rotate(${(life.pulse - 0.5) * 6} 62 100)`}>
      <circle cx={62} cy={100} r={34} {...body(a)} />
      <circle cx={62} cy={100} r={12} {...line(a, 4)} fill={c.bg} />
      <path d="M96 100 H176 M150 100 V124 M168 100 V118" {...line(a, 10)} />
    </g>
  ),
  browser: (life, a) => (
    <>
      <rect x={16} y={30} width={168} height={140} rx={14} {...body(a)} />
      <path d="M16 62 H184" {...line(c.edge, 4)} />
      <circle cx={34} cy={46} r={5} fill={c.danger} />
      <circle cx={50} cy={46} r={5} fill={c.warn} />
      <circle cx={66} cy={46} r={5} fill={c.live} />
      <rect x={84} y={38} width={88} height={16} rx={8} fill={c.bg} />
      <Screen x={30} y={74} w={140} h={84} />
      <Eyes cx={100} cy={116} life={life} color={a} />
    </>
  ),
  camera: (life, a) => (
    <>
      <path d="M24 64 H64 L76 44 H124 L136 64 H176 V160 H24 Z" {...body(a)} />
      <circle cx={100} cy={110} r={36} {...line(c.info, 6)} fill={c.bg} />
      <circle cx={100} cy={110} r={18 + 4 * life.pulse} fill={c.info} opacity={0.5} />
      <circle cx={92} cy={102} r={5} fill={c.text} />
      <Led cx={154} cy={80} color={c.danger} life={life} r={6} />
    </>
  ),
  battery: (life, a) => (
    <>
      <rect x={26} y={58} width={136} height={84} rx={14} {...body(a)} />
      <rect x={162} y={84} width={14} height={32} rx={4} fill={a} />
      <rect x={40} y={72} width={92 + 16 * life.pulse} height={56} rx={6} fill={a} />
      <rect x={40} y={72} width={108} height={56} rx={6} fill={a} opacity={0.35} />
      <Eyes cx={94} cy={100} life={life} color={c.bg} size={0.9} />
    </>
  ),
  'cell-tower': (life, a) => (
    <>
      <path
        d="M100 60 L66 184 M100 60 L134 184 M78 140 H122 M86 108 H114 M72 162 L122 140 M128 162 L78 140"
        {...line(a)}
      />
      <Led cx={100} cy={54} color={c.danger} life={life} r={9} />
      {[0, 1].map((i) => (
        <g key={i} opacity={(life.pulse + i * 0.5) % 1 > 0.3 ? 1 : 0.35}>
          <path
            d={
              i === 0
                ? 'M74 34 a36 36 0 0 0 0 40 M126 34 a36 36 0 0 1 0 40'
                : 'M56 22 a58 58 0 0 0 0 64 M144 22 a58 58 0 0 1 0 64'
            }
            {...line(c.live)}
          />
        </g>
      ))}
    </>
  ),
  'wifi-router': (life, a) => (
    <>
      <path d="M52 118 L42 70 M148 118 L158 70" {...line(c.text, 6)} />
      <rect x={24} y={118} width={152} height={50} rx={14} {...body(a)} />
      <Eyes cx={100} cy={143} life={life} color={a} size={0.75} />
      <Led cx={44} cy={143} color={c.live} life={life} r={5} />
      <Led cx={156} cy={143} color={c.live} life={life} offset={0.5} r={5} />
      <path
        d="M76 90 a34 34 0 0 1 48 0 M62 72 a54 54 0 0 1 76 0 M94 104 a10 10 0 0 1 12 0"
        {...line(c.live, 6)}
        opacity={0.5 + 0.5 * life.pulse}
      />
    </>
  ),
  'ai-chip': (life, a) => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${62 + i * 25} 44 v-18 M${62 + i * 25} 156 v18 M44 ${62 + i * 25} h-18 M156 ${62 + i * 25} h18`}
          {...line(c.edge)}
        />
      ))}
      <rect x={44} y={44} width={112} height={112} rx={16} {...body(a)} />
      <Screen x={62} y={70} w={76} h={60} />
      <Eyes cx={100} cy={100} life={life} color={a} />
      {(
        [
          [56, 56],
          [144, 56],
          [56, 144],
          [144, 144],
        ] as const
      ).map(([x, y], i) => (
        <Led key={i} cx={x} cy={y} color={a} life={life} offset={i / 4} r={4} />
      ))}
    </>
  ),
};

/** Part of the 200×200 design space each icon shows; matches its box's shape. */
export const VIEW: Partial<Record<IconKind, [number, number, number, number]>> = {
  laptop: [0, 30, 200, 140],
  person: [20, 10, 160, 180],
  queue: [0, 50, 200, 100],
  'load-balancer': [0, 40, 200, 120],
  'undersea-cable': [0, 30, 200, 150],
  car: [0, 50, 200, 130],
  card: [0, 40, 200, 120],
  key: [10, 50, 180, 100],
  battery: [10, 40, 180, 120],
  browser: [0, 20, 200, 160],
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
