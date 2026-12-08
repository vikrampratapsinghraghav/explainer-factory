import { z } from 'zod';
import { EpisodeIdSchema } from './episode';
import { allPhrases, type Script } from './script';

export const NODE_KINDS = [
  'phone',
  'laptop',
  'person',
  'server',
  'load-balancer',
  'database',
  'cache',
  'queue',
  'internet',
  'api-gateway',
  'push-service',
  'lock',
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
] as const;

/** Named places on a 3×3 grid over the stage; the theme turns them into pixels. */
export const SLOTS = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
] as const;

export const LINK_STYLES = ['request', 'reply', 'live', 'inactive', 'broken'] as const;
export const NODE_STATES = ['normal', 'active', 'offline', 'error', 'done'] as const;
export const PACKETS = ['message', 'encrypted', 'data'] as const;

const id = z.string().regex(/^[a-z0-9-]+$/, 'lowercase id, digits and dashes only');
const NodeKindSchema = z.enum(NODE_KINDS);

/** `at` is a fraction of the phrase's spoken duration, so motion follows the voice. */
const beatBase = { phrase: id, at: z.number().min(0).max(1) };

const BeatSchema = z.discriminatedUnion('do', [
  z.object({ ...beatBase, do: z.literal('show'), node: id }),
  z.object({ ...beatBase, do: z.literal('draw'), link: id }),
  z.object({ ...beatBase, do: z.literal('send'), link: id, packet: z.enum(PACKETS) }),
  z.object({ ...beatBase, do: z.literal('state'), node: id, state: z.enum(NODE_STATES) }),
  z.object({
    ...beatBase,
    do: z.literal('ticks'),
    node: id,
    count: z.union([z.literal(1), z.literal(2)]),
    blue: z.boolean().optional(),
  }),
  z.object({
    ...beatBase,
    do: z.literal('bubble'),
    node: id,
    text: z.string().min(1),
    /** false = a received message (grey). */
    mine: z.boolean().optional(),
  }),
  z.object({ ...beatBase, do: z.literal('highlight'), node: id }),
  z.object({ ...beatBase, do: z.literal('wait'), node: id }),
]);

const sceneBase = {
  id,
  phraseIds: z.array(id).min(1),
  title: z.object({ text: z.string().min(1), highlight: z.string().min(1) }),
};

const HookSceneSchema = z.object({
  ...sceneBase,
  type: z.literal('hook'),
  props: z.discriminatedUnion('visual', [
    z.object({
      visual: z.literal('chat-send'),
      messages: z
        .array(z.object({ from: z.enum(['me', 'them']), text: z.string().min(1) }))
        .min(1)
        .max(4),
    }),
    z.object({ visual: z.literal('node'), kind: NodeKindSchema, label: z.string().min(1) }),
  ]),
});

const DiagramSceneSchema = z.object({
  ...sceneBase,
  type: z.literal('diagram'),
  props: z.object({
    nodes: z
      .array(z.object({ id, kind: NodeKindSchema, label: z.string().min(1), at: z.enum(SLOTS) }))
      .min(1),
    links: z.array(
      z.object({ id, from: id, to: id, style: z.enum(LINK_STYLES), label: z.string().optional() }),
    ),
    groups: z
      .array(z.object({ id, label: z.string().min(1), nodes: z.array(id).min(1) }))
      .optional(),
    beats: z.array(BeatSchema),
  }),
});

const RecapSceneSchema = z.object({
  ...sceneBase,
  type: z.literal('recap'),
  props: z.object({
    items: z
      .array(z.object({ text: z.string().min(1), kind: NodeKindSchema.optional() }))
      .min(3)
      .max(5),
    /** Teaser for the next episode, shown during the last phrase. */
    next: z.string().min(1).optional(),
  }),
});

const StoryboardSceneSchema = z.discriminatedUnion('type', [
  HookSceneSchema,
  DiagramSceneSchema,
  RecapSceneSchema,
]);

