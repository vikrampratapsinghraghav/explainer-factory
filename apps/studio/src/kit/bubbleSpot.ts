import type { NodeKind } from '@ef/core';

/** Where a node's speech bubble goes: inside a phone's screen, or floating above any other icon. */
export function bubbleSpot(kind: NodeKind): 'screen' | 'above' {
  return kind === 'phone' ? 'screen' : 'above';
}
