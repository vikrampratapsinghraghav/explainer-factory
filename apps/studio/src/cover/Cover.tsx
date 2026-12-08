import type { Cover, NodeKind } from '@ef/core';
import { AbsoluteFill } from 'remotion';
import { KitIcon } from '../kit/KitIcon';
import type { Life } from '../kit/shapes';
import { Background, splitHighlight } from '../screen/BaseScreen';
import { tagPrompt } from '../screen/tagLine';
import { headFont, monoFont } from '../theme/fonts';
import { glowFilter, nodeBox, tokens } from '../theme/tokens';
import { coverNodeScale, coverNodeXs, coverTitleFit, TITLE_LINE_HEIGHT } from './coverLayout';

const { color: c, cover: z } = tokens;
const W = tokens.video.width;

export type CoverProps = Cover & Record<string, unknown>;

/** Reel cover: big hook, glowing living icons, brand. Title and icons survive the 4:5 and 1:1 crops. */
export function CoverStill({ title, highlight, subtitle, tag, nodes }: CoverProps) {
  return (
    <AbsoluteFill>
      <Background />
      <BrandMark />
      {tag && <Tag text={tag} />}
      <Title title={title} highlight={highlight} subtitle={subtitle} />
      <IconStage nodes={nodes} />
      <div
        style={{
          position: 'absolute',
          top: z.handleY,
          width: W,
          textAlign: 'center',
          fontFamily: monoFont,
          fontWeight: 500,
          fontSize: tokens.font.handle + 2,
          color: c.subtle,
        }}
      >
        {tokens.brand.handle}
      </div>
    </AbsoluteFill>
  );
}

/** Top band, shown only in the full 9:16 view (Reels tab): the page name with a live LED. */
function BrandMark() {
  return (
    <div
      style={{
        position: 'absolute',
        top: z.brandY,
        width: W,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 18,
        fontFamily: headFont,
        fontWeight: 600,
        fontSize: 40,
        color: c.text,
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: tokens.radius.pill,
          background: c.live,
          filter: glowFilter(c.live),
        }}
      />
      {tokens.brand.name}
    </div>
  );
}

function Tag({ text }: { text: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: z.tagY,
        left: z.side,
        fontFamily: monoFont,
        fontWeight: 600,
        fontSize: z.tag,
        color: c.live,
      }}
    >
      {tagPrompt(text)}
    </div>
  );
}

function Title({ title, highlight, subtitle }: Pick<Cover, 'title' | 'highlight' | 'subtitle'>) {
  const { size } = coverTitleFit(title);
  const [before, hl, after] = splitHighlight(title, highlight);
  return (
    <div style={{ position: 'absolute', top: z.titleTop, left: z.side, width: W - 2 * z.side }}>
      <div
        style={{
          fontFamily: headFont,
          fontWeight: 700,
          fontSize: size,
          lineHeight: TITLE_LINE_HEIGHT,
          letterSpacing: -size * 0.025,
          textWrap: 'balance',
          color: c.text,
        }}
      >
        {before}
        {hl && (
          <span style={{ color: c.live, textShadow: `0 0 ${tokens.glow * 4}px ${c.live}99` }}>
            {hl}
          </span>
        )}
        {after}
      </div>
      {subtitle && (
        <div
          style={{
            marginTop: 26,
            fontFamily: headFont,
            fontWeight: 500,
            fontSize: z.subtitle,
            lineHeight: 1.2,
            color: c.subtle,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
}

const MOODS: Life['mood'][] = ['excited', 'happy', 'proud'];

/** 1–3 icons in a row, each on a soft halo, joined by a glowing trace with a packet on it. */
function IconStage({ nodes }: { nodes: NodeKind[] }) {
  const xs = coverNodeXs(nodes.length);
  const spans = xs.slice(1).map((x, i) => {
    const from = xs[i] ?? x;
    return { from: from + gapOf(nodes, i), to: x - gapOf(nodes, i + 1) };
  });
  return (
    <>
      {nodes.length === 1 && <Ring />}
      <svg width={W} height={tokens.video.height} style={{ position: 'absolute', inset: 0 }}>
        {spans.map(({ from, to }) => (
          <g key={from} style={{ filter: glowFilter(c.live) }}>
            <path
              d={`M${from} ${z.stageY} H${to}`}
              stroke={c.live}
              strokeWidth={tokens.stroke}
              strokeDasharray="4 16"
              strokeLinecap="round"
            />
            <circle cx={(from + to) / 2} cy={z.stageY} r={13} fill={c.live} />
          </g>
        ))}
      </svg>
      {nodes.map((kind, i) => (
        <PlacedIcon
          key={`${kind}-${i}`}
          kind={kind}
          x={xs[i] ?? W / 2}
          count={nodes.length}
          mood={MOODS[i] ?? 'happy'}
        />
      ))}
    </>
  );
}

/** Half the drawn width of icon `i` plus breathing room, so the trace starts beside it. */
function gapOf(nodes: NodeKind[], i: number): number {
  const kind = nodes[i];
  if (!kind) return 0;
  return (nodeBox(kind).w * coverNodeScale(kind, nodes.length)) / 2 + 22;
}

function Ring() {
  const size = z.ring;
  return (
    <div
      style={{
        position: 'absolute',
        left: W / 2 - size / 2,
        top: z.stageY - size / 2,
        width: size,
        height: size,
        boxSizing: 'border-box',
        borderRadius: tokens.radius.pill,
        border: `6px solid ${c.edge}`,
        background: `radial-gradient(closest-side, ${c.live}2E, transparent)`,
      }}
    />
  );
}

function PlacedIcon({
  kind,
  x,
  count,
  mood,
}: {
  kind: NodeKind;
  x: number;
  count: number;
  mood: Life['mood'];
}) {
  const { w, h } = nodeBox(kind);
  const scale = coverNodeScale(kind, count);
  const halo = Math.max(w, h) * scale * 1.5;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - halo / 2,
          top: z.stageY - halo / 2,
          width: halo,
          height: halo,
          borderRadius: tokens.radius.pill,
          background: `radial-gradient(closest-side, ${c.live}24, transparent)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - w / 2,
          top: z.stageY - h / 2,
          width: w,
          height: h,
          scale: String(scale),
        }}
      >
        <KitIcon kind={kind} life={{ mood, blinking: false, pulse: 1 }} />
      </div>
    </>
  );
}
