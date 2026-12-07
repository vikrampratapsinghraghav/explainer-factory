import type { StoryboardScene } from '@ef/core';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bubble, PhoneBody } from '../kit/chat';
import { NodeShape } from '../kit/shapes';
import type { Timeline, TimelineScene } from '../logic/timeline';
import { ease, pop, SLIDE_FRAMES } from '../theme/motion';
import { fontFamily } from '../theme/fonts';
import { slotCenter, tokens } from '../theme/tokens';

const { color: c, stroke: s } = tokens;
type HookProps = Extract<StoryboardScene, { type: 'hook' }>['props'];

const PHONE = { w: 380, h: 640 };
const MESSAGE_GAP = 12;
const TAP_LEAD = 18;

export function HookScene({ scene, timeline }: { scene: TimelineScene; timeline: Timeline }) {
  if (scene.scene.type !== 'hook') return null;
  const props: HookProps = scene.scene.props;
  return props.visual === 'chat-send' ? (
    <ChatSend messages={props.messages} scene={scene} timeline={timeline} />
  ) : (
    <BigNode kind={props.kind} label={props.label} scene={scene} />
  );
}

function ChatSend({
  messages,
  scene,
  timeline,
}: {
  messages: Extract<HookProps, { visual: 'chat-send' }>['messages'];
  scene: TimelineScene;
  timeline: Timeline;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = scene.from + SLIDE_FRAMES;
  const firstPhrase = timeline.phrases.find((p) => p.id === scene.scene.phraseIds[0]);
  const tapAt = (firstPhrase?.to ?? start + 60) - TAP_LEAD;
  const tap = interpolate(frame, [tapAt, tapAt + 4, tapAt + 10], [1, 0.85, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ring = ease(frame, tapAt, 16);
  const center = slotCenter('center');
  return (
    <div
      style={{
        position: 'absolute',
        left: center.x - PHONE.w / 2,
        top: center.y - PHONE.h / 2,
        scale: String(pop(frame, start - 8, fps)),
        transformOrigin: 'center bottom',
      }}
    >
      <PhoneBody width={PHONE.w} height={PHONE.h}>
        <div style={{ padding: '24px 10px' }}>
          {messages.map((m, i) => (
            <Bubble
              key={i}
              mine={m.from === 'me'}
              size={36}
              scale={pop(frame, start + i * MESSAGE_GAP, fps)}
            >
              {m.text}
            </Bubble>
          ))}
        </div>
        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            bottom: 70,
            height: 96,
            borderRadius: 48,
            border: `6px solid ${c.ink}`,
            background: c.paper,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 8,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 78,
              height: 78,
              borderRadius: 39,
              background: c.mint,
              border: `6px solid ${c.ink}`,
              scale: String(tap),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={36} height={36} viewBox="0 0 36 36">
              <path d="M6 18 L30 6 L22 30 L18 20 Z" fill={c.ink} strokeLinejoin="round" />
            </svg>
            {ring > 0 && ring < 1 && (
              <div
                style={{
                  position: 'absolute',
                  inset: -10 - ring * 50,
                  borderRadius: 999,
                  border: `${s - 2}px solid ${c.coral}`,
                  opacity: 1 - ring,
                }}
              />
            )}
          </div>
        </div>
      </PhoneBody>
    </div>
  );
}

function BigNode({
  kind,
  label,
  scene,
}: {
  kind: Extract<HookProps, { visual: 'node' }>['kind'];
  label: string;
  scene: TimelineScene;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = scene.from + SLIDE_FRAMES;
  const center = slotCenter('center');
  const pulse = ((frame - start) % 45) / 45;
  return (
    <div
      style={{
        position: 'absolute',
        left: center.x,
        top: center.y,
        translate: '-50% -50%',
        scale: String(pop(frame, start, fps)),
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -60 - pulse * 80,
          borderRadius: 999,
          border: `${s}px solid ${c.yellow}`,
          opacity: frame > start ? 1 - pulse : 0,
        }}
      />
      <div style={{ scale: '2' }}>
        {kind === 'phone' ? <PhoneBody /> : <NodeShape kind={kind} />}
      </div>
      <div
        style={{
          position: 'absolute',
          top: '100%',
          left: '50%',
          translate: '-50% 140px',
          whiteSpace: 'nowrap',
          fontFamily,
          fontWeight: 900,
          fontSize: 48,
          color: c.ink,
        }}
      >
        {label}
      </div>
    </div>
  );
}
