import { NODE_KINDS, type NodeKind } from '@ef/core';
import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import type { LinkFrame, NodeFrame } from '../logic/diagramState';
import { Background } from '../screen/BaseScreen';
import { headFont, monoFont } from '../theme/fonts';
import { tokens } from '../theme/tokens';
import { Bubble, PhoneBody, Ticks } from './chat';
import { Connectors } from './Connector';
import { Envelope } from './Envelope';
import { Group } from './Group';
import { Node } from './Node';
import { NodeShape } from './shapes';

const CELL = { w: 240, h: 205 };
const ICON_SCALE = 0.62;
const PHONE_SCALE = 0.45;

/** Dev-only still: every node kind and packet, for checking the artwork. */
export function KitSheet() {
  return (
    <AbsoluteFill style={{ fontFamily: monoFont }}>
      <Background />
      <div
        style={{
          position: 'absolute',
          inset: '40px 40px',
          display: 'grid',
          gridTemplateColumns: `repeat(4, ${CELL.w}px)`,
          gridAutoRows: CELL.h,
          justifyContent: 'center',
        }}
      >
        {NODE_KINDS.map((kind) => (
          <Cell key={kind} label={kind}>
            {kind === 'phone' ? (
              <PhoneBody>
                <Bubble mine>
                  hi <Ticks count={2} blue />
                </Bubble>
              </PhoneBody>
            ) : (
              <NodeShape kind={kind} />
            )}
          </Cell>
        ))}
        {(['message', 'encrypted', 'data'] as const).map((p) => (
          <Cell key={p} label={p}>
            <Envelope packet={p} />
          </Cell>
        ))}
      </div>
    </AbsoluteFill>
  );
}

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          height: CELL.h - 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ scale: String(label === 'phone' ? PHONE_SCALE : ICON_SCALE) }}>
          {children}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          fontWeight: 600,
          fontSize: 22,
          color: tokens.color.subtle,
        }}
      >
        {label}
      </div>
    </div>
  );
}

const node = (
  id: string,
  kind: NodeKind,
  slot: NodeFrame['slot'],
  extra: Partial<NodeFrame> = {},
): NodeFrame => ({
  id,
  kind,
  label: id,
  slot,
  appearAt: null,
  state: 'normal',
  ticks: { count: 0, blue: false },
  typing: false,
  waiting: false,
  ...extra,
});

const link = (
  id: string,
  from: string,
  to: string,
  style: LinkFrame['style'],
  label?: string,
): LinkFrame => ({
  id,
  from,
  to,
  style,
  drawAt: null,
  ...(label ? { label } : {}),
});

/** Dev-only still: states, link styles and a group on the real stage. */
export function KitDiagram() {
  const nodes = [
    node('active', 'server', 'top', { state: 'active' }),
    node('offline', 'phone', 'left', { state: 'offline' }),
    node('error', 'database', 'right', { state: 'error' }),
    node('done', 'cache', 'bottom-left', { state: 'done' }),
    node('waiting', 'queue', 'bottom-right', { waiting: true }),
    node('phone', 'phone', 'center', {
      bubble: { text: 'hey!', mine: true },
      ticks: { count: 2, blue: false },
    }),
  ];
  const links = [
    link('a', 'phone', 'active', 'live'),
    link('b', 'offline', 'phone', 'request', 'HTTPS'),
    link('c', 'phone', 'error', 'broken'),
    link('d', 'phone', 'done', 'reply'),
    link('e', 'phone', 'waiting', 'inactive'),
  ];
  return (
    <AbsoluteFill style={{ fontFamily: headFont }}>
      <Background />
      <Group
        label="DATA CENTRE"
        members={nodes.filter((n) => n.id === 'done' || n.id === 'waiting')}
        sceneFrom={0}
      />
      <Connectors links={links} nodes={nodes} sceneFrom={0} />
      {nodes.map((n) => (
        <Node key={n.id} node={n} sceneFrom={0} />
      ))}
    </AbsoluteFill>
  );
}
