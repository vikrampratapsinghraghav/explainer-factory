# Architecture — explainer-factory

## Overview

A chain of small, swappable steps. Each step reads files from `episodes/<id>/`, writes its own files there, and can run alone:

```
topic → script.json → voice (voice.wav, timing.json, mouth.json) → storyboard.json → video.mp4 → qa → review → publish
```

Built: `core`, `audio`, `voice`, `qa` (script review, sync check, contact sheet), `apps/studio` (Remotion, Circuit theme), `render`, `cover`. Later phases add `topics`, `script`, `storyboard` (automatic), `review`, `publish`, `analytics`, `pipelines/daily.ts`.

## Layers and dependency rule (inside each package)

```
cli        argument parsing, printed output, exit codes       → may import use-cases (types)
use-cases  one job end to end (e.g. makeVoice)                → may import domain, ports, @ef/*
domain     pure logic: timing, pronunciation, mouth, sync     → may import @ef/core, @ef/audio
ports      interfaces for external engines (TtsProvider)      → imports nothing
adapters   implementations of ports (piper via Python CLI)    → may import ports
main.ts    composition root: env + adapters + use-case + cli  → may import everything
```

Imports only go downward. Checked by `.forge/config.json` on every edit.

## Folder map

```
packages/core      zod schemas: Topic, Script, Phrase {caption, tts}, Scene, Timing, Mouth, Episode; EPISODE_FILES; JSON file IO
packages/audio     AudioClip, WAV codec, RMS windows, speech segments, trim, concat-with-gaps
packages/voice     makeVoice use-case, pronunciation dictionary, TtsProvider port, piper adapter
  python/tts_cli   batch TTS CLI (JSON lines on stdin → <key>.wav), engines/ (piper)
  dictionary/      hi.json — word → chosen spelling, applied only when approved by ear
packages/qa        script review (script.json vs docs/ideas/script-formula.md), sync check (caption vs detected speech, ≤ 50 ms), contact sheet (frame every 2 s)
packages/render    Renderer port + Remotion adapter; episode → video.mp4 (skips when unchanged)
packages/pipeline  `pnpm daily`: next episode to post, posting slot (5 per IST day, 90 min apart), QA gate, idea queue, minutes budget
packages/cover     StillRenderer port + Remotion still adapter; cover.json → cover.png, profile grid, Instagram brand kit
apps/studio        Remotion: theme/ (tokens, slots, motion), kit/ (element kit), screen/ (base screen),
                   scenes/ (hook, diagram, recap), logic/ (timeline, diagram state — pure, tested), Episode.tsx,
                   cover/ (Cover, CoverGrid, cover layout), brand/ (avatar, highlight covers, profile preview)
episodes/<id>/     script.json, storyboard.json, voice.wav, timing.json, mouth.json, video.mp4, render.json, qa/
models/            downloaded TTS voices (git-ignored)
```

## Data flow: `voice make`

1. Read and validate `script.json` (`ScriptSchema`).
2. For each phrase: apply approved dictionary spellings to `tts` → cache key = hash(provider, voice, text).
3. Send only uncached phrases to the provider in one batch; the Python CLI writes `voice/clips/<key>.wav` atomically.
4. Trim silence from each clip, join with fixed gaps (lead 150 ms, gap 400 ms, tail 400 ms).
5. Write `voice.wav`, `timing.json` (exact phrase start/end from sample offsets) and `mouth.json` (loudness per video frame).

## Data flow: `qa script`

Read `script.json` (+ `storyboard.json` if present), run pure checks from the script formula (lengths, section order, numbers vs sources, highlights, banned phrases, jargon, storyboard crowding), write `qa/script-review.json`, exit 1 on any fail. English word lists skip other languages. CI runs it on every episode via `scripts/qa-scripts.sh`; a failure blocks only scripts changed in that PR or push. Judgment checks (surprise, myth↔fact, claim strength) live in the `review-script` skill in `.claude/skills/`.

## Data flow: `qa sync`

