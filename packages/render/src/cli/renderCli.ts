import { RENDER_STYLES, type RenderStyle } from '../ports/renderer';
import type { RenderEpisodeResult } from '../use-cases/renderEpisode';

export interface RenderCliDeps {
  render(episodeDir: string, force: boolean, style: RenderStyle): Promise<RenderEpisodeResult>;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = `usage: render episodes/<id> [--force] [--style ${RENDER_STYLES.join('|')}]`;

const isStyle = (value: string | undefined): value is RenderStyle =>
  RENDER_STYLES.some((s) => s === value);

/** Parses `render <episodeDir> [--force] [--style circuit|circuit2]` and returns the process exit code. */
export async function runRenderCli(argv: string[], deps: RenderCliDeps): Promise<number> {
  const force = argv.includes('--force');
  const rest = argv.filter((a) => a !== '--force');
  const styleAt = rest.indexOf('--style');
  const styleValue = styleAt >= 0 ? rest[styleAt + 1] : 'circuit';
  if (styleAt >= 0) rest.splice(styleAt, 2);
  const [episodeDir, ...extra] = rest;
  if (!episodeDir || extra.length > 0 || !isStyle(styleValue)) {
    deps.err(USAGE);
    return 2;
  }
  try {
    const result = await deps.render(episodeDir, force, styleValue);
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
