import type { NodeFrame } from '../logic/diagramState';
import { ease, MOVE_FRAMES, SLIDE_FRAMES } from '../theme/motion';
import { slotCenter } from '../theme/tokens';
import type { Pt } from './geometry';

/** Where a node's centre is at `frame`: its slot, or gliding there from its old slot. */
export function nodePosition(
  node: Pick<NodeFrame, 'slot' | 'fromSlot'>,
  frame: number,
  sceneFrom: number,
): Pt {
  const target = slotCenter(node.slot);
  if (!node.fromSlot) return target;
  const from = slotCenter(node.fromSlot);
  const t = ease(frame, sceneFrom + SLIDE_FRAMES, MOVE_FRAMES);
  return { x: from.x + (target.x - from.x) * t, y: from.y + (target.y - from.y) * t };
}
