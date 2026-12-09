import type { NodeKind, Slot } from '@ef/core';

/** Circuit theme. The only place colours, sizes and zones are defined. */
export const tokens = {
  color: {
    bg: '#0A0F1A',
    panel: '#131B2B',
    edge: '#2A3854',
    text: '#E8EEF8',
    subtle: '#7F8BA3',
    /** Green: active, live, secure, my messages. */
    live: '#19E6A1',
    /** Blue: devices, data, read ticks. */
    info: '#3BA3FF',
    /** Yellow: traffic, alerts, labels on lines. */
    warn: '#FFC83D',
    /** Red: errors and broken links. */
    danger: '#FF4D6D',
    /** Violet: speed, cards, AI. */
    ai: '#A78BFA',
    /** Faint circuit traces in the background. */
    trace: '#1C2A44',
    dot: '#3BA3FF24',
    shade: '#00000099',
    /** Only for SVG masks, where white means "show". */
    white: '#FFFFFF',
  },
  stroke: 5,
  /** Blur radius of the glow around lit edges, in px. */
  glow: 7,
  radius: { node: 22, phone: 34, card: 24, chip: 10, pill: 999 },
  font: { title: 92, caption: 50, tag: 30, label: 30, bubble: 28, handle: 28 },
  node: { haloPad: 40, lift: 10 },
  zone: {
    progressY: 64,
    side: 72,
    tagY: 130,
    titleTop: 190,
    titleBottom: 440,
    titleRight: 940,
    stage: { top: 460, bottom: 1250, left: 60, right: 940 },
    captionTop: 1290,
    captionBottom: 1480,
    captionLeft: 60,
    captionRight: 940,
    handleY: 1510,
  },
  video: { width: 1080, height: 1920, fps: 30 },
  /** Reel cover (1080×1920). Title and icons stay inside Instagram's grid (4:5) and profile (1:1) crops. */
  cover: {
    crop4x5: { top: 285, bottom: 1635 },
    crop1x1: { top: 420, bottom: 1500 },
    side: 72,
    brandY: 150,
    tagY: 452,
    titleTop: 520,
    titleBottom: 900,
    title: { max: 168, min: 92 },
    subtitle: 46,
    tag: 34,
    stageY: 1205,
    stageHeight: 420,
    nodeGap: 48,
    /** Ring behind a lone icon: diameter and the clear space inside it. */
    ring: 560,
    ringPad: 24,
    /** Largest icon scale for 1, 2 and 3 icons. */
    nodeScale: [1.9, 1.5, 1.15],
    handleY: 1548,
  },
  brand: { handle: '@techsimply.explained', name: 'Tech, Simply' },
} as const;

const NODE_BOXES: Partial<Record<NodeKind, { w: number; h: number }>> = {
  phone: { w: 210, h: 330 },
  laptop: { w: 270, h: 189 },
  person: { w: 176, h: 198 },
  queue: { w: 320, h: 160 },
  'load-balancer': { w: 280, h: 168 },
  'undersea-cable': { w: 280, h: 210 },
  car: { w: 260, h: 169 },
  card: { w: 260, h: 156 },
  key: { w: 252, h: 140 },
  battery: { w: 225, h: 150 },
  browser: { w: 250, h: 200 },
};

/** CSS glow around lit edges, in the given colour. */
export function glowFilter(color: string): string {
  return `drop-shadow(0 0 ${tokens.glow}px ${color}99)`;
}

/** Size of a node's artwork (label excluded). Connectors attach to this box. */
export function nodeBox(kind: NodeKind): { w: number; h: number } {
  return NODE_BOXES[kind] ?? { w: 220, h: 220 };
}

const COLUMNS = { left: 0, center: 1, right: 2 } as const;
const ROWS = { top: 0, middle: 1, bottom: 2 } as const;
/** Inset from the stage edges so nodes (and labels under them) stay inside the stage. */
const SLOT_INSET = { x: 150, top: 120, bottom: 200 } as const;

const SLOT_GRID: Record<Slot, [keyof typeof COLUMNS, keyof typeof ROWS]> = {
  'top-left': ['left', 'top'],
  top: ['center', 'top'],
  'top-right': ['right', 'top'],
  left: ['left', 'middle'],
  center: ['center', 'middle'],
  right: ['right', 'middle'],
  'bottom-left': ['left', 'bottom'],
  bottom: ['center', 'bottom'],
  'bottom-right': ['right', 'bottom'],
};

/** Centre point of a named slot on a 3×3 grid, inset so nodes and labels fit the stage. */
export function slotCenter(slot: Slot): { x: number; y: number } {
  const { stage } = tokens.zone;
  const [column, row] = SLOT_GRID[slot];
  const left = stage.left + SLOT_INSET.x;
  const right = stage.right - SLOT_INSET.x;
  const top = stage.top + SLOT_INSET.top;
  const bottom = stage.bottom - SLOT_INSET.bottom;
  return {
    x: Math.round(left + ((right - left) / 2) * COLUMNS[column]),
    y: Math.round(top + ((bottom - top) / 2) * ROWS[row]),
  };
}
