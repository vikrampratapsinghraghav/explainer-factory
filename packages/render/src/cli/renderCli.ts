import type { RenderEpisodeResult } from '../use-cases/renderEpisode';

export interface RenderCliDeps {
  render(episodeDir: string, force: boolean): Promise<RenderEpisodeResult>;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = 'usage: render episodes/<id> [--force]';

/** Parses `render <episodeDir> [--force]` and returns the process exit code. */
export async function runRenderCli(argv: string[], deps: RenderCliDeps): Promise<number> {
  const force = argv.includes('--force');
  const rest = argv.filter((a) => a !== '--force');
  const [episodeDir, ...extra] = rest;
  if (!episodeDir || extra.length > 0) {
    deps.err(USAGE);
    return 2;
  }
  try {
    const result = await deps.render(episodeDir, force);
    deps.out(
      result.skipped
        ? `up to date: ${result.outFile} (use --force to render again)`
        : `video ready: ${result.outFile}`,
    );
    return 0;
  } catch (error) {
    deps.err(`render failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}
