import type { NodeKind, Slot } from '@ef/core';

/** Clean Paper theme. The only place colours, sizes and zones are defined. */
export const tokens = {
  color: {
    paper: '#F6F1E7',
    ink: '#16161A',
    soft: '#6B675E',
    muted: '#E6E0D4',
    white: '#FFFFFF',
    skin: '#FFD9B8',
    yellow: '#FFD23F',
    mint: '#4FD1A5',
    coral: '#FF5A36',
    sky: '#5AB0FF',
    skyLight: '#9FD0FF',
    lilac: '#B79CFF',
    readBlue: '#1F7FE0',
    dotGrid: '#16161A12',
  },
  stroke: 8,
  radius: { node: 36, phone: 44, card: 44, pill: 999 },
  font: { title: 96, caption: 56, tag: 36, label: 40, bubble: 32, handle: 34 },
  node: { haloPad: 26, lift: 10 },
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
  brand: { handle: '@techsimply.explained' },
} as const;

const NODE_BOXES: Partial<Record<NodeKind, { w: number; h: number }>> = {
  phone: { w: 230, h: 340 },
  laptop: { w: 270, h: 190 },
  person: { w: 190, h: 225 },
  queue: { w: 320, h: 130 },
  internet: { w: 270, h: 190 },
};

/** Size of a node's artwork (label excluded). Connectors attach to this box. */
export function nodeBox(kind: NodeKind): { w: number; h: number } {
  return NODE_BOXES[kind] ?? { w: 200, h: 200 };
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
