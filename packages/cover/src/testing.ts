import { writeFile } from 'node:fs/promises';
import type { StillRenderer } from './ports/stillRenderer';

type StillInput = Parameters<StillRenderer['render']>[0];

/** Records each still it is asked for and writes a placeholder file. */
export class FakeStillRenderer implements StillRenderer {
  calls: StillInput[] = [];
  async render(input: StillInput) {
    this.calls.push(input);
    await writeFile(input.outFile, 'png');
  }
}
