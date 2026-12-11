import type { Mouth } from '@ef/core';
import { useCurrentFrame } from 'remotion';
import type { Timeline } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { headFont } from '../theme/fonts';
import { tokens } from '../theme/tokens';
import { chunkWords } from './captionChunks';
import { countingText, popIn, stampIn } from './moves';
import { type WordTime, wordTimes } from './wordTiming';

const { color: c, zone: z } = tokens;
const cap = circuit2.caption;
/** Words not yet spoken show faintly, so the line never shifts. */
const UNSAID = 0.28;

/** Word-by-word captions in the band under the stage; the highlight stamps in inside a glowing box. */
export function KineticCaption({ timeline, mouth }: { timeline: Timeline; mouth: Mouth | null }) {
  const frame = useCurrentFrame();
  const phrase = [...timeline.phrases].reverse().find((p) => frame >= p.from - 2);
  if (!phrase) return null;
  const chunks = chunkWords(wordTimes(phrase, mouth), cap.maxWords, cap.lineChars);
  const chunk = [...chunks].reverse().find((ch) => frame >= ch.from) ?? chunks[0];
  if (!chunk) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: cap.top,
        left: z.captionLeft,
        width: z.captionRight - z.captionLeft,
        fontFamily: headFont,
        fontWeight: 700,
        fontSize: cap.size,
        lineHeight: cap.lineHeight,
        letterSpacing: -0.5,
        color: c.text,
        textAlign: 'center',
        textShadow: `0 4px 18px ${c.bg}, 0 0 4px ${c.bg}`,
      }}
    >
      {chunk.lines.map((line, i) => (
        <div key={i}>
          {line.map((w, j) => (
            <Word key={`${w.from}-${j}`} word={w} frame={frame} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Word({ word, frame }: { word: WordTime; frame: number }) {
  const said = frame >= word.from;
  const pop = said ? popIn(frame, word.from) : 0;
  const style = {
    display: 'inline-block',
    margin: '0 0.14em',
    opacity: said ? Math.min(1, UNSAID + pop * 1.4) : UNSAID,
    scale: String(0.85 + 0.15 * Math.min(1, pop)),
  } as const;
  if (!word.emphasis) return <span style={style}>{word.text}</span>;
  return (
    <span
      style={{
        ...style,
        scale: String(said ? stampIn(frame, word.from) : 1),
        color: said ? c.bg : c.text,
        background: said ? c.live : 'transparent',
        borderRadius: 12,
        padding: '0 0.18em',
        boxShadow: `0 0 ${tokens.glow * 4}px ${c.live}`,
        textShadow: 'none',
      }}
    >
      {countingText(word.text, frame, word.from)}
    </span>
  );
}
