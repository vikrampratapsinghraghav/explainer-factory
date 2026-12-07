import { useCurrentFrame } from 'remotion';
import { Connectors, Packets } from '../kit/Connector';
import { Group } from '../kit/Group';
import { Node } from '../kit/Node';
import { diagramStateAt } from '../logic/diagramState';
import type { Timeline, TimelineScene } from '../logic/timeline';

/** Nodes, links, groups and travelling packets, all driven by the storyboard's beats. */
export function DiagramScene({ scene, timeline }: { scene: TimelineScene; timeline: Timeline }) {
  const frame = useCurrentFrame();
  if (scene.scene.type !== 'diagram') return null;
  const state = diagramStateAt(scene, timeline, frame);
  return (
    <>
      {(scene.scene.props.groups ?? []).map((g) => (
        <Group
          key={g.id}
          label={g.label}
          members={state.nodes.filter((n) => g.nodes.includes(n.id))}
          sceneFrom={scene.from}
        />
      ))}
      <Connectors links={state.links} nodes={state.nodes} sceneFrom={scene.from} />
      {state.nodes.map((n) => (
        <Node key={n.id} node={n} sceneFrom={scene.from} />
      ))}
      <Packets
        packets={state.packets}
        links={state.links}
        nodes={state.nodes}
        sceneFrom={scene.from}
      />
    </>
  );
}
