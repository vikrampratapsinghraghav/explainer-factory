import { useCurrentFrame, useVideoConfig } from 'remotion';
import { NodeShape } from '../kit/shapes';
import { PhoneBody } from '../kit/chat';
import type { Timeline, TimelineScene } from '../logic/timeline';
import { fontFamily } from '../theme/fonts';
import { pop, SLIDE_FRAMES } from '../theme/motion';
import { fitInLines } from '../screen/fitText';
import { tokens } from '../theme/tokens';

const { color: c, zone: z } = tokens;
const ROW_HEIGHT = 128;
const ICON_SCALE = 0.45;
const CHECK_WIDTH = 76 + 28;
const ICON_WIDTH = 90 + 28;

/** One line at 54–44 px, else two lines at up to 42 px, so long items never overlap the next row. */
function itemSize(text: string, hasIcon: boolean): number {
  const width = z.stage.right - z.stage.left - 20 - CHECK_WIDTH - (hasIcon ? ICON_WIDTH : 0);
  return fitInLines(text, width, [
    { lines: 1, max: 54, min: 44 },
    { lines: 2, max: 42, min: 30 },
  ]).size;
}

/** Steps tick in one by one; an optional "Next:" card teases the next episode during the last phrase. */
export function RecapScene({ scene, timeline }: { scene: TimelineScene; timeline: Timeline }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (scene.scene.type !== 'recap') return null;
  const { items, next } = scene.scene.props;
  const phrases = scene.scene.phraseIds
    .map((id) => timeline.phrases.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  const lastPhrase = phrases.at(-1);
  // Every item is ticked before the last line (the teaser or share line) starts.
  const listEnd =
    phrases.length > 1 ? (phrases.at(-2)?.to ?? scene.to) : (lastPhrase?.to ?? scene.to);
  const listStart = scene.from + SLIDE_FRAMES;
  const step = (listEnd - listStart) / items.length;
  const top = z.stage.top + 20;

  return (
    <>
      {items.map((item, i) => {
        const at = Math.round(listStart + step * i);
        const shown = pop(frame, at, fps);
        const ticked = frame >= at + 8;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: top + i * ROW_HEIGHT,
              left: z.stage.left + 20,
              right: tokens.video.width - z.stage.right,
              height: ROW_HEIGHT - 24,
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              opacity: Math.min(1, shown * 1.5),
              translate: `${(1 - Math.min(1, shown)) * 40}px 0`,
            }}
          >
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                flexShrink: 0,
                border: `6px solid ${c.ink}`,
                background: ticked ? c.mint : c.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {ticked && (
                <svg width={40} height={30} viewBox="0 0 34 26">
                  <path
                    d="M3 13 L12 22 L31 4"
                    fill="none"
                    stroke={c.ink}
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
            {item.kind && (
              <div
                style={{
                  width: 90,
                  height: 90,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ scale: String(ICON_SCALE) }}>
                  {item.kind === 'phone' ? <PhoneBody /> : <NodeShape kind={item.kind} />}
                </div>
              </div>
            )}
            <div
              style={{
                fontFamily,
                fontWeight: 900,
                fontSize: itemSize(item.text, Boolean(item.kind)),
                color: c.ink,
                lineHeight: 1.1,
              }}
            >
              {item.text}
            </div>
          </div>
        );
      })}
      {next && lastPhrase && frame >= lastPhrase.from - 4 && (
        <div
          style={{
            position: 'absolute',
            left: z.stage.left + 20,
            right: tokens.video.width - z.stage.right,
            top: top + items.length * ROW_HEIGHT + 20,
            background: c.yellow,
            border: `6px solid ${c.ink}`,
            borderRadius: tokens.radius.card,
            padding: '26px 36px',
            fontFamily,
            fontWeight: 900,
            fontSize: 50,
            color: c.ink,
            scale: String(pop(frame, lastPhrase.from - 4, fps)),
          }}
        >
          <span style={{ color: c.coral }}>Next: </span>
          {next}
        </div>
      )}
    </>
  );
}
