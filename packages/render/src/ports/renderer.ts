import type { Script, Storyboard, Timing } from '@ef/core';

/** What the studio's Episode composition receives. */
export interface EpisodeProps extends Record<string, unknown> {
  script: Script;
  timing: Timing;
  storyboard: Storyboard;
  audio: string | null;
}

/** Turns an episode into a video file. `episodeDir` is served as the public folder (voice.wav). */
export interface Renderer {
  render(input: { episodeDir: string; props: EpisodeProps; outFile: string }): Promise<void>;
}
