import { z } from 'zod';

/** `<YYYY-MM-DD>-<slug>`, e.g. `2026-12-07-bijli-ka-meter`. Also the folder name under `episodes/`. */
export const EpisodeIdSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/, 'expected <YYYY-MM-DD>-<slug>');

export const EpisodeSchema = z.object({
  id: EpisodeIdSchema,
  topicId: z.string().min(1),
  title: z.string().min(1),
  createdAt: z.iso.datetime(),
});

/** File names inside `episodes/<id>/`. Every step reads and writes only these. */
export const EPISODE_FILES = {
  script: 'script.json',
  voice: 'voice.wav',
  timing: 'timing.json',
  mouth: 'mouth.json',
  storyboard: 'storyboard.json',
  video: 'video.mp4',
  render: 'render.json',
  cover: 'cover.json',
  coverImage: 'cover.png',
  coverRender: 'cover-render.json',
  voiceClipsDir: 'voice/clips',
  qaDir: 'qa',
} as const;

export type Episode = z.infer<typeof EpisodeSchema>;
