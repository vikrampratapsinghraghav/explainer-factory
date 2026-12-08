#!/bin/sh
# Runs `pnpm render` one at a time across parallel sessions: waits for a lock directory.
set -eu
LOCK="${TMPDIR:-/tmp}/explainer-factory-render.lock"
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done
trap 'rmdir "$LOCK"' EXIT INT TERM
pnpm render "$@"
