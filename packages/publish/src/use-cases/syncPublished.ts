import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { readJsonFile, writeJsonFile } from '@ef/core/node';
import {
  buildPublishedRecord,
  mergePublished,
  PostRowSchema,
  PublishedEntrySchema,
  type PublishedEntry,
} from '../domain/publishedRecord';

const PublishedFileSchema = z.array(PublishedEntrySchema);

async function readLog(logPath: string) {
  const lines = (await readFile(logPath, 'utf8')).split('\n');
  return lines.flatMap((line, i) => {
    if (line.trim() === '') return [];
    const parsed = PostRowSchema.safeParse(JSON.parse(line));
    if (!parsed.success)
      throw new Error(`${logPath} line ${i + 1} is invalid: ${parsed.error.message}`);
    return [parsed.data];
  });
}

/**
 * Updates `published.json` from the publisher's append-only log. Posts already in the file stay,
 * so a fresh log (a CI run that posted once) never drops earlier posts.
 */
export async function syncPublished(logPath: string, outPath: string): Promise<PublishedEntry[]> {
  const existing = existsSync(outPath) ? await readJsonFile(outPath, PublishedFileSchema) : [];
  const record = mergePublished(existing, buildPublishedRecord(await readLog(logPath)));
  await writeJsonFile(outPath, record);
  return record;
}
