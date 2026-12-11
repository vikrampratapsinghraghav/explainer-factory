import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelinePhrase } from '../logic/timeline';
import { headFont, monoFont } from '../theme/fonts';
import { pop } from '../theme/motion';
import { tokens } from '../theme/tokens';
import { fitFontSize, fitInLines } from './fitText';
import { tagLine } from './tagLine';

const { color: c, zone: z, font: f } = tokens;
const TITLE_CHAR_WIDTH_EM = 0.62;

/** Faint circuit traces in the margins (top-right corner, below the handle); never behind the stage. */
export const TRACES =
  'M1080 150 H1010 L975 185 V330 M1080 260 H1030 V420 M0 1640 H180 L220 1680 H520 M1080 1600 H860 L820 1640 V1760 M300 1920 V1800 L340 1760 H640';
const PADS = [
  [975, 330],
  [1030, 420],
  [520, 1680],
  [820, 1760],
  [640, 1760],
] as const;

export function Background() {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: c.bg,
        backgroundImage: `radial-gradient(${c.dot} 2px, transparent 2px)`,
        backgroundSize: '40px 40px',
      }}
    >
      <svg width={tokens.video.width} height={tokens.video.height} style={{ position: 'absolute' }}>
        <path d={TRACES} fill="none" stroke={c.trace} strokeWidth={4} strokeLinejoin="round" />
        {PADS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={c.trace} />
        ))}
      </svg>
      <AbsoluteFill
        style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 55%, ${c.shade})` }}
      />
    </AbsoluteFill>
  );
}

/** One bar per scene: done = text, current = live, later = edge. */
export function ProgressDots({ count, active }: { count: number; active: number }) {
  const width = (z.titleRight - z.side - (count - 1) * 18) / count;
  return (
    <div style={{ position: 'absolute', top: z.progressY, left: z.side, display: 'flex', gap: 18 }}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          style={{
            width,
            height: 12,
            borderRadius: 6,
            background: i < active ? c.text : i === active ? c.live : c.edge,
          }}
        />
      ))}
    </div>
  );
}

/** Splits text around the first occurrence of `highlight`. */
export function splitHighlight(text: string, highlight?: string): [string, string, string] {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at < 0) return [text, '', ''];
  return [text.slice(0, at), highlight, text.slice(at + highlight.length)];
}

export function Header({
  tag,
  step,
  total,
  title,
  highlight,
  startFrame,
}: {
  tag: string;
  step: number;
  total: number;
  title: string;
  highlight: string;
  startFrame: number;
}) {
  const frame = useCurrentFrame();
  const shown = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const size = fitFontSize(title, f.title, 64, z.titleRight - z.side, 2, TITLE_CHAR_WIDTH_EM);
  const [before, hl, after] = splitHighlight(title, highlight);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: z.tagY,
          left: z.side,
          fontFamily: monoFont,
          fontWeight: 600,
          fontSize: f.tag,
          color: c.live,
        }}
      >
        {tagLine(tag, step, total)}
      </div>
      <div
        style={{
          position: 'absolute',
          top: z.titleTop,
          left: z.side,
          width: z.titleRight - z.side,
          fontFamily: headFont,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: -1,
          color: c.text,
          opacity: shown,
          translate: `0 ${(1 - shown) * 20}px`,
        }}
      >
        {before}
        {hl && (
          <span style={{ color: c.live, textShadow: `0 0 ${tokens.glow * 3}px ${c.live}` }}>
            {hl}
          </span>
        )}
        {after}
      </div>
    </>
  );
}

/** Panel card with the phrase being spoken; its highlight words in the live colour. */
export function CaptionCard({ phrases }: { phrases: TimelinePhrase[] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const current = [...phrases].reverse().find((p) => frame >= p.from - 2);
  if (!current) return null;
  const shown = pop(frame, current.from - 2, fps);
  const width = z.captionRight - z.captionLeft;
  const size = captionSize(current.caption, width - 88);
  const [before, hl, after] = splitHighlight(current.caption, current.highlight);
  return (
    <div
      style={{
        position: 'absolute',
        top: z.captionTop,
        left: z.captionLeft,
        width,
        height: z.captionBottom - z.captionTop,
        boxSizing: 'border-box',
        borderRadius: tokens.radius.card,
        background: c.panel,
        border: `2px solid ${c.edge}`,
        borderLeft: `14px solid ${c.live}`,
        color: c.text,
        fontFamily: headFont,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.18,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '24px 44px',
        scale: String(0.94 + Math.min(1, shown) * 0.06),
        opacity: Math.min(1, shown * 1.5),
      }}
    >
      <span>
        {before}
        <span style={{ color: c.live }}>{hl}</span>
        {after}
      </span>
    </div>
  );
}

/** Two lines at 50–44 px, otherwise three lines at up to 42 px, so the card never grows. */
function captionSize(text: string, widthPx: number): number {
  return fitInLines(text, widthPx, [
    { lines: 2, max: f.caption, min: 44 },
    { lines: 3, max: 42, min: 32 },
  ]).size;
}

export function Handle() {
  return (
    <div
      style={{
        position: 'absolute',
        top: z.handleY,
        left: z.side,
        fontFamily: monoFont,
        fontWeight: 500,
        fontSize: f.handle,
        color: c.subtle,
      }}
    >
      {tokens.brand.handle}
    </div>
  );
}
