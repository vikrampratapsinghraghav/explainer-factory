// Composition root for the `render` CLI.
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeSoundKit } from '@ef/audio';
import { runProcess } from '@ef/core/node';
import { createFfmpegMaster } from './adapters/ffmpegMaster';
import { createRemotionRenderer } from './adapters/remotionRenderer';
import { hashSources } from './adapters/studioVersion';
import { runRenderCli } from './cli/renderCli';
import { renderEpisode } from './use-cases/renderEpisode';

if (existsSync('.env')) process.loadEnvFile('.env');

const entryPoint = fileURLToPath(import.meta.resolve('@ef/studio/entry'));
const studioDir = dirname(dirname(entryPoint));
// Everything that shapes the video: studio code + config + pinned versions, shared schemas, render options.
const videoSources = [
  join(studioDir, 'src'),
  join(studioDir, 'remotion.config.ts'),
  join(studioDir, 'package.json'),
  dirname(fileURLToPath(import.meta.resolve('@ef/core'))),
  dirname(fileURLToPath(import.meta.resolve('@ef/audio'))),
  join(import.meta.dirname, 'adapters', 'ffmpegMaster.ts'),
  join(import.meta.dirname, 'adapters', 'remotionRenderer.ts'),
];
let lastShown = -10;
const renderer = createRemotionRenderer({
  entryPoint,
  browserExecutable: process.env.REMOTION_BROWSER_EXECUTABLE || null,
  onProgress: (percent) => {
    if (percent - lastShown < 10 && percent < 100) return;
    lastShown = percent;
    process.stdout.write(`rendering… ${percent}%\n`);
  },
});

process.exitCode = await runRenderCli(process.argv.slice(2), {
  render: async (episodeDir, force) =>
    renderEpisode(resolve(episodeDir), {
      renderer,
      studioVersion: await hashSources(videoSources),
      prepareSounds: writeSoundKit,
      master: createFfmpegMaster(runProcess),
      force,
    }),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
