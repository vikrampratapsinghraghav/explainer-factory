import { describe, expect, it } from 'vitest';
import { diagramStateAt } from './diagramState';
import { script, storyboard, timing } from './fixtures';
import { buildTimeline } from './timeline';

const timeline = buildTimeline(script, timing, storyboard, 30);
const [, s2, s3] = timeline.scenes as [
  unknown,
  (typeof timeline.scenes)[number],
  (typeof timeline.scenes)[number],
];
const node = (frame: ReturnType<typeof diagramStateAt>, id: string) =>
  frame.nodes.find((n) => n.id === id)!;

describe('diagramStateAt', () => {
  it('pops nodes in fresh, staggered, when the previous scene is not a diagram', () => {
    const state = diagramStateAt(s2, timeline, s2.from);
    const [a, b] = state.nodes;
    expect(a!.appearAt).not.toBeNull();
    expect(b!.appearAt!).toBeGreaterThan(a!.appearAt!);
  });

  it('applies the latest beat at or before the frame', () => {
    expect(node(diagramStateAt(s2, timeline, 95), 'you').ticks.count).toBe(0);
    expect(node(diagramStateAt(s2, timeline, 108), 'you').ticks.count).toBe(1);
    expect(node(diagramStateAt(s2, timeline, 100), 'srv').state).toBe('normal');
    expect(node(diagramStateAt(s2, timeline, 120), 'srv').state).toBe('offline');
  });

  it('draws a link at its draw beat', () => {
    expect(diagramStateAt(s2, timeline, 50).links[0]!.drawAt).toBe(63);
  });

  it('times a packet over 55% of its phrase', () => {
    expect(diagramStateAt(s2, timeline, 100).packets).toEqual([
      { link: 'l1', packet: 'message', start: 93, end: 93 + Math.round(0.55 * 30) },
    ]);
  });

  it('carries nodes, their state and drawn links into the next diagram scene', () => {
    const state = diagramStateAt(s3, timeline, s3.from);
    expect(node(state, 'you')).toMatchObject({
      appearAt: null,
      ticks: { count: 1, blue: false },
      fromSlot: 'left',
      slot: 'bottom-left',
    });
    expect(node(state, 'srv')).toMatchObject({ appearAt: null, state: 'offline' });
    expect(node(state, 'srv').fromSlot).toBeUndefined();
    expect(node(state, 'q').appearAt).not.toBeNull();
    expect(state.links[0]!.drawAt).toBeNull();
  });

  it('keeps applying beats on carried nodes', () => {
    expect(node(diagramStateAt(s3, timeline, 200), 'you').ticks).toEqual({ count: 2, blue: true });
  });

  it('marks a node waiting until its next state change', () => {
    const sb = structuredClone(storyboard);
    const scene = sb.scenes[1]!;
    if (scene.type !== 'diagram') throw new Error('fixture changed');
    scene.props.beats.push({ phrase: 'p2', at: 0, do: 'wait', node: 'srv' });
    const t = buildTimeline(script, timing, sb, 30);
    expect(node(diagramStateAt(t.scenes[1]!, t, 60), 'srv').waiting).toBe(true);
    expect(node(diagramStateAt(t.scenes[1]!, t, 120), 'srv').waiting).toBe(false);
  });

  it('turns a highlight beat into the active state', () => {
    const sb = structuredClone(storyboard);
    const scene = sb.scenes[1]!;
    if (scene.type !== 'diagram') throw new Error('fixture changed');
    scene.props.beats = [{ phrase: 'p2', at: 0, do: 'highlight', node: 'you' }];
    const t = buildTimeline(script, timing, sb, 30);
    expect(node(diagramStateAt(t.scenes[1]!, t, 60), 'you').state).toBe('active');
  });

  it('shows a bubble as sent by default and as received when mine is false', () => {
    const sb = structuredClone(storyboard);
    const scene = sb.scenes[1]!;
    if (scene.type !== 'diagram') throw new Error('fixture changed');
    scene.props.beats = [
      { phrase: 'p2', at: 0, do: 'bubble', node: 'you', text: 'hi' },
      { phrase: 'p2', at: 0, do: 'bubble', node: 'srv', text: 'hi', mine: false },
    ];
    const t = buildTimeline(script, timing, sb, 30);
    const state = diagramStateAt(t.scenes[1]!, t, 60);
    expect(node(state, 'you').bubble).toEqual({ text: 'hi', mine: true });
    expect(node(state, 'srv').bubble).toEqual({ text: 'hi', mine: false });
  });

  it('lists nodes and links from the previous diagram that this scene drops, so they can fade out', () => {
    const sb = structuredClone(storyboard);
    const next = sb.scenes[2]!;
    if (next.type !== 'diagram') throw new Error('fixture changed');
    next.props.nodes = next.props.nodes.filter((n) => n.id !== 'srv');
    next.props.links = [];
    const t = buildTimeline(script, timing, sb, 30);
    const state = diagramStateAt(t.scenes[2]!, t, t.scenes[2]!.from);
    expect(state.leaving.nodes.map((n) => n.id)).toEqual(['srv']);
    expect(state.leaving.links.map((l) => l.id)).toEqual(['l1']);
  });

  it('shows a phone typing just before it sends a message, not long before and not after', () => {
    const sb = structuredClone(storyboard);
    const scene = sb.scenes[1]!;
    if (scene.type !== 'diagram') throw new Error('fixture changed');
    scene.props.beats = [{ phrase: 'p3', at: 0.5, do: 'bubble', node: 'you', text: 'hi' }];
    const t = buildTimeline(script, timing, sb, 30);
    const at = 108; // p3 is frames 93..123
    expect(node(diagramStateAt(t.scenes[1]!, t, at - 30), 'you').typing).toBe(false);
    expect(node(diagramStateAt(t.scenes[1]!, t, at - 10), 'you').typing).toBe(true);
    expect(node(diagramStateAt(t.scenes[1]!, t, at), 'you').typing).toBe(false);
  });

  it('records when a bubble appeared and when a received message buzzed the phone', () => {
    const sb = structuredClone(storyboard);
    const scene = sb.scenes[1]!;
    if (scene.type !== 'diagram') throw new Error('fixture changed');
    scene.props.beats = [
      { phrase: 'p3', at: 0.5, do: 'bubble', node: 'you', text: 'hi' },
      { phrase: 'p3', at: 0.5, do: 'bubble', node: 'srv', text: 'hi', mine: false },
    ];
    const t = buildTimeline(script, timing, sb, 30);
    const state = diagramStateAt(t.scenes[1]!, t, 115);
    expect(node(state, 'you')).toMatchObject({ bubbleAt: 108 });
    expect(node(state, 'you').buzzAt).toBeUndefined();
    expect(node(state, 'srv')).toMatchObject({ bubbleAt: 108, buzzAt: 108 });
  });
});
