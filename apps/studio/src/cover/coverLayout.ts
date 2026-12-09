import type { NodeKind } from '@ef/core';
import { fitInLines } from '../screen/fitText';
import { nodeBox, tokens } from '../theme/tokens';

const { cover } = tokens;
/** Space Grotesk Bold, sentence case, measured on real hooks (~0.35–0.53) with a safety margin. */
const TITLE_CHAR_WIDTH_EM = 0.56;
export const TITLE_LINE_HEIGHT = 1.02;
const TITLE_WIDTH = tokens.video.width - 2 * cover.side;

/** Two huge lines when the hook allows it, otherwise three big ones. Always fits the title zone. */
export function coverTitleFit(title: string): { size: number; lines: number } {
  const zoneHeight = cover.titleBottom - cover.titleTop;
  const threeLineMax = Math.floor(zoneHeight / (3 * TITLE_LINE_HEIGHT));
  return fitInLines(
    title,
    TITLE_WIDTH,
    [
      { lines: 2, max: cover.title.max, min: 120 },
      { lines: 3, max: Math.min(threeLineMax, 118), min: cover.title.min },
    ],
    TITLE_CHAR_WIDTH_EM,
  );
}

function cellWidth(count: number): number {
  return TITLE_WIDTH / count;
}

/** Centre x of each icon: equal cells across the cover, between the side margins. */
export function coverNodeXs(count: number): number[] {
  const cell = cellWidth(count);
  return Array.from({ length: count }, (_, i) => Math.round(cover.side + cell * (i + 0.5)));
}

const SQUARE_AREA = 220 * 220;

/**
 * Biggest scale at which the icon fits its cell (with a gap) and the stage height.
 * Icons bigger than the standard square are shrunk to the same area, so a tall phone doesn't dominate.
 * A lone icon also fits, corners included, inside its ring.
 */
export function coverNodeScale(kind: NodeKind, count: number): number {
  const { w, h } = nodeBox(kind);
  const cap = cover.nodeScale[count - 1] ?? cover.nodeScale[2];
  const sameWeight = Math.min(1, Math.sqrt(SQUARE_AREA / (w * h)));
  const insideRing = count === 1 ? (cover.ring - 2 * cover.ringPad) / Math.hypot(w, h) : Infinity;
  return Math.min(
    cap * sameWeight,
    (cellWidth(count) - cover.nodeGap) / w,
    cover.stageHeight / h,
    insideRing,
  );
}

const GRID_COLUMNS = 3;
const GRID_GAP = 6;

/** Instagram profile grid: 3 columns of 4:5 cells; each 9:16 cover is scaled to the cell width and centre-cropped. */
export function profileGrid(count: number) {
  const { width, height } = tokens.video;
  const cellW = (width - (GRID_COLUMNS - 1) * GRID_GAP) / GRID_COLUMNS;
  const cellH = Math.round((cellW * 5) / 4);
  const rows = Math.ceil(count / GRID_COLUMNS);
  const coverScale = cellW / width;
  return {
    cellW,
    cellH,
    gap: GRID_GAP,
    rows,
    height: rows * cellH + Math.max(0, rows - 1) * GRID_GAP,
    coverScale,
    coverTop: -(height * coverScale - cellH) / 2,
    cell: (i: number) => ({
      x: (i % GRID_COLUMNS) * (cellW + GRID_GAP),
      y: Math.floor(i / GRID_COLUMNS) * (cellH + GRID_GAP),
    }),
  };
}
