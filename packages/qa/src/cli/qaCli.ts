import type { ScriptReview } from '../domain/scriptReview';
import type { SyncReport } from '../domain/syncCheck';

export interface QaCliDeps {
  sync(episodeDir: string): Promise<SyncReport>;
  sheet(episodeDir: string): Promise<string>;
  script(episodeDir: string): Promise<ScriptReview>;
  compare(episodeDir: string): Promise<{ video: string; sheet: string }>;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = 'usage: qa sync|sheet|script|compare episodes/<id>';
const COMMANDS = ['sync', 'sheet', 'script', 'compare'];

/** Parses `qa <check> <episodeDir>` and returns the process exit code (1 = check failed). */
export async function runQaCli(argv: string[], deps: QaCliDeps): Promise<number> {
  const [command, episodeDir, ...rest] = argv;
  if (!command || !COMMANDS.includes(command) || !episodeDir || rest.length > 0) {
    deps.err(USAGE);
    return 2;
  }
  if (command === 'sheet') return runSheet(episodeDir, deps);
  if (command === 'script') return runScript(episodeDir, deps);
  if (command === 'compare') return runCompare(episodeDir, deps);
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

async function runScript(episodeDir: string, deps: QaCliDeps): Promise<number> {
  try {
    const review = await deps.script(episodeDir);
    for (const check of review.checks) {
      deps.out(`${check.status.toUpperCase().padEnd(4)}  ${check.id.padEnd(18)} ${check.message}`);
      for (const detail of check.details) deps.out(`        - ${detail}`);
    }
    const { pass, warn, fail } = review.counts;
    const reportPath = `${episodeDir.replace(/\/+$/, '')}/qa/script-review.json`;
    const summary = `${pass} pass, ${warn} warn, ${fail} fail → ${reportPath}`;
    if (review.pass) {
      deps.out(`script review OK: ${summary}`);
      return 0;
    }
    deps.err(`script review FAILED: ${summary}`);
    return 1;
  } catch (error) {
    deps.err(`qa script failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

async function runCompare(episodeDir: string, deps: QaCliDeps): Promise<number> {
  try {
    const { video, sheet } = await deps.compare(episodeDir);
    deps.out(`side by side (left: circuit, right: circuit2): ${video}`);
    deps.out(`sheet: ${sheet}`);
    return 0;
  } catch (error) {
    deps.err(`qa compare failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}
