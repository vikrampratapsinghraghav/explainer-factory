# explainer-factory

Automated pipeline for short animated Hindi / Hinglish explainer videos (9:16), published daily.

## Setup

```bash
pnpm install
cp .env.example .env
cd packages/voice/python && uv venv --python 3.13 .venv && uv pip install --python .venv/bin/python -e ".[piper,dev]" && cd -
mkdir -p models/piper && (cd models/piper && ../../packages/voice/python/.venv/bin/python -m piper.download_voices hi_IN-pratham-medium)
```

## Make a voice track

```bash
pnpm voice make episodes/2026-12-07-bijli-ka-meter/script.json
pnpm qa sync episodes/2026-12-07-bijli-ka-meter
```

Outputs in the episode folder: `voice.wav`, `timing.json` (captions), `mouth.json` (per-frame loudness), `qa/sync.json`.

## Fix a pronunciation

Add an entry to `packages/voice/dictionary/hi.json` with `"approved": false`, try spellings, listen, then set `"approved": true`. Only approved entries are used. Re-running `voice make` re-synthesizes only the changed phrases.

## Develop

```bash
pnpm verify
```

See `CLAUDE.md` for rules and `ARCHITECTURE.md` for the design.
