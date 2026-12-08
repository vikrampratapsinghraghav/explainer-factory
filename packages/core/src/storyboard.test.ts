import { describe, expect, it } from 'vitest';
import { ScriptSchema, type Script } from './script';
import { StoryboardSchema, validateStoryboard, type Storyboard } from './storyboard';

const phrase = (id: string) => ({ id, caption: `Caption ${id}`, tts: `Caption ${id}` });

const script: Script = ScriptSchema.parse({
  episodeId: '2026-12-07-test',
  title: 'Test',
  language: 'en',
  sections: [
    { kind: 'hook', phrases: [phrase('p1')] },
    { kind: 'rule', phrases: [phrase('p2'), phrase('p3'), phrase('p4')] },
    { kind: 'recap', phrases: [phrase('p5')] },
  ],
  sources: [{ claim: 'c', url: 'https://example.com' }],
});

const storyboard = (): Storyboard =>
  StoryboardSchema.parse({
    episodeId: '2026-12-07-test',
    tag: 'HOW WHATSAPP WORKS',
    scenes: [
      {
        id: 's1',
        type: 'hook',
        phraseIds: ['p1'],
        title: { text: 'What happens when you hit Send?', highlight: 'Send' },
        props: { visual: 'chat-send', messages: [{ from: 'me', text: 'hi' }] },
      },
      {
        id: 's2',
        type: 'diagram',
        phraseIds: ['p2', 'p3', 'p4'],
        title: { text: 'Step 1: to the server', highlight: 'server' },
        props: {
          nodes: [
            { id: 'you', kind: 'phone', label: 'You', at: 'left' },
            { id: 'srv', kind: 'server', label: 'Server', at: 'top' },
          ],
          links: [{ id: 'l1', from: 'you', to: 'srv', style: 'live' }],
          beats: [
            { phrase: 'p2', at: 0.1, do: 'draw', link: 'l1' },
            { phrase: 'p3', at: 0.2, do: 'send', link: 'l1', packet: 'message' },
            { phrase: 'p4', at: 0.5, do: 'ticks', node: 'you', count: 1 },
          ],
        },
      },
      {
        id: 's3',
        type: 'recap',
        phraseIds: ['p5'],
        title: { text: 'The whole trip', highlight: 'trip' },
        props: {
          items: [{ text: 'Live line', kind: 'phone' }, { text: 'Server' }, { text: 'Ticks' }],
          next: 'Group chats',
        },
      },
    ],
  });

type DiagramScene = Extract<Storyboard['scenes'][number], { type: 'diagram' }>;
const diagram = (sb: Storyboard) => sb.scenes[1] as DiagramScene;

describe('StoryboardSchema', () => {
  it('accepts the sample storyboard', () => {
    expect(validateStoryboard(script, storyboard())).toEqual([]);
  });

  it('rejects an unknown node kind', () => {
    const raw = JSON.parse(JSON.stringify(storyboard()));
    raw.scenes[1].props.nodes[0].kind = 'toaster';
    expect(StoryboardSchema.safeParse(raw).success).toBe(false);
  });

  it.each([
    'satellite',
    'undersea-cable',
    'tag',
    'card',
    'payment-terminal',
    'car',
    'map-pin',
    'cloud-storage',
    'key',
    'browser',
    'camera',
    'battery',
    'cell-tower',
    'wifi-router',
    'ai-chip',
  ])('accepts the %s node kind for upcoming topics', (kind) => {
    const raw = JSON.parse(JSON.stringify(storyboard()));
    raw.scenes[1].props.nodes[1].kind = kind;
    expect(StoryboardSchema.safeParse(raw).success).toBe(true);
  });

  it('limits recap items to 3-5', () => {
    const raw = JSON.parse(JSON.stringify(storyboard()));
    raw.scenes[2].props.items = [{ text: 'one' }];
    expect(StoryboardSchema.safeParse(raw).success).toBe(false);
  });
});

describe('validateStoryboard', () => {
  it('reports a missing phrase', () => {
    const sb = storyboard();
    diagram(sb).phraseIds = ['p2', 'p4'];
    diagram(sb).props.beats = [];
    expect(validateStoryboard(script, sb)).toEqual(['phrase "p3" is missing from the storyboard']);
  });

  it('reports a phrase used twice', () => {
    const sb = storyboard();
    sb.scenes[0]!.phraseIds = ['p1', 'p2'];
    expect(validateStoryboard(script, sb)).toEqual(['phrase "p2" is in more than one scene']);
  });

  it('reports phrases out of script order', () => {
    const sb = storyboard();
    diagram(sb).phraseIds = ['p2', 'p4', 'p3'];
    expect(validateStoryboard(script, sb)).toEqual(['phrases are out of script order at "p3"']);
  });

  it('reports a phrase that is not in the script', () => {
    const sb = storyboard();
    sb.scenes[2]!.phraseIds = ['p5', 'p9'];
    expect(validateStoryboard(script, sb)).toEqual([
      'scene "s3": phrase "p9" is not in the script',
    ]);
  });

  it('reports beats that use unknown links, nodes or phrases', () => {
    const sb = storyboard();
    diagram(sb).props.beats = [
      { phrase: 'p2', at: 0, do: 'draw', link: 'l9' },
      { phrase: 'p3', at: 0, do: 'state', node: 'ghost', state: 'offline' },
      { phrase: 'p5', at: 0, do: 'highlight', node: 'you' },
    ];
    expect(validateStoryboard(script, sb)).toEqual([
      'scene "s2": beat uses unknown link "l9"',
      'scene "s2": beat uses unknown node "ghost"',
      'scene "s2": beat phrase "p5" is not in this scene',
    ]);
  });

  it('reports a link to an unknown node', () => {
    const sb = storyboard();
    diagram(sb).props.links = [{ id: 'l1', from: 'you', to: 'x', style: 'live' }];
    diagram(sb).props.beats = [];
    expect(validateStoryboard(script, sb)).toEqual([
      'scene "s2": link "l1" points to unknown node "x"',
    ]);
  });

  it('reports a group with an unknown node', () => {
    const sb = storyboard();
    diagram(sb).props.groups = [{ id: 'g1', label: 'DATA CENTRE', nodes: ['srv', 'db'] }];
    expect(validateStoryboard(script, sb)).toEqual([
      'scene "s2": group "g1" has unknown node "db"',
    ]);
  });

  it('reports a title highlight that is not in the title', () => {
    const sb = storyboard();
    sb.scenes[0]!.title.highlight = 'Foo';
    expect(validateStoryboard(script, sb)).toEqual([
      'scene "s1": title highlight "Foo" is not in the title',
    ]);
  });

  it('reports a storyboard for another episode', () => {
    const sb = { ...storyboard(), episodeId: '2026-12-07-other' };
    expect(validateStoryboard(script, sb)).toEqual([
      'storyboard is for "2026-12-07-other" but the script is "2026-12-07-test"',
    ]);
  });
});
