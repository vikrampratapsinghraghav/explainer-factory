import type { Packet } from '@ef/core';
import { glowFilter, tokens } from '../theme/tokens';

const { color: c, stroke: s } = tokens;
const line = {
  fill: 'none',
  strokeWidth: s,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** The thing that travels. The message is always the same glowing envelope so viewers can follow it. */
export function Envelope({ packet }: { packet: Packet }) {
  if (packet === 'data') {
    return (
      <svg
        width={56}
        height={92}
        viewBox="0 0 56 92"
        style={{ overflow: 'visible', filter: glowFilter(c.info) }}
      >
        <rect x={4} y={4} width={48} height={84} rx={24} fill={c.info} />
        <path d="M16 38 L28 50 L40 38" {...line} stroke={c.bg} />
      </svg>
    );
  }
  return (
    <svg
      width={120}
      height={84}
      viewBox="0 0 120 84"
      style={{ overflow: 'visible', filter: glowFilter(c.live) }}
    >
      <rect x={4} y={4} width={112} height={76} rx={12} {...line} fill={c.panel} stroke={c.live} />
      <path d="M8 12 L60 48 L112 12" {...line} stroke={c.live} />
      {packet === 'encrypted' && (
        <g transform="translate(82 44)">
          <path d="M8 4 V-6 A14 14 0 0 1 36 -6 V4" {...line} stroke={c.warn} />
          <rect x={0} y={4} width={44} height={36} rx={8} fill={c.warn} />
        </g>
      )}
    </svg>
  );
}
