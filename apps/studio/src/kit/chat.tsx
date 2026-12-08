import type { ReactNode } from 'react';
import { headFont } from '../theme/fonts';
import { glowFilter, nodeBox, tokens } from '../theme/tokens';
import type { Tone } from './shapes';

const { color: c } = tokens;

/** ✓ / ✓✓ in grey, or blue when read. */
export function Ticks({ count, blue }: { count: 0 | 1 | 2; blue: boolean }) {
  const stroke = blue ? c.info : c.panel;
  const tick = (dx: number) => (
    <path
      d={`M${2 + dx} 14 L${9 + dx} 21 L${22 + dx} 5`}
      fill="none"
      stroke={stroke}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
  return (
    <svg
      width={54}
      height={33}
      viewBox="0 0 42 26"
      style={{ marginLeft: 6, opacity: count > 0 ? 1 : 0, flexShrink: 0 }}
    >
      {count >= 1 && tick(0)}
      {count >= 2 && tick(14)}
    </svg>
  );
}

export function Bubble({
  mine,
  children,
  scale = 1,
  size = tokens.font.bubble,
}: {
  mine: boolean;
  children: ReactNode;
  scale?: number;
  size?: number;
}) {
  return (
    <div
      style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginTop: 12 }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          background: mine ? c.live : c.edge,
          borderRadius: 16,
          padding: '8px 14px',
          fontFamily: headFont,
          fontWeight: 700,
          fontSize: size,
          color: mine ? c.bg : c.text,
          whiteSpace: 'nowrap',
          scale: String(scale),
          transformOrigin: mine ? 'right center' : 'left center',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** "typing…" bubble: three dots bouncing one after another. */
export function TypingBubble({ frame }: { frame: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
      <div
        style={{
          display: 'flex',
          gap: 8,
          alignItems: 'center',
          background: c.edge,
          borderRadius: 16,
          padding: '14px 18px',
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: c.text,
              translate: `0 ${-Math.max(0, Math.sin(((frame - i * 4) / 18) * Math.PI)) * 7}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

const TONE_EDGE: Record<Tone, string> = { normal: c.info, error: c.danger, offline: c.subtle };

/** Phone body; children render on its dark screen. */
export function PhoneBody({
  children,
  width = nodeBox('phone').w,
  height = nodeBox('phone').h,
  tone = 'normal',
}: {
  children?: ReactNode;
  width?: number;
  height?: number;
  tone?: Tone;
}) {
  const edge = TONE_EDGE[tone];
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        boxSizing: 'border-box',
        borderRadius: tokens.radius.phone,
        background: c.bg,
        // The bezel: a panel-coloured ring inside the lit edge, around the dark screen.
        boxShadow: `inset 0 0 0 10px ${c.panel}`,
        border: `${tokens.stroke}px solid ${edge}`,
        padding: '38px 14px',
        filter: tone === 'offline' ? 'none' : glowFilter(edge),
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: '50%',
          marginLeft: -22,
          width: 44,
          height: 8,
          borderRadius: 4,
          background: c.edge,
        }}
      />
      {children}
    </div>
  );
}
