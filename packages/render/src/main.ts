// Composition root for the `render` CLI.
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRemotionRenderer } from './adapters/remotionRenderer';
import { hashDirectory } from './adapters/studioVersion';
import { runRenderCli } from './cli/renderCli';
import { renderEpisode } from './use-cases/renderEpisode';

if (existsSync('.env')) process.loadEnvFile('.env');

const entryPoint = fileURLToPath(import.meta.resolve('@ef/studio/entry'));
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
      studioVersion: await hashDirectory(dirname(entryPoint)),
      force,
    }),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
