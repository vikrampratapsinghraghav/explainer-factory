import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';

const IGNORED = /(^\.|\.test\.tsx?$)/;

/**
 * Hash of every file (or every file under every folder) that shapes the video, so changing the
 * studio, its config, the render options or a pinned Remotion version triggers a re-render.
 * Tests and dot-files are skipped: they never change the output.
 */
export async function hashSources(paths: string[]): Promise<string> {
  const hash = createHash('sha256');
  for (const path of paths) {
    for (const file of await filesUnder(path)) {
      const content = await readFile(file);
      hash.update(`${file.slice(path.length)}\0${content.length}\0`).update(content);
    }
  }
  return hash.digest('hex');
}

async function filesUnder(path: string): Promise<string[]> {
  if (!(await stat(path)).isDirectory()) return [path];
  const entries = await readdir(path, { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && !IGNORED.test(basename(e.name)))
    .map((e) => join(e.parentPath, e.name))
    .sort();
}
