import { validateStoryboard, type Script, type Storyboard } from '@ef/core';
import { result, type CheckResult } from './checkResult';

const MAX_NODES = 4;
const MAX_LINKS = 3;

/** Storyboard matches the script, and no scene shows more than the eye can follow (formula §10). */
export function checkStoryboard(script: Script, storyboard: Storyboard | undefined): CheckResult {
  if (!storyboard) return result('storyboard', 'skip', 'no storyboard.json');
  const problems = validateStoryboard(script, storyboard);
  if (problems.length > 0)
    return result('storyboard', 'fail', 'storyboard does not match the script', problems);
  const crowded = storyboard.scenes.flatMap((scene) => {
    if (scene.type !== 'diagram') return [];
    const { nodes, links } = scene.props;
    return nodes.length > MAX_NODES || links.length > MAX_LINKS
      ? [`${scene.id}: ${nodes.length} nodes, ${links.length} links`]
      : [];
  });
  return crowded.length === 0
    ? result(
        'storyboard',
        'pass',
        `${storyboard.scenes.length} scenes, ≤ ${MAX_NODES} nodes and ≤ ${MAX_LINKS} links each`,
      )
    : result('storyboard', 'warn', `scenes over ${MAX_NODES} nodes or ${MAX_LINKS} links`, crowded);
}
