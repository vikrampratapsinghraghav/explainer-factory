import { NODE_KINDS, type NodeKind } from '@ef/core';
import { AbsoluteFill } from 'remotion';
import type { LinkFrame, NodeFrame } from '../logic/diagramState';
import { Background } from '../screen/BaseScreen';
import { fontFamily } from '../theme/fonts';
import { tokens } from '../theme/tokens';
import { Bubble, PhoneBody, Ticks } from './chat';
import { Connectors } from './Connector';
import { Envelope } from './Envelope';
import { Group } from './Group';
import { Node } from './Node';
import { NodeShape } from './shapes';

/** Dev-only still: every node kind, for checking the artwork against the kit sheet. */
export function KitSheet() {
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Background />
      <div
        style={{
          position: 'absolute',
          inset: 60,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 40,
          alignItems: 'end',
        }}
      >
        {NODE_KINDS.map((kind) => (
          <div
            key={kind}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
          >
            {kind === 'phone' ? (
              <PhoneBody>
                <Bubble mine>
                  hi <Ticks count={2} blue />
                </Bubble>
              </PhoneBody>
            ) : (
              <NodeShape kind={kind} />
            )}
            <div style={{ fontWeight: 900, fontSize: 34, color: tokens.color.ink }}>{kind}</div>
          </div>
        ))}
        {(['message', 'encrypted', 'data'] as const).map((p) => (
          <div key={p} style={{ display: 'flex', justifyContent: 'center' }}>
            <Envelope packet={p} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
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
    <AbsoluteFill style={{ fontFamily }}>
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
