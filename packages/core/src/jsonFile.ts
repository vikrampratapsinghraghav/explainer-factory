import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { z } from 'zod';

/** Reads a JSON file and validates it; the error names the file and the failing fields. */
export async function readJsonFile<T extends z.ZodType>(
  path: string,
  schema: T,
): Promise<z.infer<T>> {
  const raw: unknown = JSON.parse(await readFile(path, 'utf8'));
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new Error(`${path} is invalid:\n${result.error.message}`);
  }
  return result.data;
}

export async function writeJsonFile(path: string, data: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
}
