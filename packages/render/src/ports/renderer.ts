import type { Mouth, Script, Storyboard, Timing } from '@ef/core';

/** Video styles the studio can render; `circuit` is the default. */
export const RENDER_STYLES = ['circuit', 'circuit2'] as const;
export type RenderStyle = (typeof RENDER_STYLES)[number];

/** What the studio's Episode composition receives. */
export interface EpisodeProps extends Record<string, unknown> {
  script: Script;
  timing: Timing;
  storyboard: Storyboard;
  audio: string | null;
  /** Only set for non-default styles, so circuit renders get exactly the props they always had. */
  style?: RenderStyle;
  mouth?: Mouth | null;
}

/** Turns an episode into a video file. `episodeDir` is served as the public folder (voice.wav). */
export interface Renderer {
  render(input: { episodeDir: string; props: EpisodeProps; outFile: string }): Promise<void>;
}
