#!/bin/sh
# CI: prints the ids of episodes whose script.json was added or changed between two commits.
# Usage: scripts/ci/new-episodes.sh <before> <after>
set -eu
cd "$(dirname "$0")/../.."
before="$1"
after="$2"
if ! git cat-file -e "$before^{commit}" 2>/dev/null; then before="$after^"; fi
git diff --name-only --diff-filter=AM "$before" "$after" -- 'episodes/*/script.json' |
  sed -n 's#^episodes/\([a-z0-9-]*\)/script.json$#\1#p'
