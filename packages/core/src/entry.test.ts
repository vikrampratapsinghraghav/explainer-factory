import { describe, expect, it } from 'vitest';
import * as browserSafe from './index';
import * as nodeOnly from './node';

describe('package entries', () => {
  it('keeps file-system helpers out of the browser-safe entry (the studio bundles it)', () => {
    expect(Object.keys(browserSafe)).not.toContain('readJsonFile');
    expect(Object.keys(nodeOnly)).toEqual(
      expect.arrayContaining(['readJsonFile', 'writeJsonFile']),
    );
  });
});
