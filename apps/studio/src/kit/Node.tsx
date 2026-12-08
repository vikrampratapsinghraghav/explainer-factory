import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { NodeFrame } from '../logic/diagramState';
import { fontFamily } from '../theme/fonts';
import { pop } from '../theme/motion';
import { nodeBox, tokens } from '../theme/tokens';
import { Bubble, PhoneBody, Ticks, TypingBubble } from './chat';
import { nodePosition } from './position';
import { idle, moodFor } from './life';
import { NodeShape } from './shapes';
import type { ReactNode } from 'react';

const { color: c, stroke: s } = tokens;

/** One diagram node: artwork + label + state (halo, offline, error, done, waiting). */
export function Node({ node, sceneFrom }: { node: NodeFrame; sceneFrom: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = node.appearAt === null ? 1 : pop(frame, node.appearAt, fps);
  const { bobPx, blinking, pulse } = idle(frame, node.id);
  const life = { mood: moodFor(node.state), blinking, pulse };
  // Asleep nodes stay still; everything else breathes a little.
  const bob = node.state === 'offline' ? 0 : bobPx;
  const buzz = buzzOf(node, frame);
  if (appear <= 0.001) return null;

  const box = nodeBox(node.kind);
  const center = nodePosition(node, frame, sceneFrom);
  const active = node.state === 'active';
  const offline = node.state === 'offline';
  const pad = tokens.node.haloPad;

  return (
    <div
      style={{
        position: 'absolute',
        left: center.x - box.w / 2,
        top: center.y - box.h / 2,
        width: box.w,
        height: box.h,
        scale: String(appear),
        transformOrigin: 'center bottom',
      }}
    >
      {active && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: -pad,
              borderRadius: tokens.radius.node + pad,
              background: c.yellow,
              opacity: 0.4,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '15%',
              right: '15%',
              bottom: -pad,
              height: 18,
              borderRadius: 99,
              background: c.ink,
              opacity: 0.12,
            }}
          />
        </>
      )}
      <div
        style={{
          position: 'relative',
          translate: `${buzz}px ${bob - (active ? tokens.node.lift : 0)}px`,
          rotate: `${buzz * 0.8}deg`,
          opacity: offline ? 0.45 : 1,
          filter: offline ? 'saturate(0)' : 'none',
        }}
      >
        {node.kind === 'phone' ? (
          <PhoneScreen node={node} />
        ) : (
          <NodeShape kind={node.kind} life={life} />
        )}
      </div>
      {node.state === 'error' && (
        <div
          style={{
            position: 'absolute',
            inset: -10,
            borderRadius: tokens.radius.node + 10,
            border: `${s}px solid ${c.coral}`,
          }}
        />
      )}
      {buzz !== 0 && <VibrationMarks />}
      <Badges node={node} />
      <div
        style={{
          position: 'absolute',
          top: box.h + 14,
          left: '50%',
          translate: '-50% 0',
          whiteSpace: 'nowrap',
          padding: '2px 14px',
          borderRadius: tokens.radius.pill,
          background: c.paper,
          fontFamily,
          fontWeight: 900,
          fontSize: tokens.font.label,
          lineHeight: 1.15,
          color: offline ? c.soft : c.ink,
        }}
      >
        {node.label}
      </div>
    </div>
  );
}

const BUZZ_FRAMES = 14;

/** "(( ))" marks on both sides of a buzzing phone. */
function VibrationMarks() {
  const mark = (side: 'left' | 'right') => (
    <svg
      width={36}
      height={90}
      viewBox="0 0 36 90"
      style={{
        position: 'absolute',
        top: '30%',
        [side]: -46,
        scale: side === 'left' ? '-1 1' : '1 1',
      }}
    >
      <path
        d="M8 20 Q20 45 8 70 M22 10 Q38 45 22 80"
        fill="none"
        stroke={c.ink}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </svg>
  );
  return (
    <>
      {mark('left')}
      {mark('right')}
    </>
  );
}

function PhoneScreen({ node }: { node: NodeFrame }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bubble } = node;
  const popIn = node.bubbleAt === undefined ? 1 : Math.min(1.08, pop(frame, node.bubbleAt, fps));
  return (
    <PhoneBody>
      {node.typing && !bubble && <TypingBubble frame={frame} />}
      {bubble && (
        <Bubble mine={bubble.mine} scale={popIn}>
          {bubble.text}
          {bubble.mine && <Ticks count={node.ticks.count} blue={node.ticks.blue} />}
        </Bubble>
      )}
      {node.typing && bubble && <TypingBubble frame={frame} />}
    </PhoneBody>
  );
}

/** A quick side-to-side shake with vibration marks, as when a message arrives. */
function buzzOf(node: NodeFrame, frame: number): number {
  if (node.buzzAt === undefined) return 0;
  const t = frame - node.buzzAt;
  if (t < 0 || t > BUZZ_FRAMES) return 0;
  return Math.sin(t * 1.9) * 5 * (1 - t / BUZZ_FRAMES);
}

function Badge({ background, children }: { background: string; children: ReactNode }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: -22,
        right: -22,
        width: 64,
        height: 64,
        borderRadius: 32,
        background,
        border: `6px solid ${c.ink}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily,
        fontWeight: 900,
        fontSize: 40,
        color: c.white,
      }}
    >
      {children}
    </div>
  );
}

function Badges({ node }: { node: NodeFrame }) {
  if (node.state === 'offline') {
    return <div style={{ position: 'absolute', top: -46, right: -20, fontSize: 56 }}>💤</div>;
  }
  if (node.state === 'error') return <Badge background={c.coral}>!</Badge>;
  if (node.state === 'done') {
    return (
      <Badge background={c.mint}>
        <svg width={34} height={26} viewBox="0 0 34 26">
          <path
            d="M3 13 L12 22 L31 4"
            fill="none"
            stroke={c.ink}
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Badge>
    );
  }
  if (node.waiting) {
    return (
      <Badge background={c.white}>
        <svg width={40} height={40} viewBox="0 0 40 40">
          <path
            d="M20 8 V20 L28 25"
            fill="none"
            stroke={c.ink}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </svg>
      </Badge>
    );
  }
  return null;
}
