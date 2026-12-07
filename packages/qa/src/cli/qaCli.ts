import type { SyncReport } from '../domain/syncCheck';

export interface QaCliDeps {
  sync(episodeDir: string): Promise<SyncReport>;
  sheet(episodeDir: string): Promise<string>;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = 'usage: qa sync|sheet episodes/<id>';

/** Parses `qa <check> <episodeDir>` and returns the process exit code (1 = check failed). */
export async function runQaCli(argv: string[], deps: QaCliDeps): Promise<number> {
  const [command, episodeDir, ...rest] = argv;
  if ((command !== 'sync' && command !== 'sheet') || !episodeDir || rest.length > 0) {
    deps.err(USAGE);
    return 2;
  }
  if (command === 'sheet') return runSheet(episodeDir, deps);
  try {
    const report = await deps.sync(episodeDir);
    if (report.pass) {
      deps.out(
        `sync OK: ${report.phrases.length} phrases, max drift ${report.maxDriftMs} ms (limit ${report.toleranceMs} ms)`,
      );
      return 0;
    }
    deps.err(`sync FAILED:\n${report.errors.map((e) => `  - ${e}`).join('\n')}`);
    return 1;
  } catch (error) {
    deps.err(`qa sync failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

async function runSheet(episodeDir: string, deps: QaCliDeps): Promise<number> {
  try {
    deps.out(`contact sheet: ${await deps.sheet(episodeDir)}`);
    return 0;
  } catch (error) {
    deps.err(`qa sheet failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}
