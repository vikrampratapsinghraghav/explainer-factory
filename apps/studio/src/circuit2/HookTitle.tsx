import { useCurrentFrame } from 'remotion';
import { splitHighlight } from '../screen/BaseScreen';
import { fitFontSize } from '../screen/fitText';
import { tagLine } from '../screen/tagLine';
import { headFont, monoFont } from '../theme/fonts';
import { tokens } from '../theme/tokens';
import { slamWord } from './moves';

const { color: c, zone: z, font: f } = tokens;
const TITLE_CHAR_WIDTH_EM = 0.62;
/** Frames between one hook word slamming in and the next. */
const WORD_STAGGER = 4;

/** The hook's tag and title, the title slamming in word by word from frame 0. */
export function HookTitle({
  tag,
  total,
  title,
  highlight,
  startFrame,
}: {
  tag: string;
  total: number;
  title: string;
  highlight: string;
  startFrame: number;
}) {
  const frame = useCurrentFrame();
  const size = fitFontSize(title, f.title, 64, z.titleRight - z.side, 2, TITLE_CHAR_WIDTH_EM);
  const [before, hl] = splitHighlight(title, highlight);
  const hlStart = before.split(/\s+/).filter(Boolean).length;
  const hlEnd = hlStart + hl.split(/\s+/).filter(Boolean).length;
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
        {tagLine(tag, 1, total)}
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
        }}
      >
        {title.split(/\s+/).map((word, i) => {
          const m = slamWord(frame, startFrame + i * WORD_STAGGER);
          const lit = i >= hlStart && i < hlEnd;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: '0.25em',
                opacity: m.opacity,
                scale: String(m.scale),
                translate: `0 ${m.y}px`,
                color: lit ? c.live : c.text,
                textShadow: lit ? `0 0 ${tokens.glow * 3}px ${c.live}` : undefined,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </>
  );
}
