import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { NodeFrame } from '../logic/diagramState';
import { monoFont } from '../theme/fonts';
import { pop } from '../theme/motion';
import { nodeBox, tokens } from '../theme/tokens';
import { bubbleSpot } from './bubbleSpot';
import { Bubble, PhoneBody, Ticks, TypingBubble } from './chat';
import { nodePosition } from './position';
import { idle, moodFor } from './life';
import { NodeShape, type Tone } from './shapes';
import type { ReactNode } from 'react';

const { color: c } = tokens;

/** One diagram node: artwork + label + state (glow, offline, error, done, waiting). */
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
        <div
          style={{
            position: 'absolute',
            inset: -pad,
            borderRadius: tokens.radius.pill,
            background: `radial-gradient(closest-side, ${c.live}, transparent)`,
            opacity: 0.22 + 0.08 * pulse,
          }}
        />
      )}
      <div
        style={{
          position: 'relative',
          translate: `${buzz}px ${bob - (active ? tokens.node.lift : 0)}px`,
          rotate: `${buzz * 0.8}deg`,
          opacity: offline ? 0.45 : 1,
        }}
      >
        {node.kind === 'phone' ? (
          <PhoneScreen node={node} />
        ) : (
          <NodeShape kind={node.kind} life={life} tone={toneOf(node)} />
        )}
      </div>
      {buzz !== 0 && <VibrationMarks />}
      <Badges node={node} />
      {bubbleSpot(node.kind) === 'above' && <Callout node={node} />}
      <div
        style={{
          position: 'absolute',
          top: box.h + 14,
          left: '50%',
          translate: '-50% 0',
          whiteSpace: 'nowrap',
          padding: '4px 16px',
          borderRadius: tokens.radius.chip,
          background: c.panel,
          border: `2px solid ${c.edge}`,
          fontFamily: monoFont,
          fontWeight: 600,
          fontSize: tokens.font.label,
          lineHeight: 1.2,
          color: offline ? c.subtle : c.text,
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
        stroke={c.info}
        strokeWidth={5}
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
    <PhoneBody tone={toneOf(node)}>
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

/** A speech bubble floating above a non-phone icon (a satellite shouting the time, say). */
function Callout({ node }: { node: NodeFrame }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { bubble } = node;
  if (!bubble) return null;
  const popIn = node.bubbleAt === undefined ? 1 : Math.min(1.08, pop(frame, node.bubbleAt, fps));
  return (
    <div style={{ position: 'absolute', bottom: '100%', left: '50%', translate: '-50% 0' }}>
      <Bubble mine={bubble.mine} scale={popIn}>
        {bubble.text}
      </Bubble>
    </div>
  );
}

/** A quick side-to-side shake with vibration marks, as when a message arrives. */
function buzzOf(node: NodeFrame, frame: number): number {
  if (node.buzzAt === undefined) return 0;
  const t = frame - node.buzzAt;
  if (t < 0 || t > BUZZ_FRAMES) return 0;
  return Math.sin(t * 1.9) * 5 * (1 - t / BUZZ_FRAMES);
}

function toneOf(node: NodeFrame): Tone {
  if (node.state === 'error') return 'error';
  return node.state === 'offline' ? 'offline' : 'normal';
}

function Badge({ background, children }: { background: string; children: ReactNode }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: -22,
        right: -22,
        width: 60,
        height: 60,
        borderRadius: 30,
        background,
        border: `4px solid ${c.bg}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: monoFont,
        fontWeight: 700,
        fontSize: 38,
        color: c.bg,
      }}
    >
      {children}
    </div>
  );
}

function Badges({ node }: { node: NodeFrame }) {
  if (node.state === 'offline') {
    return (
      <div
        style={{
          position: 'absolute',
          top: -40,
          right: -16,
          fontFamily: monoFont,
          fontWeight: 700,
          fontSize: 40,
          color: c.subtle,
        }}
      >
        zz
      </div>
    );
  }
  if (node.state === 'error') return <Badge background={c.danger}>!</Badge>;
  if (node.state === 'done') {
    return (
      <Badge background={c.live}>
        <svg width={34} height={26} viewBox="0 0 34 26">
          <path
            d="M3 13 L12 22 L31 4"
            fill="none"
            stroke={c.bg}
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
      <Badge background={c.warn}>
        <svg width={40} height={40} viewBox="0 0 40 40">
          <path
            d="M20 8 V20 L28 25"
            fill="none"
            stroke={c.bg}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </svg>
      </Badge>
    );
  }
  return null;
}
