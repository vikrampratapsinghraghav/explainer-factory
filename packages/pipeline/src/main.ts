// Composition root for the `daily` CLI (`pnpm daily`) used by the make and post workflows.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runPipelineCli } from './cli/pipelineCli';
import { checkEpisodeGate, decideNextPost, type ReadText } from './use-cases/pipelineSteps';

const readText: ReadText = (path) =>
  readFile(resolve(path), 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });

process.exitCode = await runPipelineCli(process.argv.slice(2), {
  next: (input) => decideNextPost(input, readText),
  gate: (episodeDir) => checkEpisodeGate(episodeDir, readText),
  queue: async (path) => {
    const text = await readText(path);
    if (text === undefined) throw new Error(`${path} not found`);
    return text;
  },
  now: () => new Date(),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
