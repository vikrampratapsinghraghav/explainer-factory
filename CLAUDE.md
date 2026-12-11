# explainer-factory

Automated pipeline that makes short animated Hindi / Hinglish explainer videos (9:16) and publishes them daily.

> Keep this file under ~150 lines. Details live in ARCHITECTURE.md and docs/adr/. Update it with `/update-rules`.

## Stack

- TypeScript (Node 22+), pnpm workspaces; packages run from source with `tsx` (no build step)
- zod schemas for every file passed between steps (`packages/core`)
- Python 3.11+ only for TTS engines, called through `packages/voice/python/tts_cli`
- Remotion for video (`apps/studio`); official Remotion agent skills in `apps/studio/.agents/skills`
- Tests: vitest (TS), pytest (Python)

## Commands

- `pnpm voice make episodes/<id>/script.json` — voice.wav + timing.json + mouth.json
- `pnpm qa script episodes/<id>` — script vs `docs/ideas/script-formula.md` (pass/warn/fail), writes `qa/script-review.json`; exit 1 on fail. Then the `review-script` skill for judgment checks
- `pnpm qa sync episodes/<id>` — caption-vs-voice sync check (≤ 50 ms), writes `qa/sync.json`
- `pnpm render episodes/<id> [--force] [--style circuit2]` — `video.mp4` from script + storyboard + voice (skips if unchanged); `--style circuit2` writes `video.circuit2.mp4` in the Circuit 2.0 trial style (not the default)
- `pnpm render:queued episodes/<id>` — same, but waits its turn when several sessions render at once
- `pnpm qa compare episodes/<id>` — `qa/side-by-side.mp4` + `.png`: circuit (left) vs circuit2 (right), for review
- `pnpm qa sheet episodes/<id>` — `qa/sheet.png`, a frame every 2 s: look at it before calling a video done (the `review-video` skill runs sync + sheet + the clarity checklist)
- `pnpm cover episodes/<id> [--force]` — `cover.png` (1080×1920 Reel cover) from `cover.json` (3–6 word `title`, `highlight`, `tag`, 1–3 kit `nodes`); skips if unchanged. Title and icons stay inside the 4:5 grid and 1:1 crops
- `pnpm cover grid episodes` — `episodes/covers-grid.png`, every cover as the profile grid shows it (3 across, 4:5)
- `pnpm cover brand brand/instagram episodes` — profile picture, highlight covers and `preview.png` (whole profile)
- `pnpm published sync` — rebuild `published.json` (every post: episode, platform, link, date) from the publisher log; run after posting
- `pnpm daily next|gate|ideas|budget` — decisions for the cloud pipeline (`.github/workflows/make.yml`, `post.yml`; setup: `docs/automation/setup.md`). Media lives in releases `ep-<id>`, never git
- `pnpm backup` — mirror `episodes/`, `brand/`, `docs/` to Google Drive (`BACKUP_DIR` in `.env`); run after every new or re-rendered video
- `pnpm --filter @ef/studio studio` — Remotion Studio preview (sample episode)
- `pnpm verify` — lint + typecheck + vitest + pytest + knip (must pass before every commit; enforced by hook)
- `pnpm test` / `pnpm test:py` — tests only

## Architecture (see ARCHITECTURE.md)

- One package = one job, runnable alone from its CLI. Packages talk only through files in `episodes/<id>/` validated by `@ef/core` schemas.
- Inside a package: `cli` (args, output) → `use-cases` → `domain` (pure logic) ; `adapters` implement `ports` (interfaces) for external engines/services.
- `src/main.ts` is the composition root: the only place that reads env and wires adapters into use-cases.
- New engine or service = new adapter behind the existing port. Never call an engine from a use-case directly.
- Every step is idempotent and resumable: cache expensive work by content hash; write outputs atomically.
- Env vars are read only through each package's typed env module (`src/config/env.ts`).

## Video rules

- One fixed theme (Circuit, ADR 0003). Colours, sizes, zones: `apps/studio/src/theme/` only.
- New episode = `script.json` + `storyboard.json` only. A new visual idea = a new kit element or scene type, added on purpose and reused.
- Every fact in a script has a source link; research goes in `docs/research/<topic>.md`.

## Skills (`.claude/skills/`, vendored ones pinned in their `SOURCE.md`)

- `viral-hooks` — 3 hook variants from 100 formulas; the daily writer runs it before each script.
- `instagram-viral-reels-research` — turns owner-supplied viral reels into hook/script cards in `docs/research/viral-outliers/`; never logs into Instagram.
- `instagram-growth` — diagnoses the stuck stage of growth (reach, follows, sends, retention); used in the weekly report.
- `ig-reply` — drafts replies to our comments, sorted by value; drafts only, the owner posts them.

## Code rules

- TypeScript strict. No `any`; no non-null `!` outside tests.
- Search before you create: reuse `@ef/core` and `@ef/audio` helpers.
- Small, single-purpose functions and files. Clear names over comments.
- Handle errors explicitly; error messages name the file/phrase that failed.
- No dead code, no commented-out code, no TODO without an issue link.

## Testing rules

- Every package change comes with tests. Bug fix = failing test first.
- Never delete, skip or weaken a test to make it pass.
- Tests live next to the code: `name.test.ts`; Python tests in `packages/*/python/tests`.
- Use fakes for engines (see `FakeProvider` in makeVoice.test.ts); real engines are exercised by running the CLI.

## Security rules (see SECURITY.md)

- No secrets in code or commits. `.env*` is git-ignored; document vars in `.env.example`.
- Validate every file and env value with zod at the boundary.
- External processes: `spawn` with an argument list, never a shell; always a timeout.
- Keys that become file names are hex-only (no path traversal).

## Performance rules

- No client bundle; budgets are pipeline time: re-running `voice make` on an unchanged script must synthesize 0 phrases.
- Batch engine calls (load a model once per run, not per phrase).
- Episode media (`*.wav`, `*.mp4`, clip caches) is git-ignored and regenerable.

## Reliability rules

- Every external call has a timeout and a clear failure message (exit codes: 0 ok, 1 failed, 2 bad usage).
- Retries only for idempotent operations, with backoff.
- Never log secrets.

## Working style

- Replies: the point first in one line, then at most 5 short bullets. Numbered steps for actions. Commands in copy-paste blocks.
- One question at a time. Skip background unless asked "why".
- Work in small phases; after each phase stop and show what changed.
- Commits, PRs and anything public: the owner is the sole author. No AI co-author lines, no session links.
- New feature: brainstorm → written plan → TDD. Bug: find the root cause before changing code.
- Before "done": `pnpm verify` passes and the diff is reviewed.

## Workflow

1. Non-trivial change → short plan first, then implement in small steps.
2. Keep changes focused; one concern per commit.
3. Before committing: `pnpm verify` (hook enforces) and, for bigger changes, `/forge-review`. Before a release: `/security-audit`.
4. Structure or decision changed → update ARCHITECTURE.md or add an ADR in the same change.
5. New convention or a mistake that must not repeat → `/update-rules`.