Detect speech segments in `voice.wav`, assign each to the caption window that holds its midpoint, and fail any phrase whose detected start or end is more than 50 ms from `timing.json`.

## Data flow: `render`

1. Validate script, timing and storyboard (`validateStoryboard`: every phrase in exactly one scene, beats reference real nodes/links).
2. Hash inputs + studio source; skip if `render.json` matches and `video.mp4` exists.
3. Bundle `apps/studio` with the episode folder as public dir (so `voice.wav` is a static file), render `Episode` (H.264 + AAC) to a partial file, then rename.

## Data flow: `cover`

1. Validate `cover.json` (`CoverSchema`: 3–6 word title, highlight inside the title, 1–3 kit icons).
2. Hash `cover.json` + studio source; skip if `cover-render.json` matches and `cover.png` exists.
3. Bundle `apps/studio` once per run, render frame 0 of `Cover` to a partial PNG, then rename.
4. `cover grid` / `cover brand` read every `episodes/*/cover.json` (newest first) and render `CoverGrid` / `ProfilePreview`, `BrandAvatar`, `HighlightCover` the same way. Cover layout (title fit, crop-safe zones, icon scale) is pure and tested in `apps/studio/src/cover/coverLayout.ts`.

## Studio rules

- Colours, sizes, zones and the slot grid live only in `apps/studio/src/theme/` (lint fails on raw hex elsewhere).
- Storyboards name slots (`top`, `bottom-left`, …), never pixels.
- Beats fire at a fraction of a phrase's spoken time, so motion follows the voice.
- Diagram → diagram scenes cut (carried nodes keep their place and state); other scene changes use the slide.
- Icons are characters: faces follow the node's state (happy, excited, asleep, worried, proud), with idle life — a gentle bob (≤ 4 px), blinking, flashing lights — computed from the frame in `kit/life.ts` so renders stay deterministic.

## Data flow: cloud daily pipeline

Design: `docs/superpowers/specs/2026-12-09-cloud-daily-pipeline-design.md`; owner setup: `docs/automation/setup.md`.

1. A Claude routine (`docs/automation/daily-writer.md`) takes 5 ideas from `docs/ideas/queue.md`, writes the episode JSON + caption files, passes `qa script`, and merges to `main`.
2. `make.yml` (push of `episodes/*/script.json`): qa script → voice → qa sync → render → cover, then a draft release `ep-<id>` with `video.mp4`, `cover.png`, `sync.json`, `script-review.json`, published only when all are uploaded.
3. `post.yml` (5 crons): `daily next` picks the oldest non-draft release not in `published.json`, `daily gate` re-checks its QA JSON, the private `publisher` repo posts it (file secret store, token from secrets), `published sync` merges the new post into `published.json`, which is committed. Scheduled runs are dry runs until the repo variable `POSTING_ENABLED` is `true`.

## Cross-cutting

- **Config/env:** `packages/voice/src/config/env.ts` — validated with zod, defaults for local use.
- **Errors:** thrown with context (file, phrase id); CLIs print one line and return exit code 1 (failure) or 2 (usage).
- **Logging:** stdout summary per command; no secrets.
- **Validation:** every JSON file read through `readJsonFile(path, schema)`.

## Testing strategy

- Unit: domain functions (pure) with synthetic tone clips (`@ef/audio/testing`).
- Integration: use-cases on a temp episode folder with a fake TTS provider; Python CLI with a fake engine.
- Real engine: `pnpm voice make` + `pnpm qa sync` on `episodes/2026-12-07-bijli-ka-meter`.

## Decisions

See `docs/adr/`. Latest: [0001 — Architecture and stack](docs/adr/0001-architecture-and-stack.md).

## Target state / known gaps

- Other TTS adapters (kokoro, sarvam bulbul:v3, elevenlabs) plug in behind `TtsProvider` + a new `tts_cli` engine.
- Rendering from inside `~/Documents` in a sandboxed shell needs `REMOTION_BROWSER_EXECUTABLE` pointing at a Chrome outside it.
- Silence detection uses a fixed −40 dBFS threshold; revisit if a voice has a noisy floor.
