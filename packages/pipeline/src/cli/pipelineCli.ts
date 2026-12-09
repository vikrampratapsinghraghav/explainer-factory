import { parseArgs } from 'node:util';
import { pickIdeas } from '../domain/ideaQueue';
import { projectMonth } from '../domain/minutesBudget';
import type { NextPost, NextPostInput } from '../use-cases/pipelineSteps';

export interface PipelineCliDeps {
  next(input: NextPostInput): Promise<NextPost>;
  gate(episodeDir: string): Promise<string[]>;
  queue(path: string): Promise<string>;
  now(): Date;
  out(line: string): void;
  err(line: string): void;
}

const USAGE = [
  'usage: pipeline next --releases <json> --published <json> [--ignore-slot]',
  '       pipeline gate episodes/<id>',
  '       pipeline ideas docs/ideas/queue.md [--count 5]',
  '       pipeline budget <render minutes per episode>',
].join('\n');

class UsageError extends Error {}

function parse(argv: string[]) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      releases: { type: 'string' },
      published: { type: 'string' },
      'ignore-slot': { type: 'boolean', default: false },
      count: { type: 'string', default: '5' },
    },
  });
  return { values, command: positionals[0], args: positionals.slice(1) };
}

async function dispatch(argv: string[], deps: PipelineCliDeps): Promise<number> {
  const { values, command, args } = parse(argv);
  const [arg, ...extra] = args;
  if (extra.length > 0) throw new UsageError();
  switch (command) {
    case 'next': {
      if (!values.releases || !values.published || arg) throw new UsageError();
      const decision = await deps.next({
        releasesPath: values.releases,
        publishedPath: values.published,
        now: deps.now(),
        ignoreSlot: values['ignore-slot'],
      });
      deps.out(JSON.stringify(decision));
      return 0;
    }
    case 'gate': {
      if (!arg) throw new UsageError();
      const problems = await deps.gate(arg);
      if (problems.length === 0) {
        deps.out(`gate OK: ${arg} passed sync and script review`);
        return 0;
      }
      deps.err(`gate FAILED for ${arg}:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
      return 1;
    }
    case 'ideas': {
      const count = Number(values.count);
      if (!arg || !Number.isInteger(count) || count < 1) throw new UsageError();
      deps.out(JSON.stringify(pickIdeas(await deps.queue(arg), count)));
      return 0;
    }
    case 'budget': {
      const minutes = Number(arg);
      if (!arg || !Number.isFinite(minutes) || minutes <= 0) throw new UsageError();
      deps.out(JSON.stringify(projectMonth(minutes)));
      return 0;
    }
    default:
      throw new UsageError();
  }
}

/** Runs one `pipeline` command and returns the exit code (1 = failed, 2 = bad usage). */
export async function runPipelineCli(argv: string[], deps: PipelineCliDeps): Promise<number> {
  try {
    return await dispatch(argv, deps);
  } catch (error) {
    if (
      error instanceof UsageError ||
      (error as { code?: string }).code?.startsWith('ERR_PARSE_ARGS')
    ) {
      deps.err(USAGE);
      return 2;
    }
    deps.err(
      `pipeline ${argv[0]} failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    return 1;
  }
}
