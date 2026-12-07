import type { NodeKind } from '@ef/core';
import { AbsoluteFill } from 'remotion';
import { PhoneBody } from '../kit/chat';
import { Envelope } from '../kit/Envelope';
import { NodeShape } from '../kit/shapes';
import { tokens } from '../theme/tokens';

const { color: c } = tokens;
const STROKE = 26;

function DotPaper() {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: c.paper,
        backgroundImage: `radial-gradient(${c.dotGrid} 6px, transparent 6px)`,
        backgroundSize: '72px 72px',
      }}
    />
  );
}

/** Profile picture: the friendly server mascot holding a message. Reads at 110 px, survives the circle crop. */
export function BrandAvatar() {
  return (
    <AbsoluteFill>
      <DotPaper />
      <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: 'relative' }}>
        <g stroke={c.ink} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round">
          <rect x={250} y={290} width={580} height={560} rx={110} fill={c.yellow} />
          <circle cx={440} cy={520} r={34} fill={c.ink} stroke="none" />
          <circle cx={640} cy={520} r={34} fill={c.ink} stroke="none" />
          <path d="M440 650 Q540 730 640 650" fill="none" />
          <g transform="translate(610 170) rotate(12)">
            <rect x={0} y={0} width={300} height={210} rx={34} fill={c.mint} />
            <path d="M10 22 L150 120 L290 22" fill="none" />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
}

/** Each icon has its own size; this makes them look equally big inside the circle. */
const ICON_SCALE: Partial<Record<HighlightCoverProps['kind'], number>> = {
  phone: 1.5,
  message: 3.2,
};

export interface HighlightCoverProps extends Record<string, unknown> {
  kind: NodeKind | 'message';
}

/** Story-highlight cover: one kit icon in a yellow circle, centred where Instagram crops. */
export function HighlightCover({ kind }: HighlightCoverProps) {
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <DotPaper />
      <div
        style={{
          position: 'relative',
          width: 760,
          height: 760,
          borderRadius: 999,
          background: c.yellow,
          border: `${STROKE}px solid ${c.ink}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ scale: String(ICON_SCALE[kind] ?? 2.4) }}>
          {kind === 'message' ? (
            <Envelope packet="message" />
          ) : kind === 'phone' ? (
            <PhoneBody />
          ) : (
            <NodeShape kind={kind} />
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
