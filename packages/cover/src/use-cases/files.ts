import { access, rename } from 'node:fs/promises';
import type { StillRenderer } from '../ports/stillRenderer';

export async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/** Renders to `<out>.partial.png` and renames, so a crash never leaves a half-written PNG. */
export async function renderAtomically(
  renderer: StillRenderer,
  compositionId: string,
  props: Record<string, unknown>,
  outFile: string,
): Promise<void> {
  const partial = outFile.replace(/\.png$/, '.partial.png');
  await renderer.render({ compositionId, props, outFile: partial });
  await rename(partial, outFile);
}
