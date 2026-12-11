import { describe, expect, it, vi } from 'vitest';
import type { ScriptReview } from '../domain/scriptReview';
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
  compare: vi.fn(),
  script: vi.fn(),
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
      script: vi.fn(),
      compare: vi.fn(),
      sheet: vi.fn().mockResolvedValue('episodes/x/qa/sheet.png'),
      out: vi.fn(),
      err: vi.fn(),
    };
    expect(await runQaCli(['sheet', 'episodes/x'], d)).toBe(0);
    expect(d.sheet).toHaveBeenCalledWith('episodes/x');
    expect(d.out).toHaveBeenCalledWith('contact sheet: episodes/x/qa/sheet.png');
  });
});

describe('runQaCli script', () => {
  const review = (fail: boolean): ScriptReview => ({
    episodeId: 'x',
    pass: !fail,
    counts: { pass: 1, warn: 1, fail: fail ? 1 : 0, skip: 0 },
    checks: [
      { id: 'hook-length', status: 'pass', message: 'hook is 9 words (max 12)', details: [] },
      { id: 'total-words', status: 'warn', message: '98 spoken words', details: [] },
      ...(fail
        ? [
            {
              id: 'jargon',
              status: 'fail' as const,
              message: 'tech words',
              details: ['p2: "server"'],
            },
          ]
        : []),
    ],
  });
  const scriptDeps = (r: ScriptReview) => ({
    sync: vi.fn(),
    sheet: vi.fn(),
    compare: vi.fn(),
    script: vi.fn().mockResolvedValue(r),
    out: vi.fn(),
    err: vi.fn(),
  });

  it('prints one line per check and exits 0 when only warnings', async () => {
    const d = scriptDeps(review(false));
    expect(await runQaCli(['script', 'episodes/x'], d)).toBe(0);
    const printed = d.out.mock.calls.map((c) => c[0]).join('\n');
    expect(printed).toContain('PASS  hook-length');
    expect(printed).toContain('WARN  total-words');
    expect(printed).toContain('script review OK');
  });

  it('exits 1 and shows the offending phrases when a check fails', async () => {
    const d = scriptDeps(review(true));
    expect(await runQaCli(['script', 'episodes/x'], d)).toBe(1);
    const printed = d.out.mock.calls.map((c) => c[0]).join('\n');
    expect(printed).toContain('FAIL  jargon');
    expect(printed).toContain('p2: "server"');
    expect(d.err).toHaveBeenCalledWith(expect.stringContaining('script review FAILED'));
  });

  it('exits 1 with the error when the script cannot be read', async () => {
    const d = scriptDeps(review(false));
    d.script.mockRejectedValue(new Error('episodes/x/script.json is invalid'));
    expect(await runQaCli(['script', 'episodes/x'], d)).toBe(1);
    expect(d.err).toHaveBeenCalledWith(expect.stringContaining('script.json is invalid'));
  });
});

describe('runQaCli compare', () => {
  it('prints both output paths', async () => {
    const d = {
      sync: vi.fn(),
      sheet: vi.fn(),
      script: vi.fn(),
      compare: vi
        .fn()
        .mockResolvedValue({ video: 'x/qa/side-by-side.mp4', sheet: 'x/qa/side-by-side.png' }),
      out: vi.fn(),
      err: vi.fn(),
    };
    expect(await runQaCli(['compare', 'episodes/x'], d)).toBe(0);
    expect(d.compare).toHaveBeenCalledWith('episodes/x');
    expect(d.out).toHaveBeenCalledWith('sheet: x/qa/side-by-side.png');
  });

  it('fails with the reason', async () => {
    const d = {
      sync: vi.fn(),
      sheet: vi.fn(),
      script: vi.fn(),
      compare: vi.fn().mockRejectedValue(new Error('video.circuit2.mp4 not found')),
      out: vi.fn(),
      err: vi.fn(),
    };
    expect(await runQaCli(['compare', 'episodes/x'], d)).toBe(1);
    expect(d.err).toHaveBeenCalledWith('qa compare failed: video.circuit2.mp4 not found');
  });
});
