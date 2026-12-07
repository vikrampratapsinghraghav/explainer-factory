import { describe, expect, it, vi } from 'vitest';
import type { SyncReport } from '../domain/syncCheck';
import { runQaCli } from './qaCli';

const report = (pass: boolean): SyncReport => ({
  pass,
  toleranceMs: 50,
  maxDriftMs: pass ? 12 : 80,
  phrases: [],
  errors: pass ? [] : ['phrase "b" drifts 80 ms (limit 50 ms)'],
});

const deps = (result: SyncReport) => ({
  sync: vi.fn().mockResolvedValue(result),
  sheet: vi.fn(),
  out: vi.fn(),
  err: vi.fn(),
});

describe('runQaCli', () => {
  it('exits 0 and prints a summary when sync passes', async () => {
    const d = deps(report(true));
    expect(await runQaCli(['sync', 'episodes/x'], d)).toBe(0);
    expect(d.out).toHaveBeenCalledWith(expect.stringContaining('max drift 12 ms'));
  });

  it('exits 1 and lists errors when sync fails', async () => {
    const d = deps(report(false));
    expect(await runQaCli(['sync', 'episodes/x'], d)).toBe(1);
    expect(d.err).toHaveBeenCalledWith(expect.stringContaining('phrase "b" drifts 80 ms'));
  });

  it('prints usage for wrong arguments', async () => {
    const d = deps(report(true));
    expect(await runQaCli(['loudness', 'x'], d)).toBe(2);
    expect(d.sync).not.toHaveBeenCalled();
  });
});

describe('runQaCli sheet', () => {
  it('makes a contact sheet and prints its path', async () => {
    const d = {
      sync: vi.fn(),
      sheet: vi.fn().mockResolvedValue('episodes/x/qa/sheet.png'),
      out: vi.fn(),
      err: vi.fn(),
    };
    expect(await runQaCli(['sheet', 'episodes/x'], d)).toBe(0);
    expect(d.sheet).toHaveBeenCalledWith('episodes/x');
    expect(d.out).toHaveBeenCalledWith('contact sheet: episodes/x/qa/sheet.png');
  });
});
