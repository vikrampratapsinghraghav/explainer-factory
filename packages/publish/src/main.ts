// Composition root for `pnpm published sync`: rebuilds published.json from the publisher's log.
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { syncPublished } from './use-cases/syncPublished';

const [command, ...rest] = process.argv.slice(2);
if (command !== 'sync' || rest.length > 0) {
  process.stderr.write('usage: published sync\n');
  process.exitCode = 2;
} else {
  const log = process.env.PUBLISHER_LOG ?? join(homedir(), '.config/publisher/posts.jsonl');
  const record = await syncPublished(log, resolve('published.json'));
  const episodes = new Set(record.map((e) => e.episodeId)).size;
  process.stdout.write(`published.json: ${record.length} posts, ${episodes} episodes\n`);
}
