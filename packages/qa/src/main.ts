// Composition root for the `qa` CLI.
import { resolve } from 'node:path';
import { runQaCli } from './cli/qaCli';
import { runSyncCheck } from './use-cases/runSyncCheck';

process.exitCode = await runQaCli(process.argv.slice(2), {
  sync: (episodeDir) => runSyncCheck(resolve(episodeDir)),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
