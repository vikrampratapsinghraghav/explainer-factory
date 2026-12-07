import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { AudioClip } from './clip';
import { decodeWav, encodeWav } from './wav';

export async function readWavFile(path: string): Promise<AudioClip> {
  return decodeWav(await readFile(path));
}

export async function writeWavFile(path: string, clip: AudioClip): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, encodeWav(clip));
}
