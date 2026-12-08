import type { NodeKind } from '@ef/core';
import { nodeBox, tokens } from '../theme/tokens';
import { PhoneBody } from './chat';
import { Eyes, type Life, NodeShape } from './shapes';

/**
 * Any kit node's artwork on its own (no label, no state badges). With `life`, the phone gets LED
 * eyes on its screen so it reads as a character next to the other icons.
 */
export function KitIcon({ kind, life }: { kind: NodeKind; life?: Life }) {
  if (kind !== 'phone')
    return life ? <NodeShape kind={kind} life={life} /> : <NodeShape kind={kind} />;
  const { w, h } = nodeBox('phone');
  return (
    <PhoneBody>
      {life && (
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          style={{ position: 'absolute', inset: -tokens.stroke }}
        >
          <Eyes cx={w / 2} cy={h * 0.46} life={life} color={tokens.color.info} size={1.5} />
        </svg>
      )}
    </PhoneBody>
  );
}
