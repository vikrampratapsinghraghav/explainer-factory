import type { MakeVoiceResult } from '../use-cases/makeVoice';

export interface VoiceCliDeps {
  make(scriptPath: string): Promise<MakeVoiceResult>;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = 'usage: voice make episodes/<id>/script.json';

/** Parses `voice <command> ...` and returns the process exit code. */
export async function runVoiceCli(argv: string[], deps: VoiceCliDeps): Promise<number> {
  const [command, scriptPath, ...rest] = argv;
  if (command !== 'make' || !scriptPath || rest.length > 0) {
    deps.err(USAGE);
    return 2;
  }
  try {
    const result = await deps.make(scriptPath);
    deps.out(
      `voice ready in ${result.episodeDir}: ${result.phrases} phrases ` +
        `(${result.synthesized} new, ${result.reused} reused), ${(result.durationMs / 1000).toFixed(1)} s`,
    );
    return 0;
  } catch (error) {
    deps.err(`voice make failed: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}
