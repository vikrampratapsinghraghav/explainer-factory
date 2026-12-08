#!/bin/sh
# Runs `pnpm qa script` on every episode. Usage: scripts/qa-scripts.sh [<base-commit>]
# With a base commit, a failure blocks only scripts changed since it; older scripts (written
# before docs/ideas/script-formula.md) are reported as warnings. Without one, every failure blocks.
set -u
cd "$(dirname "$0")/.."
base="${1:-}"
if [ -n "$base" ] && ! git cat-file -e "$base^{commit}" 2>/dev/null; then base=""; fi
changed=""
if [ -n "$base" ]; then changed=$(git diff --name-only "$base" HEAD -- 'episodes/*/script.json'); fi

status=0
for script in episodes/*/script.json; do
  echo "=== $script"
  if pnpm -s qa script "$(dirname "$script")"; then continue; fi
  if [ -z "$base" ] || printf '%s\n' "$changed" | grep -qx "$script"; then
    echo "::error file=$script::script review failed"
    status=1
  else
    echo "::warning file=$script::script review failed (unchanged in this change)"
  fi
done
exit $status
