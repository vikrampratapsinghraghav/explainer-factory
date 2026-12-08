import type { Beat, DiagramScene, LinkStyle, NodeKind, NodeState, Packet, Slot } from '@ef/core';
import { SLIDE_FRAMES, STAGGER_FRAMES } from '../theme/motion';
import { beatFrame, type Timeline, type TimelineScene } from './timeline';

export interface NodeFrame {
  id: string;
  kind: NodeKind;
  label: string;
  slot: Slot;
  /** Set when a carried node moved: it glides from here at scene start. */
  fromSlot?: Slot;
  /** Frame the node pops in; null when it was already on screen in the previous scene. */
  appearAt: number | null;
  state: NodeState;
  ticks: { count: 0 | 1 | 2; blue: boolean };
  bubble?: { text: string; mine: boolean };
  /** Frame the current bubble appeared (it pops in from here). */
  bubbleAt?: number;
  /** Frame a received message arrived (the phone buzzes from here). */
  buzzAt?: number;
  /** Shows "typing…" dots: the phone is about to send a message. */
  typing: boolean;
  waiting: boolean;
}

export interface LinkFrame {
  id: string;
  from: string;
  to: string;
  style: LinkStyle;
  label?: string;
  /** Frame the line starts drawing; null when it was already drawn in the previous scene. */
  drawAt: number | null;
}

export interface PacketFrame {
  link: string;
  packet: Packet;
  start: number;
  end: number;
}

export interface DiagramFrame {
  nodes: NodeFrame[];
  links: LinkFrame[];
  packets: PacketFrame[];
  /** On screen in the previous diagram but not listed here: they fade out at scene start. */
  leaving: { nodes: NodeFrame[]; links: LinkFrame[] };
}

const PACKET_SHARE = 0.55;
/** How long the typing dots show before a message is sent. */
const TYPING_FRAMES = 24;
const LINK_DRAW_DELAY = 8;

/** Everything a diagram scene shows at `frame`, including what it inherited from the scene before. */
export function diagramStateAt(
  current: TimelineScene,
  timeline: Timeline,
  frame: number,
): DiagramFrame {
  const scene = current.scene;
  if (scene.type !== 'diagram') throw new Error(`scene "${scene.id}" is not a diagram`);
  const prevScene = current.prev;
  const carried =
    prevScene?.scene.type === 'diagram'
      ? diagramStateAt(prevScene, timeline, prevScene.to - 1)
      : undefined;

  const popStart = current.from + SLIDE_FRAMES;
  let fresh = 0;
  const nodes = scene.props.nodes.map((n): NodeFrame => {
    const before = carried?.nodes.find((c) => c.id === n.id);
    if (before) return carryNode(before, n.at, n.label);
    const showBeat = scene.props.beats.find((b) => b.do === 'show' && b.node === n.id);
    return {
      id: n.id,
      kind: n.kind,
      label: n.label,
      slot: n.at,
      appearAt: showBeat
        ? beatFrame(showBeat, timeline.phrases)
        : popStart + STAGGER_FRAMES * fresh++,
      state: 'normal',
      ticks: { count: 0, blue: false },
      typing: false,
      waiting: false,
    };
  });

  const linksStart = popStart + STAGGER_FRAMES * fresh + LINK_DRAW_DELAY;
  const links = scene.props.links.map((l): LinkFrame => {
    const wasDrawn = carried?.links.some(
      (c) => c.id === l.id && (c.drawAt === null || c.drawAt <= frame),
    );
    const drawBeat = scene.props.beats.find((b) => b.do === 'draw' && b.link === l.id);
    return {
      id: l.id,
      from: l.from,
      to: l.to,
      style: l.style,
      ...(l.label ? { label: l.label } : {}),
      drawAt: wasDrawn ? null : drawBeat ? beatFrame(drawBeat, timeline.phrases) : linksStart,
    };
  });

  applyBeats(scene, timeline, frame, nodes);
  const leaving = {
    nodes: (carried?.nodes ?? []).filter((c) => !nodes.some((n) => n.id === c.id)),
    links: (carried?.links ?? []).filter((c) => !links.some((l) => l.id === c.id)),
  };
  return { nodes, links, packets: packetsOf(scene, timeline), leaving };
}

/** A node already on screen: keeps its state; glides if its slot changed. */
function carryNode(before: NodeFrame, slot: Slot, label: string): NodeFrame {
  const node: NodeFrame = { ...before, slot, label, appearAt: null };
  delete node.fromSlot;
  return before.slot === slot ? node : { ...node, fromSlot: before.slot };
}

function applyBeats(
  scene: DiagramScene,
  timeline: Timeline,
  frame: number,
  nodes: NodeFrame[],
): void {
  const timed = scene.props.beats.map((beat) => ({ beat, at: beatFrame(beat, timeline.phrases) }));
  for (const node of nodes) node.typing = isTyping(node.id, timed, frame);
  const due = timed.filter(({ at }) => at <= frame).sort((a, b) => a.at - b.at);
  for (const { beat, at } of due) {
    const node = 'node' in beat ? nodes.find((n) => n.id === beat.node) : undefined;
    if (!node) continue;
    if (beat.do === 'state') Object.assign(node, { state: beat.state, waiting: false });
    if (beat.do === 'highlight') Object.assign(node, { state: 'active', waiting: false });
    if (beat.do === 'wait') node.waiting = true;
    if (beat.do === 'ticks') node.ticks = { count: beat.count, blue: beat.blue ?? false };
    if (beat.do === 'bubble') {
      const mine = beat.mine ?? true;
      Object.assign(node, { bubble: { text: beat.text, mine }, bubbleAt: at });
      if (!mine) node.buzzAt = at;
    }
  }
}

/** True in the frames just before this node sends a message of its own. */
function isTyping(nodeId: string, timed: { beat: Beat; at: number }[], frame: number): boolean {
  return timed.some(
    ({ beat, at }) =>
      beat.do === 'bubble' &&
      beat.node === nodeId &&
      (beat.mine ?? true) &&
      frame >= at - TYPING_FRAMES &&
      frame < at,
  );
}

function packetsOf(scene: DiagramScene, timeline: Timeline): PacketFrame[] {
  return scene.props.beats.flatMap((beat) => {
    if (beat.do !== 'send') return [];
    const phrase = timeline.phrases.find((p) => p.id === beat.phrase);
    const start = beatFrame(beat, timeline.phrases);
    const length = phrase ? phrase.to - phrase.from : 0;
    return [
      {
        link: beat.link,
        packet: beat.packet,
        start,
        end: start + Math.round(PACKET_SHARE * length),
      },
    ];
  });
}
