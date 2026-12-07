import type { Packet } from '@ef/core';
import { tokens } from '../theme/tokens';

const { color: c, stroke: s } = tokens;
const line = {
  stroke: c.ink,
  strokeWidth: s,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** The thing that travels. The message is always the same envelope so viewers can follow it. */
export function Envelope({ packet }: { packet: Packet }) {
  if (packet === 'data') {
    return (
      <svg width={96} height={96} viewBox="0 0 96 96" style={{ overflow: 'visible' }}>
        <rect x={6} y={6} width={84} height={84} rx={14} fill={c.sky} {...line} />
        <path d="M26 34 h44 M26 50 h32 M26 66 h38" {...line} stroke={c.white} />
      </svg>
    );
  }
  return (
    <svg width={124} height={88} viewBox="0 0 124 88" style={{ overflow: 'visible' }}>
      <rect x={5} y={5} width={114} height={78} rx={12} fill={c.mint} {...line} />
      <path d="M8 12 L62 50 L116 12" fill="none" {...line} />
      {packet === 'encrypted' && (
        <g transform="translate(84 46)">
          <path d="M8 4 V-6 A14 14 0 0 1 36 -6 V4" fill="none" {...line} strokeWidth={6} />
          <rect
            x={0}
            y={4}
            width={44}
            height={36}
            rx={8}
            fill={c.yellow}
            {...line}
            strokeWidth={6}
          />
        </g>
      )}
    </svg>
  );
}