/** Which scene shows which phrases and what happens on screen. No pixels: layout is the theme's job. */
export const StoryboardSchema = z.object({
  episodeId: EpisodeIdSchema,
  tag: z.string().min(1),
  scenes: z.array(StoryboardSceneSchema).min(1),
});

export type Beat = z.infer<typeof BeatSchema>;
export type NodeKind = z.infer<typeof NodeKindSchema>;
export type Slot = (typeof SLOTS)[number];
export type LinkStyle = (typeof LINK_STYLES)[number];
export type NodeState = (typeof NODE_STATES)[number];
export type Packet = (typeof PACKETS)[number];
export type StoryboardScene = z.infer<typeof StoryboardSceneSchema>;
export type DiagramScene = z.infer<typeof DiagramSceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;

/** Cross-checks a storyboard against its script. Returns problems; empty means it is usable. */
export function validateStoryboard(script: Script, storyboard: Storyboard): string[] {
  if (storyboard.episodeId !== script.episodeId) {
    return [`storyboard is for "${storyboard.episodeId}" but the script is "${script.episodeId}"`];
  }
  return [...checkPhraseCoverage(script, storyboard), ...storyboard.scenes.flatMap(checkScene)];
}

function checkPhraseCoverage(script: Script, storyboard: Storyboard): string[] {
  const order = allPhrases(script).map((p) => p.id);
  const used = storyboard.scenes.flatMap((s) =>
    s.phraseIds.map((phraseId) => ({ scene: s.id, phraseId })),
  );
  const problems: string[] = [];
  const seen = new Set<string>();
  let lastIndex = -1;
  for (const { scene, phraseId } of used) {
    const index = order.indexOf(phraseId);
    if (index < 0) {
      problems.push(`scene "${scene}": phrase "${phraseId}" is not in the script`);
    } else if (seen.has(phraseId)) {
      problems.push(`phrase "${phraseId}" is in more than one scene`);
    } else if (index < lastIndex) {
      problems.push(`phrases are out of script order at "${phraseId}"`);
    }
    seen.add(phraseId);
    lastIndex = Math.max(lastIndex, index);
  }
  for (const phraseId of order) {
    if (!seen.has(phraseId)) problems.push(`phrase "${phraseId}" is missing from the storyboard`);
  }
  return problems;
}

function checkScene(scene: StoryboardScene): string[] {
  const problems: string[] = [];
  if (!scene.title.text.includes(scene.title.highlight)) {
    problems.push(`title highlight "${scene.title.highlight}" is not in the title`);
  }
  if (scene.type === 'diagram') problems.push(...checkDiagram(scene));
  return problems.map((problem) => `scene "${scene.id}": ${problem}`);
}

function checkDiagram(scene: DiagramScene): string[] {
  const nodes = new Set(scene.props.nodes.map((n) => n.id));
  const links = new Set(scene.props.links.map((l) => l.id));
  const phrases = new Set(scene.phraseIds);
  const problems: string[] = [];
  for (const link of scene.props.links) {
    for (const end of [link.from, link.to]) {
      if (!nodes.has(end)) problems.push(`link "${link.id}" points to unknown node "${end}"`);
    }
  }
  for (const group of scene.props.groups ?? []) {
    for (const node of group.nodes) {
      if (!nodes.has(node)) problems.push(`group "${group.id}" has unknown node "${node}"`);
    }
  }
  for (const beat of scene.props.beats) {
    if ('link' in beat && !links.has(beat.link))
      problems.push(`beat uses unknown link "${beat.link}"`);
    if ('node' in beat && !nodes.has(beat.node))
      problems.push(`beat uses unknown node "${beat.node}"`);
    if (!phrases.has(beat.phrase))
      problems.push(`beat phrase "${beat.phrase}" is not in this scene`);
  }
  return problems;
}
