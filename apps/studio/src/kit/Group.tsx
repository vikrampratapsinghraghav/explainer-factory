import { useCurrentFrame } from 'remotion';
import type { NodeFrame } from '../logic/diagramState';
import { fontFamily } from '../theme/fonts';
import { nodeBox, tokens } from '../theme/tokens';
import { nodePosition } from './position';

const { color: c } = tokens;
const PAD = 44;
const LABEL_SPACE = 70;

/** Dashed box with a label pill around nodes that live together (e.g. a data centre). */
export function Group({
  label,
  members,
  sceneFrom,
}: {
  label: string;
  members: NodeFrame[];
  sceneFrom: number;
}) {
  const frame = useCurrentFrame();
  if (members.length === 0) return null;
  const boxes = members.map((n) => ({ ...nodePosition(n, frame, sceneFrom), ...nodeBox(n.kind) }));
  const left = Math.min(...boxes.map((b) => b.x - b.w / 2)) - PAD;
  const right = Math.max(...boxes.map((b) => b.x + b.w / 2)) + PAD;
  const top = Math.min(...boxes.map((b) => b.y - b.h / 2)) - PAD;
  const bottom = Math.max(...boxes.map((b) => b.y + b.h / 2)) + PAD + LABEL_SPACE;
  return (
    <div style={{ position: 'absolute', left, top, width: right - left, height: bottom - top }}>
      <div
        style={{ position: 'absolute', inset: 0, borderRadius: 48, border: `6px dashed ${c.ink}` }}
      />
      <div
        style={{
          position: 'absolute',
          top: -28,
          left: 36,
          background: c.ink,
          color: c.white,
          borderRadius: tokens.radius.pill,
          padding: '8px 26px',
          fontFamily,
          fontWeight: 900,
          fontSize: 30,
          letterSpacing: 3,
        }}
      >
        {label}
      </div>
    </div>
  );
}
