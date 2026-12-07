import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TimelinePhrase } from '../logic/timeline';
import { fontFamily } from '../theme/fonts';
import { pop } from '../theme/motion';
import { tokens } from '../theme/tokens';
import { fitFontSize } from './fitText';

const { color: c, zone: z, font: f } = tokens;
const TITLE_CHAR_WIDTH_EM = 0.62;

export function Background() {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: c.paper,
        backgroundImage: `radial-gradient(${c.dotGrid} 3px, transparent 3px)`,
        backgroundSize: '48px 48px',
      }}
    />
  );
}

/** One bar per scene: done = ink, current = coral, later = muted. */
export function ProgressDots({ count, active }: { count: number; active: number }) {
  const width = (z.titleRight - z.side - (count - 1) * 18) / count;
  return (
    <div style={{ position: 'absolute', top: z.progressY, left: z.side, display: 'flex', gap: 18 }}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          style={{
            width,
            height: 20,
            borderRadius: 10,
            background: i < active ? c.ink : i === active ? c.coral : c.muted,
          }}
        />
      ))}
    </div>
  );
}

/** Splits text around the first occurrence of `highlight`. */
function splitHighlight(text: string, highlight?: string): [string, string, string] {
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
          fontFamily,
          fontWeight: 900,
          fontSize: f.tag,
          letterSpacing: 5,
          color: c.coral,
        }}
      >
        {tag} · {step}/{total}
      </div>
      <div
        style={{
          position: 'absolute',
          top: z.titleTop,
          left: z.side,
          width: z.titleRight - z.side,
          fontFamily,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.1,
          color: c.ink,
          opacity: shown,
          translate: `0 ${(1 - shown) * 20}px`,
        }}
      >
        {before}
        {hl && (
          <span
            style={{
              background: c.yellow,
              padding: '0 12px',
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
            }}
          >
            {hl}
          </span>
        )}
        {after}
      </div>
    </>
  );
}

/** Black card with the phrase being spoken; its highlight words in yellow. */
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
        background: c.ink,
        color: c.white,
        fontFamily,
        fontWeight: 800,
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
        <span style={{ color: c.yellow }}>{hl}</span>
        {after}
      </span>
    </div>
  );
}

const TWO_LINE_MIN = 48;

/** Two lines at 56–48 px, otherwise three lines at up to 43 px, so the card never grows. */
function captionSize(text: string, widthPx: number): number {
  const twoLines = fitFontSize(text, f.caption, TWO_LINE_MIN - 1, widthPx, 2);
  return twoLines >= TWO_LINE_MIN ? twoLines : fitFontSize(text, 43, 34, widthPx, 3);
}

export function Handle() {
  return (
    <div
      style={{
        position: 'absolute',
        top: z.handleY,
        left: z.side,
        fontFamily,
        fontWeight: 900,
        fontSize: f.handle,
        color: c.soft,
        opacity: 0.7,
      }}
    >
      {tokens.brand.handle}
    </div>
  );
}
