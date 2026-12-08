import type { NodeKind } from '@ef/core';
import { AbsoluteFill } from 'remotion';
import { Envelope } from '../kit/Envelope';
import { KitIcon } from '../kit/KitIcon';
import { NodeShape } from '../kit/shapes';
import { Background } from '../screen/BaseScreen';
import { glowFilter, tokens } from '../theme/tokens';

const { color: c } = tokens;
const RING = 14;

/** Profile picture: the glowing-eyed server mascot carrying a message. Reads at 110 px, survives the circle crop. */
export function BrandAvatar() {
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Background />
      <div style={{ position: 'relative', scale: '3.1', translate: '-116px 50px' }}>
        <NodeShape kind="server" life={{ mood: 'happy', blinking: false, pulse: 1 }} />
        <div style={{ position: 'absolute', top: -34, right: -50, rotate: '12deg', scale: '0.72' }}>
          <Envelope packet="message" />
        </div>
      </div>
    </AbsoluteFill>
  );
}

const HIGHLIGHT_LIFE = { mood: 'happy', blinking: false, pulse: 1 } as const;

/** Each icon has its own size; this makes them look equally big inside the circle. */
const ICON_SCALE: Partial<Record<HighlightCoverProps['kind'], number>> = {
  phone: 1.5,
  message: 3.2,
};

export interface HighlightCoverProps extends Record<string, unknown> {
  kind: NodeKind | 'message';
}

/** Story-highlight cover: one kit icon in a glowing ring, centred where Instagram crops. */
export function HighlightCover({ kind }: HighlightCoverProps) {
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Background />
      <div
        style={{
          position: 'relative',
          width: 760,
          height: 760,
          borderRadius: tokens.radius.pill,
          background: c.panel,
          border: `${RING}px solid ${c.live}`,
          filter: glowFilter(c.live),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ scale: String(ICON_SCALE[kind] ?? 2.4) }}>
          {kind === 'message' ? (
            <Envelope packet="message" />
          ) : (
            <KitIcon kind={kind} life={HIGHLIGHT_LIFE} />
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
}
