import { loadFont as loadHead } from '@remotion/google-fonts/SpaceGrotesk';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';

/** Titles, captions and recap lines. */
export const headFont = loadHead('normal', {
  weights: ['500', '600', '700'],
  subsets: ['latin'],
}).fontFamily;

/** Tags, node labels, link labels and the handle: the "code" voice. */
export const monoFont = loadMono('normal', {
  weights: ['500', '600', '700'],
  subsets: ['latin'],
}).fontFamily;
