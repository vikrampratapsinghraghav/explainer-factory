import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SFX_NAMES, SOUND_KIT_FILES } from './sounds';
import { writeSoundKit } from './soundKitFile';
import { readWavFile } from './wavFile';

describe('writeSoundKit', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'ef-sounds-'));
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('writes every effect and the music bed as WAV files the renderer can load', async () => {
    await writeSoundKit(dir);
    for (const name of SFX_NAMES) {
      const clip = await readWavFile(join(dir, SOUND_KIT_FILES.sfx(name)));
      expect(clip.samples.length).toBeGreaterThan(0);
    }
    const music = await readWavFile(join(dir, SOUND_KIT_FILES.music));
    expect(music.samples.length / music.sampleRate).toBeCloseTo(16, 0);
    const music2 = await readWavFile(join(dir, SOUND_KIT_FILES.music2));
    expect(music2.samples.length / music2.sampleRate).toBeCloseTo(16, 0);
  });
});
