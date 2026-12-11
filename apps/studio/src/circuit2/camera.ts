import type { Beat } from '@ef/core';
import { beatFrame, type Timeline, type TimelineScene } from '../logic/timeline';
import { circuit2 } from '../theme/circuit2';
import { slotCenter, tokens } from '../theme/tokens';
import { drift, pushIn } from './moves';

export interface CameraTarget {
  /** Frame the camera starts moving to this target. */
  at: number;
  x: number;
  y: number;
  scale: number;
}

export interface CameraPose {
  scale: number;
  /** Translation applied to the stage after scaling around its centre, in px. */
  x: number;
  y: number;
  rotate: number;
}

const cam = circuit2.camera;
const { stage } = tokens.zone;
/** The camera scales around the middle of the stage. */
export const CAMERA_ORIGIN = {
  x: (stage.left + stage.right) / 2,
  y: (stage.top + stage.bottom) / 2,
};
const WIDE = { scale: 1, x: 0, y: 0 };
/** A target needs this many frames of calm after the push before the camera bothers to go wide again. */
const MIN_HOLD = 30;
const FOCUS_BEATS: ReadonlySet<Beat['do']> = new Set(['highlight', 'bubble', 'state', 'show']);

/** Where the camera looks during a scene: one push-in per beat that is about a node. */
export function cameraTargets(
  scene: TimelineScene,
  timeline: Timeline,
  reveal: boolean,
): CameraTarget[] {
  const s = scene.scene;
  if (s.type === 'hook') {
    return [{ at: scene.from + cam.hookPushDelay, ...slotCenter('center'), scale: cam.hookPush }];
  }
  if (s.type !== 'diagram') return [];
  const scale = reveal ? cam.revealPush : cam.push;
  return s.props.beats
    .filter((b) => FOCUS_BEATS.has(b.do) && 'node' in b)
    .map((b) => {
      const node = 'node' in b ? s.props.nodes.find((n) => n.id === b.node) : undefined;
      const point = slotCenter(node?.at ?? 'center');
      return { at: beatFrame(b, timeline.phrases), ...point, scale };
    })
    .sort((a, b) => a.at - b.at);
}

interface Pose3 {
  scale: number;
  x: number;
  y: number;
}

interface Key {
  at: number;
  frames: number;
  pose: Pose3;
}

/** Translation that brings a point to the camera origin, limited so the stage edge never shows. */
function aimAt(t: CameraTarget): Pose3 {
  const roomX = ((t.scale - 1) * (stage.right - stage.left)) / 2;
  const roomY = ((t.scale - 1) * (stage.bottom - stage.top)) / 2;
  const limit = (v: number, room: number) => Math.max(-room, Math.min(room, v));
  return {
    scale: t.scale,
    x: limit(-t.scale * (t.x - CAMERA_ORIGIN.x), roomX),
    y: limit(-t.scale * (t.y - CAMERA_ORIGIN.y), roomY),
  };
}

function keys(targets: CameraTarget[], sceneEnd: number): Key[] {
  const out: Key[] = [];
  targets.forEach((t, i) => {
    out.push({ at: t.at, frames: cam.pushFrames, pose: aimAt(t) });
    const end = targets[i + 1]?.at ?? sceneEnd;
    if (end - t.at >= cam.pushFrames + MIN_HOLD + cam.pullFrames) {
      out.push({ at: end - cam.pullFrames, frames: cam.pullFrames, pose: WIDE });
    }
  });
  return out;
}

/** Frames where the camera starts a move (push-ins and pull-backs). */
export function cameraMoves(scene: TimelineScene, timeline: Timeline, reveal: boolean): number[] {
  return keys(cameraTargets(scene, timeline, reveal), scene.to).map((k) => k.at);
}

const mix = (a: Pose3, b: Pose3, p: number): Pose3 => ({
  scale: a.scale + (b.scale - a.scale) * p,
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
});

/** The camera at `frame`: eases between targets, goes wide during long gaps, always drifts a little. */
export function cameraAt(
  frame: number,
  scene: TimelineScene,
  timeline: Timeline,
  reveal: boolean,
): CameraPose {
  let base: Pose3 = WIDE;
  let current: Key | null = null;
  for (const key of keys(cameraTargets(scene, timeline, reveal), scene.to)) {
    if (key.at > frame) break;
    if (current) base = mix(base, current.pose, pushIn(key.at, current.at, current.frames));
    current = key;
  }
  const pose = current ? mix(base, current.pose, pushIn(frame, current.at, current.frames)) : base;
  const d = drift(frame, scene.scene.id);
  const round = (v: number) => Math.round(v * 1000) / 1000;
  return {
    scale: round(pose.scale),
    x: round(pose.x + d.x),
    y: round(pose.y + d.y),
    rotate: d.rotate,
  };
}
