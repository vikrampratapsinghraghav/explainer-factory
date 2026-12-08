import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { NodeFrame } from '../logic/diagramState';
import { fontFamily } from '../theme/fonts';
import { pop } from '../theme/motion';
import { nodeBox, tokens } from '../theme/tokens';
import { Bubble, PhoneBody, Ticks } from './chat';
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
          translate: `0 ${bob - (active ? tokens.node.lift : 0)}px`,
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

function PhoneScreen({ node }: { node: NodeFrame }) {
  const { bubble } = node;
  return (
    <PhoneBody>
      {bubble && (
        <Bubble mine={bubble.mine}>
          {bubble.text}
          {bubble.mine && <Ticks count={node.ticks.count} blue={node.ticks.blue} />}
        </Bubble>
      )}
    </PhoneBody>
  );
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
