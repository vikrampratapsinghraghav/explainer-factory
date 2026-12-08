import type { Cover } from '@ef/core';
import { AbsoluteFill } from 'remotion';
import { tokens } from '../theme/tokens';
import { CoverStill } from './Cover';
import { profileGrid } from './coverLayout';

export interface CoverGridProps extends Record<string, unknown> {
  covers: Cover[];
}

/** All covers as the profile grid shows them: 3 across, cropped to 4:5. */
export function CoverGrid({ covers }: CoverGridProps) {
  return (
    <AbsoluteFill style={{ background: tokens.color.bg }}>
      <CoverCells covers={covers} top={0} />
    </AbsoluteFill>
  );
}

export function CoverCells({ covers, top }: { covers: Cover[]; top: number }) {
  const grid = profileGrid(covers.length);
  return covers.map((cover, i) => {
    const { x, y } = grid.cell(i);
    return (
      <div
        key={`${cover.title}-${i}`}
        style={{
          position: 'absolute',
          left: x,
          top: top + y,
          width: grid.cellW,
          height: grid.cellH,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: grid.coverTop,
            width: tokens.video.width,
            height: tokens.video.height,
            scale: String(grid.coverScale),
            transformOrigin: 'top left',
          }}
        >
          <CoverStill {...cover} />
        </div>
      </div>
    );
  });
}
