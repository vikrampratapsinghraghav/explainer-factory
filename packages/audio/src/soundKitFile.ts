import { join } from 'node:path';
import {
  SFX_NAMES,
  SOUND_KIT_FILES,
  synthesizeMusicBed,
  synthesizeMusicBed2,
  synthesizeSfx,
} from './sounds';
import { writeWavFile } from './wavFile';

const SAMPLE_RATE = 44100;

/** Writes all sound effects and both music beds into `dir` (a render's public folder). */
export async function writeSoundKit(dir: string): Promise<void> {
  await Promise.all([
    ...SFX_NAMES.map((name) =>
      writeWavFile(join(dir, SOUND_KIT_FILES.sfx(name)), synthesizeSfx(name, SAMPLE_RATE)),
    ),
    writeWavFile(join(dir, SOUND_KIT_FILES.music), synthesizeMusicBed(SAMPLE_RATE)),
    writeWavFile(join(dir, SOUND_KIT_FILES.music2), synthesizeMusicBed2(SAMPLE_RATE)),
  ]);
}
