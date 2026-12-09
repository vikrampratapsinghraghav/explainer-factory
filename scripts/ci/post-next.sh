#!/bin/sh
# CI: posts the next ready episode to Instagram through the publisher repo checked out at ./publisher.
# Usage: scripts/ci/post-next.sh dry|live [--ignore-slot]
# Needs GH_TOKEN (releases), and for the publisher step IG_ACCESS_TOKEN + IG_USER_ID.
# Writes episode_id and posted=true|false to $GITHUB_OUTPUT.
set -eu
cd "$(dirname "$0")/../.."
mode="$1"
shift
out="${GITHUB_OUTPUT:-/dev/null}"
summary="${GITHUB_STEP_SUMMARY:-/dev/stdout}"
tmp="${RUNNER_TEMP:-/tmp}"
echo "posted=false" >> "$out"

gh release list --limit 300 --json tagName,isDraft > "$tmp/releases.json"
decision=$(pnpm -s daily next --releases "$tmp/releases.json" --published published.json "$@")
if [ "$(echo "$decision" | jq -r .post)" != true ]; then
  echo "Nothing posted: $(echo "$decision" | jq -r .reason)" >> "$summary"
  exit 0
fi
id=$(echo "$decision" | jq -r .episodeId)
dir="episodes/$id"
echo "episode_id=$id" >> "$out"
echo "Next episode: **$id**" >> "$summary"

[ -f "$dir/caption.md" ] || { echo "::error::$dir/caption.md is missing"; exit 1; }
gate="$tmp/gate/$id"
mkdir -p "$gate/qa"
gh release download "ep-$id" --dir "$gate" --clobber
mv "$gate/sync.json" "$gate/script-review.json" "$gate/qa/"
pnpm -s daily gate "$gate"
mv "$gate/video.mp4" "$dir/video.mp4"

if [ -z "${IG_ACCESS_TOKEN:-}" ] || [ -z "${IG_USER_ID:-}" ]; then
  echo "IG_ACCESS_TOKEN / IG_USER_ID not set: stopped after the QA gate (nothing posted)." >> "$summary"
  exit 0
fi

export PUBLISHER_CONFIG_DIR="$tmp/publisher-config" PUBLISHER_KEYCHAIN=file
publisher() { node publisher/src/cli/main.ts "$@"; }
publisher accounts add techsimply --username techsimply.explained --ig-user-id "$IG_USER_ID" --token-env IG_ACCESS_TOKEN
set -- publish "$dir/video.mp4" --to techsimply --caption-file "$dir/caption.md" --cover 0.5
status=0
plan=$(publisher "$@" 2>&1) || status=$?
echo "$plan"
printf '```\n%s\n```\n' "$plan" >> "$summary"
if [ "$status" -ne 0 ]; then
  reasons=$(echo "$plan" | sed -n '/Errors:/,/^$/p' | sed -n 's/^ *- //p' | tr '\n' ' ')
  echo "::error::publisher dry run refused $id: ${reasons:-see the plan above}"
  exit 1
fi
code=$(echo "$plan" | sed -n 's/.*--yes --confirm \([0-9a-f]*\).*/\1/p' | tail -1)
[ -n "$code" ] || { echo "::error::publisher dry run did not approve $id"; exit 1; }
if [ "$mode" != live ]; then
  echo "Dry run: would post $id (approval code $code)." >> "$summary"
  exit 0
fi

publisher "$@" --yes --confirm "$code"
echo "posted=true" >> "$out"
PUBLISHER_LOG="$PUBLISHER_CONFIG_DIR/posts.jsonl" pnpm -s published sync
