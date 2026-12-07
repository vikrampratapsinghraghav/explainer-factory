import { ScriptSchema, StoryboardSchema, TimingSchema } from '@ef/core';

const phrase = (id: string) => ({ id, caption: `Caption ${id}`, tts: `Caption ${id}` });

/** Five phrases, one second each with 0.5 s gaps, at 30 fps: p1 = frames 3..33, p2 = 48..78, … */
export const script = ScriptSchema.parse({
  episodeId: '2026-12-07-test',
  title: 'Test',
  language: 'en',
  sections: [{ kind: 'hook', phrases: ['p1', 'p2', 'p3', 'p4', 'p5'].map(phrase) }],
  sources: [{ claim: 'c', url: 'https://example.com' }],
});

export const timing = TimingSchema.parse({
  sampleRate: 22050,
  durationMs: 7600,
  phrases: ['p1', 'p2', 'p3', 'p4', 'p5'].map((id, i) => ({
    id,
    caption: `Caption ${id}`,
    startMs: 100 + i * 1500,
    endMs: 1100 + i * 1500,
  })),
});

const title = { text: 'Title here', highlight: 'here' };
const nodes = [
  { id: 'you', kind: 'phone', label: 'You', at: 'left' },
  { id: 'srv', kind: 'server', label: 'Server', at: 'top' },
] as const;

export const storyboard = StoryboardSchema.parse({
  episodeId: '2026-12-07-test',
  tag: 'TEST',
  scenes: [
    {
      id: 's1',
      type: 'hook',
      phraseIds: ['p1'],
      title,
      props: { visual: 'node', kind: 'server', label: 'Server' },
    },
    {
      id: 's2',
      type: 'diagram',
      phraseIds: ['p2', 'p3'],
      title,
      props: {
        nodes,
        links: [{ id: 'l1', from: 'you', to: 'srv', style: 'live' }],
        beats: [
          { phrase: 'p2', at: 0.5, do: 'draw', link: 'l1' },
          { phrase: 'p3', at: 0, do: 'send', link: 'l1', packet: 'message' },
          { phrase: 'p3', at: 0.5, do: 'ticks', node: 'you', count: 1 },
          { phrase: 'p3', at: 0.8, do: 'state', node: 'srv', state: 'offline' },
        ],
      },
    },
    {
      id: 's3',
      type: 'diagram',
      phraseIds: ['p4'],
      title,
      props: {
        nodes: [
          { ...nodes[0], at: 'bottom-left' },
          nodes[1],
          { id: 'q', kind: 'queue', label: 'Queue', at: 'right' },
        ],
        links: [{ id: 'l1', from: 'you', to: 'srv', style: 'live' }],
        beats: [{ phrase: 'p4', at: 0.5, do: 'ticks', node: 'you', count: 2, blue: true }],
      },
    },
    {
      id: 's4',
      type: 'recap',
      phraseIds: ['p5'],
      title,
      props: { items: [{ text: 'a' }, { text: 'b' }, { text: 'c' }] },
    },
  ],
});
