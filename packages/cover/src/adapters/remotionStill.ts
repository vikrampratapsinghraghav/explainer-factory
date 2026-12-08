import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import type { StillRenderer } from '../ports/stillRenderer';

export interface RemotionStillOptions {
  /** The studio's registerRoot file. */
  entryPoint: string;
  /** Optional Chrome to use instead of the one Remotion downloads. */
  browserExecutable: string | null;
}

/** Bundles the studio once per run, then renders frame 0 of any composition to PNG. */
export function createRemotionStill({
  entryPoint,
  browserExecutable,
}: RemotionStillOptions): StillRenderer {
  let serveUrl: Promise<string> | undefined;
  return {
    async render({ compositionId, props, outFile }) {
      serveUrl ??= bundle({ entryPoint });
      const url = await serveUrl;
      const composition = await selectComposition({
        serveUrl: url,
        id: compositionId,
        inputProps: props,
        browserExecutable,
      });
      await renderStill({
        composition,
        serveUrl: url,
        output: outFile,
        inputProps: props,
        browserExecutable,
        imageFormat: 'png',
      });
    },
  };
}
