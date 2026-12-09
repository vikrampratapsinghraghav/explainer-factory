# Cloud daily pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 5 Reels a day written by a Claude routine, rendered and posted by GitHub Actions, laptop off, $0 extra.

**Architecture:** A new `@ef/pipeline` package holds the pure decisions (next episode to post, posting slot, QA gate, idea queue, minutes budget) behind a small CLI that the workflows call. `make.yml` turns new `script.json` files into release `ep-<id>` (video, cover, QA JSON). `post.yml` picks the oldest ready episode, re-checks QA from the release, and posts through the private `publisher` repo with a file-backed credential store fed from secrets.

**Tech Stack:** TypeScript/vitest (pnpm workspace), GitHub Actions, `gh` CLI, Kokoro (kokoro-onnx 0.6.1), Remotion, publisher (Node 24).

**Spec:** `docs/superpowers/specs/2026-12-09-cloud-daily-pipeline-design.md`

## Global Constraints

- Crons: 03:30, 06:30, 09:30, 12:30, 15:30 UTC. Max 5 posts per IST day.
- Media never in git: video/cover live in releases `ep-<id>`.
- Never post without `qa/sync.json` `pass: true` and `qa/script-review.json` `pass: true` from the same release.
- Instagram refresh when within 10 days of expiry. Month projection > 1,800 minutes → issue.
- Secrets: `IG_ACCESS_TOKEN`, `IG_USER_ID`, `PUBLISHER_REPO_TOKEN`; never read, printed or set by Claude.
- Exit codes 0 ok, 1 failed, 2 bad usage. `pnpm verify` before every commit. Owner is sole author.

## Review Focus

- Two post runs overlap (cron delay + manual dispatch) → `concurrency: post` group; slot gate refuses a post < 90 min after the last one.
- `published.json` rebuilt in CI from a one-row log must keep every earlier post → sync merges with the existing file (test in Task 2).
- An episode whose release is missing QA JSON or has `pass:false` → gate fails, nothing posted (Task 1 tests).
- Release half-uploaded → created as draft, published only after all assets; drafts are not "ready" (Task 1 `readyIds` ignores drafts).
- Episode ids from release tags with odd names (`ep-../x`) → only `^ep-\d{4}-\d{2}-\d{2}-[a-z0-9-]+$` accepted (Task 1).

---

### Task 1: `@ef/pipeline` domain + CLI

**Files:**
- Create: `packages/pipeline/{package.json,src/main.ts,src/cli/pipelineCli.ts}`
- Create: `packages/pipeline/src/domain/{nextEpisode,postingSlot,qaGate,ideaQueue,minutesBudget}.ts` + `.test.ts` each
- Modify: `package.json` (script `"pipeline": "tsx packages/pipeline/src/main.ts"`)

**Interfaces (produces):**
- `readyIds(releases: {tagName: string; isDraft: boolean}[]): string[]`
- `pickNextEpisode(ready: string[], published: {episodeId: string; platform: string}[], platform = 'instagram'): string | null` — oldest id (lexical = date order) not yet published on that platform.
- `slotDecision(published: {platform; publishedAt}[], now: Date, opts = {maxPerDay: 5, minGapMinutes: 90, utcOffsetMinutes: 330}): {ok: true} | {ok: false; reason: string}`
- `gateEpisode(sync: unknown, review: unknown): string[]` — list of problems, empty = pass.
- `parseQueue(md: string): {number: string; title: string; done: boolean}[]`, `pickIdeas(md, count): {picked; remaining}` (queue lines `- [ ] 11 · Title — hook`).
- `projectMonth(minutesPerEpisode: number, perDay = 5, days = 31, limit = 1800): {projected: number; over: boolean}`
- CLI: `pipeline next --releases <json> --published <json> [--now ISO] [--ignore-slot]` → JSON `{post, episodeId?, reason?}`; `pipeline gate <dir>` (exit 1 on problems); `pipeline ideas [--count 5]`; `pipeline budget <minutesPerEpisode>`.

- [ ] Tests: published id skipped; oldest picked; other-platform post doesn't count; no ready → null; 5 posts this IST day → refused; post 30 min ago → refused; IST day boundary (18:29 UTC vs 18:31 UTC); gate missing file / pass:false / both pass; queue done items skipped and remaining counted; budget 12 min/ep → over.
- [ ] Run failing, implement, run passing, commit.

### Task 2: `published sync` keeps earlier posts

**Files:** Modify `packages/publish/src/use-cases/syncPublished.ts`, test `syncPublished.test.ts`.

- [ ] Failing test: existing `published.json` with 2 entries + log with 1 new row → 3 entries, sorted, de-duplicated by mediaId.
- [ ] Implement: read existing file if present (validated), merge by mediaId (log row wins), write. Commit.

### Task 3: publisher non-interactive credentials (publisher repo)

**Files:** `src/data/file-keychain.ts` (+test), `src/core/deps.ts`, `src/cli/args.ts`/`run.ts` (`--token-env <VAR>`), README.

- [ ] `createFileKeychain(dir)`: `secrets.json` (0600) map account → secret; chosen when `PUBLISHER_KEYCHAIN=file`.
- [ ] `accounts add … --token-env IG_ACCESS_TOKEN` reads the token from that env var (empty → error, nothing stored).
- [ ] Tests, `pnpm verify`, commit, push.

### Task 4: `make.yml`

- [ ] Triggers: push to main on `episodes/*/script.json`; `workflow_dispatch` input `episodes` (space-separated ids).
- [ ] Setup Node 22 + pnpm, Python 3.13 + `kokoro-onnx==0.6.1 numpy`, ffmpeg; cache `models/kokoro` keyed `kokoro-v1.0`, else download from `thewh1teagle/kokoro-onnx` release `model-files-v1.0`.
- [ ] Per episode: `qa script` → `voice make` → `render --force` → `qa sync` → `cover`; time it; on success draft release `ep-<id>` with `video.mp4 cover.png sync.json script-review.json`, then publish. Summary table of minutes; `pipeline budget` → issue if over; any failure → issue.

### Task 5: `post.yml`

- [ ] 5 crons + `workflow_dispatch` (`dry_run` default true for dispatch, `ignore_slot`). Scheduled runs post for real only when repo variable `POSTING_ENABLED == 'true'`.
- [ ] `pipeline next` → download assets → `pipeline gate` → checkout publisher with `PUBLISHER_REPO_TOKEN` → file keychain account from secrets → dry run → `--yes --confirm <code>` → copy posts.jsonl → `published sync` → commit/push with rebase retry. Refresh step when `vars.IG_TOKEN_EXPIRES_AT` is within 10 days. Failure → issue.

### Task 6: docs + routines

- [ ] `docs/ideas/queue.md`, `docs/automation/{daily-writer,weekly-report,setup}.md`; ARCHITECTURE/CLAUDE commands updated.
- [ ] Create routines with `schedule` skill if available, else document.

### Task 7: run it

- [ ] Merge `feat/brand-kit` → main (no squash), push. Dispatch `make` for `2026-12-08-whatsapp-cant-read`; record minutes. Dispatch `post` with `dry_run=true`.
