import type { RenderCoverResult } from '../use-cases/renderCover';

export interface CoverCliDeps {
  cover(episodeDir: string, force: boolean): Promise<RenderCoverResult>;
  grid(episodesDir: string): Promise<{ outFile: string; count: number }>;
  brand(brandDir: string, episodesDir: string): Promise<string[]>;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = [
  'usage: cover episodes/<id> [--force]',
  '       cover grid <episodesDir>',
  '       cover brand <brandDir> <episodesDir>',
].join('\n');

/** Parses the `cover` command line and returns the process exit code. */
export async function runCoverCli(argv: string[], deps: CoverCliDeps): Promise<number> {
  const force = argv.includes('--force');
  const [command, ...rest] = argv.filter((a) => a !== '--force');
  const job = pickJob(command, rest, force, deps);
  if (!job) {
    deps.err(USAGE);
    return 2;
  }
  try {
    await job();
    return 0;
  } catch (error) {
    deps.err(`cover failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

function pickJob(
  command: string | undefined,
  rest: string[],
  force: boolean,
  deps: CoverCliDeps,
): (() => Promise<void>) | undefined {
  const [a, b, ...extra] = rest;
  if (command === 'grid' && a && !b) {
    return async () => {
      const { outFile, count } = await deps.grid(a);
      deps.out(`grid ready: ${outFile} (${count} covers)`);
    };
  }
  if (command === 'brand' && a && b && extra.length === 0) {
    return async () => {
      for (const file of await deps.brand(a, b)) deps.out(`written: ${file}`);
    };
  }
  if (command && command !== 'grid' && command !== 'brand' && rest.length === 0) {
    return async () => {
      const result = await deps.cover(command, force);
      deps.out(
        result.skipped
          ? `up to date: ${result.outFile} (use --force to render again)`
          : `cover ready: ${result.outFile}`,
      );
    };
  }
  return undefined;
}
