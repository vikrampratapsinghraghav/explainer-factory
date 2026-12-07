# Architecture — explainer-factory

## Overview

A chain of small, swappable steps. Each step reads files from `episodes/<id>/`, writes its own files there, and can run alone:

```
topic → script.json → voice (voice.wav, timing.json, mouth.json) → storyboard.json → video.mp4 → qa → review → publish
```

Phase 1 (built): `core`, `audio`, `voice`, `qa` (sync check). Later phases add `topics`, `script`, `storyboard`, `apps/studio` (Remotion), `render`, `review`, `publish`, `analytics`, `pipelines/daily.ts`.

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
packages/qa        sync check (caption vs detected speech, ≤ 50 ms)
episodes/<id>/     script.json, voice.wav, timing.json, mouth.json, voice/clips/, qa/sync.json
models/            downloaded TTS voices (git-ignored)
```

## Data flow: `voice make`

1. Read and validate `script.json` (`ScriptSchema`).
2. For each phrase: apply approved dictionary spellings to `tts` → cache key = hash(provider, voice, text).
3. Send only uncached phrases to the provider in one batch; the Python CLI writes `voice/clips/<key>.wav` atomically.
4. Trim silence from each clip, join with fixed gaps (lead 150 ms, gap 400 ms, tail 400 ms).
5. Write `voice.wav`, `timing.json` (exact phrase start/end from sample offsets) and `mouth.json` (loudness per video frame).

## Data flow: `qa sync`

Detect speech segments in `voice.wav`, assign each to the caption window that holds its midpoint, and fail any phrase whose detected start or end is more than 50 ms from `timing.json`.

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
- Silence detection uses a fixed −40 dBFS threshold; revisit if a voice has a noisy floor.
