# 0001. Architecture and stack

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

We need a daily pipeline (topic → script → voice → scenes → video → review → publish) where every part can be experimented with and replaced on its own.

## Options considered

1. **One app with modules** — simple to start, but steps couple through in-memory objects and are hard to run alone.
2. **Monorepo of single-job packages talking through validated files** — each step runs alone from a CLI, resumes from what is on disk, and can be swapped.

## Decision

Option 2: pnpm workspace of TypeScript packages run from source with `tsx`; zod schemas in `@ef/core` for every file in `episodes/<id>/`; external engines behind ports with adapters; Python only for TTS engines via a small JSON-lines CLI.

Details:

- **Phrase-by-phrase synthesis**: each phrase is its own clip, trimmed and joined with fixed gaps, so caption timing comes from sample offsets, not from guessing.
- **Content-hash clip cache** makes `voice make` idempotent: unchanged phrases are never re-synthesized.
- **TypeScript 6.0** instead of 7.0: `typescript-eslint` 8.74 supports TypeScript < 6.1.
- **Sync QA** detects speech independently in `voice.wav` and compares it with `timing.json`, rather than trusting the writer.

## Consequences

- Easier: swapping a TTS engine, re-running one step, testing each step with fakes.
- Harder: steps must agree on file formats — schema changes in `@ef/core` need care.
- Watch: silence threshold (−40 dBFS) and gap (400 ms) were tuned on Piper `hi_IN-pratham-medium`; re-check with each new voice.
