export interface Pt {
  x: number;
  y: number;
}

export interface Box {
  w: number;
  h: number;
}

/** A gentle quadratic arc between two node edges; packets ride along it. */
export interface Curve {
  start: Pt;
  control: Pt;
  end: Pt;
}

const BEND = 0.18;

/** Where a line from `center` towards `target` leaves the box, pushed out by `gap`. */
export function edgePoint(center: Pt, box: Box, target: Pt, gap = 0): Pt {
  const dx = target.x - center.x;
  const dy = target.y - center.y;
  if (dx === 0 && dy === 0) return center;
  const scale = Math.min(
    dx === 0 ? Infinity : box.w / 2 / Math.abs(dx),
    dy === 0 ? Infinity : box.h / 2 / Math.abs(dy),
  );
  const length = Math.hypot(dx, dy);
  const reach = scale * length + gap;
  return { x: round(center.x + (dx / length) * reach), y: round(center.y + (dy / length) * reach) };
}

/** Arc from box A to box B, bending towards the top of the screen. */
export function curveBetween(a: Pt, boxA: Box, b: Pt, boxB: Box, gap = 18): Curve {
  const start = edgePoint(a, boxA, b, gap);
  const end = edgePoint(b, boxB, a, gap);
  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  let nx = -(end.y - start.y) / (length || 1);
  let ny = (end.x - start.x) / (length || 1);
  if (ny > 0) [nx, ny] = [-nx, -ny];
  return {
    start,
    end,
    control: { x: round(mid.x + nx * length * BEND), y: round(mid.y + ny * length * BEND) },
  };
}

export function pointOnCurve({ start, control, end }: Curve, t: number): Pt {
  const u = 1 - t;
  return {
    x: round(u * u * start.x + 2 * u * t * control.x + t * t * end.x),
    y: round(u * u * start.y + 2 * u * t * control.y + t * t * end.y),
  };
}

/** Direction of travel at `t`, in degrees (0 = pointing right). */
export function angleOnCurve({ start, control, end }: Curve, t: number): number {
  const dx = 2 * (1 - t) * (control.x - start.x) + 2 * t * (end.x - control.x);
  const dy = 2 * (1 - t) * (control.y - start.y) + 2 * t * (end.y - control.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

export function curvePath({ start, control, end }: Curve): string {
  return `M${start.x} ${start.y} Q${control.x} ${control.y} ${end.x} ${end.y}`;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
