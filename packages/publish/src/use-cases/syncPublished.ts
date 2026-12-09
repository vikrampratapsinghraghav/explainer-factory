import { readFile } from 'node:fs/promises';
import { writeJsonFile } from '@ef/core/node';
import {
  buildPublishedRecord,
  PostRowSchema,
  type PublishedEntry,
} from '../domain/publishedRecord';

/** Rebuilds `published.json` from the publisher's append-only log. */
export async function syncPublished(logPath: string, outPath: string): Promise<PublishedEntry[]> {
  const lines = (await readFile(logPath, 'utf8')).split('\n');
  const rows = lines.flatMap((line, i) => {
    if (line.trim() === '') return [];
    const parsed = PostRowSchema.safeParse(JSON.parse(line));
    if (!parsed.success)
      throw new Error(`${logPath} line ${i + 1} is invalid: ${parsed.error.message}`);
    return [parsed.data];
  });
  const record = buildPublishedRecord(rows);
  await writeJsonFile(outPath, record);
  return record;
}
