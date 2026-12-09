#!/bin/sh
# CI: commits published.json and pushes it to main, rebasing on concurrent pushes.
# Usage: scripts/ci/push-published.sh <episode-id>
set -eu
cd "$(dirname "$0")/../.."
git add published.json
git diff --cached --quiet && exit 0
git commit -q -m "publish: $1 on Instagram"
for attempt in 1 2 3 4 5; do
  git pull -q --rebase origin main && git push -q origin HEAD:main && exit 0
  sleep $((attempt * 10))
done
echo "::error::posted $1 but could not push published.json"
exit 1
