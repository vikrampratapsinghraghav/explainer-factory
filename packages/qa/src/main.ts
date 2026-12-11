// Composition root for the `qa` CLI.
import { resolve } from 'node:path';
import { runProcess } from '@ef/core/node';
import { runQaCli } from './cli/qaCli';
import { makeComparison } from './use-cases/makeComparison';
import { makeContactSheet } from './use-cases/makeContactSheet';
import { runScriptReview } from './use-cases/runScriptReview';
import { runSyncCheck } from './use-cases/runSyncCheck';

process.exitCode = await runQaCli(process.argv.slice(2), {
  sync: (episodeDir) => runSyncCheck(resolve(episodeDir)),
  sheet: (episodeDir) => makeContactSheet(resolve(episodeDir), { run: runProcess }),
  script: (episodeDir) => runScriptReview(resolve(episodeDir)),
  compare: (episodeDir) => makeComparison(resolve(episodeDir), { run: runProcess }),
  out: (line) => process.stdout.write(`${line}\n`),
  err: (line) => process.stderr.write(`${line}\n`),
});
