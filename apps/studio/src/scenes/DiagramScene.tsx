import { useCurrentFrame } from 'remotion';
import { Connectors, Packets } from '../kit/Connector';
import { Group } from '../kit/Group';
import { Node } from '../kit/Node';
import { diagramStateAt } from '../logic/diagramState';
import type { Timeline, TimelineScene } from '../logic/timeline';
import { ease } from '../theme/motion';

const FADE_FRAMES = 8;

/** Nodes, links, groups and travelling packets, all driven by the storyboard's beats. */
export function DiagramScene({ scene, timeline }: { scene: TimelineScene; timeline: Timeline }) {
  const frame = useCurrentFrame();
  if (scene.scene.type !== 'diagram') return null;
  const state = diagramStateAt(scene, timeline, frame);
  const fade = 1 - ease(frame, scene.from, FADE_FRAMES);
  const { leaving } = state;
  return (
    <>
      {fade > 0 && (leaving.nodes.length > 0 || leaving.links.length > 0) && (
        <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
          <Connectors
            links={leaving.links}
            nodes={[...state.nodes, ...leaving.nodes]}
            sceneFrom={scene.from}
          />
          {leaving.nodes.map((n) => (
            <Node key={n.id} node={n} sceneFrom={scene.from} />
          ))}
        </div>
      )}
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
