import type { ReactNode } from 'react';
import { fontFamily } from '../theme/fonts';
import { nodeBox, tokens } from '../theme/tokens';

const { color: c, stroke: s } = tokens;

/** ✓ / ✓✓ in grey, or blue when read. */
export function Ticks({ count, blue }: { count: 0 | 1 | 2; blue: boolean }) {
  const stroke = blue ? c.readBlue : c.soft;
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
          background: mine ? c.mint : c.muted,
          border: `6px solid ${c.ink}`,
          borderRadius: 20,
          padding: '8px 12px',
          fontFamily,
          fontWeight: 900,
          fontSize: size,
          color: c.ink,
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
          background: c.muted,
          border: `6px solid ${c.ink}`,
          borderRadius: 20,
          padding: '12px 16px',
        }}
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: c.ink,
              translate: `0 ${-Math.max(0, Math.sin(((frame - i * 4) / 18) * Math.PI)) * 7}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/** Phone body; children render on its screen. */
export function PhoneBody({
  children,
  width = nodeBox('phone').w,
  height = nodeBox('phone').h,
}: {
  children?: ReactNode;
  width?: number;
  height?: number;
}) {
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        boxSizing: 'border-box',
        borderRadius: tokens.radius.phone,
        background: c.white,
        border: `${s}px solid ${c.ink}`,
        padding: '34px 10px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: '50%',
          marginLeft: -22,
          width: 44,
          height: 10,
          borderRadius: 5,
          background: c.ink,
        }}
      />
      {children}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          left: '50%',
          marginLeft: -11,
          width: 22,
          height: 22,
          borderRadius: 11,
          background: c.ink,
        }}
      />
    </div>
  );
}
