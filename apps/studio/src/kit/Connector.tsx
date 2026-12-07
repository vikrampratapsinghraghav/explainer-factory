import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { LinkFrame, NodeFrame } from '../logic/diagramState';
import { fontFamily } from '../theme/fonts';
import { ease, pop } from '../theme/motion';
import { nodeBox, tokens } from '../theme/tokens';
import { Envelope } from './Envelope';
import { angleOnCurve, curveBetween, curvePath, pointOnCurve, type Curve } from './geometry';
import { nodePosition } from './position';
import type { PacketFrame } from '../logic/diagramState';

const { color: c, stroke: s } = tokens;
const DRAW_FRAMES = 14;
const FLOW_FRAMES = 45;
/** Height of the label under a node; lines attach around node + label so they never cross it. */
const LABEL_HEIGHT = 64;

function withLabel<T extends { x: number; y: number } | { w: number; h: number }>(v: T): T {
  return 'h' in v ? { ...v, h: v.h + LABEL_HEIGHT } : { ...v, y: v.y + LABEL_HEIGHT / 2 };
}

function linkCurve(
  link: LinkFrame,
  nodes: NodeFrame[],
  frame: number,
  sceneFrom: number,
): Curve | null {
  const a = nodes.find((n) => n.id === link.from);
  const b = nodes.find((n) => n.id === link.to);
  if (!a || !b) return null;
  const pa = nodePosition(a, frame, sceneFrom);
  const pb = nodePosition(b, frame, sceneFrom);
  return curveBetween(
    withLabel(pa),
    withLabel(nodeBox(a.kind)),
    withLabel(pb),
    withLabel(nodeBox(b.kind)),
  );
}

/** All links of a diagram in one SVG layer, drawn behind the nodes. */
export function Connectors({
  links,
  nodes,
  sceneFrom,
}: {
  links: LinkFrame[];
  nodes: NodeFrame[];
  sceneFrom: number;
}) {
  const frame = useCurrentFrame();
  return (
    <svg
      width={tokens.video.width}
      height={tokens.video.height}
      style={{ position: 'absolute', inset: 0 }}
    >
      {links.map((link) => {
        const curve = linkCurve(link, nodes, frame, sceneFrom);
        if (!curve) return null;
        const draw = link.drawAt === null ? 1 : ease(frame, link.drawAt, DRAW_FRAMES);
        if (draw <= 0) return null;
        return <Link key={link.id} link={link} curve={curve} draw={draw} frame={frame} />;
      })}
    </svg>
  );
}

function Link({
  link,
  curve,
  draw,
  frame,
}: {
  link: LinkFrame;
  curve: Curve;
  draw: number;
  frame: number;
}) {
  const d = curvePath(curve);
  const maskId = `reveal-${link.id}`;
  const dashed = link.style === 'reply' || link.style === 'inactive';
  const strokeColor = link.style === 'broken' ? c.coral : c.ink;
  const mid = pointOnCurve(curve, 0.5);
  const flowOrigin = link.drawAt === null ? 0 : link.drawAt + DRAW_FRAMES;
  return (
    <g opacity={link.style === 'inactive' ? 0.3 : 1}>
      <mask
        id={maskId}
        maskUnits="userSpaceOnUse"
        x={0}
        y={0}
        width={tokens.video.width}
        height={tokens.video.height}
      >
        <path
          d={d}
          stroke={c.white}
          strokeWidth={60}
          fill="none"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        {link.style === 'live' ? (
          <>
            <path d={d} stroke={c.ink} strokeWidth={26} fill="none" strokeLinecap="round" />
            <path d={d} stroke={c.paper} strokeWidth={10} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <path
            d={d}
            stroke={strokeColor}
            strokeWidth={s}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={dashed ? '22 18' : undefined}
          />
        )}
      </g>
      {link.style === 'live' &&
        draw >= 1 &&
        [0, 1 / 3, 2 / 3].map((offset) => {
          const p = pointOnCurve(
            curve,
            ((((frame - flowOrigin) / FLOW_FRAMES + offset) % 1) + 1) % 1,
          );
          return <circle key={offset} cx={p.x} cy={p.y} r={7} fill={c.mint} />;
        })}
      {(link.style === 'request' || link.style === 'reply') && draw > 0.95 && (
        <Arrowhead curve={curve} />
      )}
      {link.style === 'broken' && draw > 0.5 && (
        <path
          d={`M${mid.x - 22} ${mid.y - 22} L${mid.x + 22} ${mid.y + 22} M${mid.x + 22} ${mid.y - 22} L${mid.x - 22} ${mid.y + 22}`}
          stroke={c.coral}
          strokeWidth={10}
          strokeLinecap="round"
        />
      )}
      {link.label && draw > 0.5 && <LinkLabel at={mid} text={link.label} />}
    </g>
  );
}

function Arrowhead({ curve }: { curve: Curve }) {
  const tip = curve.end;
  return (
    <path
      d="M0 0 L-34 -18 L-34 18 Z"
      fill={c.ink}
      transform={`translate(${tip.x} ${tip.y}) rotate(${angleOnCurve(curve, 1)})`}
      strokeLinejoin="round"
    />
  );
}

function LinkLabel({ at, text }: { at: { x: number; y: number }; text: string }) {
  const width = text.length * 22 + 48;
  return (
    <g transform={`translate(${at.x - width / 2} ${at.y - 28})`}>
      <rect width={width} height={56} rx={28} fill={c.yellow} stroke={c.ink} strokeWidth={6} />
      <text
        x={width / 2}
        y={38}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontWeight={900}
        fontSize={30}
        fill={c.ink}
      >
        {text}
      </text>
    </g>
  );
}

/** Envelopes travelling along their links; each disappears when it arrives. */
export function Packets({
  packets,
  links,
  nodes,
  sceneFrom,
}: {
  packets: PacketFrame[];
  links: LinkFrame[];
  nodes: NodeFrame[];
  sceneFrom: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {packets.map((packet) => {
        if (frame < packet.start || frame > packet.end) return null;
        const link = links.find((l) => l.id === packet.link);
        const curve = link && linkCurve(link, nodes, frame, sceneFrom);
        if (!curve) return null;
        const p = pointOnCurve(curve, ease(frame, packet.start, packet.end - packet.start));
        return (
          <div
            key={`${packet.link}-${packet.start}`}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              translate: '-50% -50%',
              scale: String(Math.min(1, pop(frame, packet.start, fps))),
            }}
          >
            <Envelope packet={packet.packet} />
          </div>
        );
      })}
    </>
  );
}
