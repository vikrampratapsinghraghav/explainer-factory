import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import type { Renderer } from '../ports/renderer';

export interface RemotionOptions {
  /** The studio's registerRoot file. */
  entryPoint: string;
  /** Optional Chrome to use instead of the one Remotion downloads. */
  browserExecutable: string | null;
  onProgress(percent: number): void;
}

const COMPOSITION_ID = 'Episode';

/** Bundles the studio with the episode folder as its public dir and renders H.264 + AAC. */
export function createRemotionRenderer({
  entryPoint,
  browserExecutable,
  onProgress,
}: RemotionOptions): Renderer {
  return {
    async render({ episodeDir, props, outFile }) {
      const serveUrl = await bundle({ entryPoint, publicDir: episodeDir });
      const composition = await selectComposition({
        serveUrl,
        id: COMPOSITION_ID,
        inputProps: props,
        browserExecutable,
      });
      await renderMedia({
        composition,
        serveUrl,
        codec: 'h264',
        outputLocation: outFile,
        inputProps: props,
        browserExecutable,
        onProgress: ({ progress }) => onProgress(Math.round(progress * 100)),
      });
    },
  };
}
