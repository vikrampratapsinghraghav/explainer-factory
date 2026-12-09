// Composition root for the `cover` CLI.
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashSources } from '@ef/core/node';
import { createRemotionStill } from './adapters/remotionStill';
import { runCoverCli } from './cli/coverCli';
import { exportBrand, renderCoverGrid } from './use-cases/profileImages';
import { renderCover } from './use-cases/renderCover';

if (existsSync('.env')) process.loadEnvFile('.env');

const entryPoint = fileURLToPath(import.meta.resolve('@ef/studio/entry'));
const studioDir = dirname(dirname(entryPoint));
// Everything that shapes a cover: studio code + config + pinned versions, shared schemas, this adapter.
const coverSources = [
  join(studioDir, 'src'),
  join(studioDir, 'remotion.config.ts'),
  join(studioDir, 'package.json'),
  dirname(fileURLToPath(import.meta.resolve('@ef/core'))),
  join(import.meta.dirname, 'adapters', 'remotionStill.ts'),
];
const renderer = createRemotionStill({
  entryPoint,
  browserExecutable: process.env.REMOTION_BROWSER_EXECUTABLE || null,
});

process.exitCode = await runCoverCli(process.argv.slice(2), {
  cover: async (episodeDir, force) =>
    renderCover(resolve(episodeDir), {
      renderer,
      studioVersion: await hashSources(coverSources),
      force,
    }),
  grid: (episodesDir) => renderCoverGrid(resolve(episodesDir), { renderer }),
  brand: (brandDir, episodesDir) =>
    exportBrand(resolve(brandDir), resolve(episodesDir), { renderer }),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
