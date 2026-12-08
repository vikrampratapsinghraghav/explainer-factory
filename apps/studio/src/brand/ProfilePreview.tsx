import type { Cover } from '@ef/core';
import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { CoverCells } from '../cover/CoverGrid';
import { profileGrid } from '../cover/coverLayout';
import { headFont, monoFont } from '../theme/fonts';
import { tokens } from '../theme/tokens';
import { BrandAvatar, HighlightCover, type HighlightCoverProps } from './BrandAssets';

const { color: c } = tokens;
const W = tokens.video.width;
const SIDE = 48;
const AVATAR = 232;
/** BrandAvatar is a 1080×1080 composition. */
const AVATAR_ART = 1080;
const HIGHLIGHT = 156;
const HIGHLIGHTS_TOP = 380;
const GRID_TOP = 640;

export interface ProfilePreviewProps extends Record<string, unknown> {
  covers: Cover[];
  highlights: { label: string; kind: HighlightCoverProps['kind'] }[];
}

export function profilePreviewHeight(covers: number): number {
  return GRID_TOP + profileGrid(covers).height;
}

/** How the profile will look: round avatar, name, highlight circles, then the 4:5 cover grid. */
export function ProfilePreview({ covers, highlights }: ProfilePreviewProps) {
  return (
    <AbsoluteFill style={{ background: c.bg, fontFamily: headFont, color: c.text }}>
      <Round size={AVATAR} left={SIDE} top={64} artHeight={AVATAR_ART}>
        <BrandAvatar />
      </Round>
      <div style={{ position: 'absolute', left: SIDE + AVATAR + 56, top: 96 }}>
        <div style={{ fontWeight: 700, fontSize: 52 }}>{tokens.brand.name}</div>
        <div style={{ fontFamily: monoFont, fontSize: 32, color: c.subtle, marginTop: 10 }}>
          {tokens.brand.handle}
        </div>
        <div style={{ fontSize: 32, marginTop: 26 }}>
          <b>{covers.length}</b> <span style={{ color: c.subtle }}>posts</span>
        </div>
      </div>
      {highlights.map(({ label, kind }, i) => {
        const left = SIDE + i * (HIGHLIGHT + 96);
        return (
          <div key={label}>
            <Round
              size={HIGHLIGHT}
              left={left}
              top={HIGHLIGHTS_TOP}
              artHeight={tokens.video.height}
            >
              <HighlightCover kind={kind} />
            </Round>
            <div
              style={{
                position: 'absolute',
                left: left - 40,
                width: HIGHLIGHT + 80,
                top: HIGHLIGHTS_TOP + HIGHLIGHT + 20,
                textAlign: 'center',
                fontSize: 28,
                fontWeight: 500,
              }}
            >
              {label}
            </div>
          </div>
        );
      })}
      <CoverCells covers={covers} top={GRID_TOP} />
    </AbsoluteFill>
  );
}

/** A circle showing the centre of a full-width artwork, the way Instagram crops avatars and highlights. */
function Round({
  size,
  left,
  top,
  artHeight,
  children,
}: {
  size: number;
  left: number;
  top: number;
  artHeight: number;
  children: ReactNode;
}) {
  const scale = size / W;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: tokens.radius.pill,
        overflow: 'hidden',
        outline: `3px solid ${c.edge}`,
        outlineOffset: 6,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: (-(artHeight - W) / 2) * scale,
          width: W,
          height: artHeight,
          scale: String(scale),
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}
