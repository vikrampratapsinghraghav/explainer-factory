#!/bin/sh
# CI: posts the next ready episode to Instagram, plus YouTube and Facebook when their credentials
# are set, through the publisher repo checked out at ./publisher.
# Usage: scripts/ci/post-next.sh dry|live [--ignore-slot]
# Needs GH_TOKEN (releases), and for the publisher step IG_ACCESS_TOKEN + IG_USER_ID.
# Optional: YT_CREDENTIAL + YT_HANDLE (YouTube Shorts), FB_PAGE_TOKEN + FB_PAGE (Facebook Page Reels).
# Optional: MEDIA_REPO_TOKEN (contents write on the public media repo): Instagram then fetches the
# video and designed cover from a temporary public release there instead of a direct upload.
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
targets=techsimply
if [ -n "${YT_CREDENTIAL:-}" ] && [ -n "${YT_HANDLE:-}" ]; then
  publisher accounts add techsimply-yt --platform youtube --username "$YT_HANDLE" --privacy public --secret-env YT_CREDENTIAL
  targets="$targets,techsimply-yt"
fi
if [ -n "${FB_PAGE_TOKEN:-}" ] && [ -n "${FB_PAGE:-}" ]; then
  publisher accounts add techsimply-fb --platform facebook --username "$FB_PAGE" --token-env FB_PAGE_TOKEN
  targets="$targets,techsimply-fb"
fi
echo "Targets: $targets" >> "$summary"
set -- publish "$dir/video.mp4" --to "$targets" --caption-file "$dir/caption.md" --cover 0.5
media_repo=vikrampratapsinghraghav/techsimply-media
media() { GH_TOKEN="$MEDIA_REPO_TOKEN" gh "$@" -R "$media_repo"; }
if [ -n "${MEDIA_REPO_TOKEN:-}" ]; then
  links="https://github.com/$media_repo/releases/download/ep-$id"
  set -- "$@" --video-url "$links/video.mp4"
  [ -f "$gate/cover.png" ] && set -- "$@" --cover-url "$links/cover.png"
fi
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

if [ -n "${MEDIA_REPO_TOKEN:-}" ]; then
  # The public copy exists only from here until Instagram has it (kept on failure for the retry).
  media release view "ep-$id" >/dev/null 2>&1 ||
    media release create "ep-$id" --title "ep-$id" --notes "Temporary public copy for posting; deleted after the post."
  media release upload "ep-$id" "$dir/video.mp4" --clobber
  [ ! -f "$gate/cover.png" ] || media release upload "ep-$id" "$gate/cover.png" --clobber
fi

# Targets post one by one; record whatever went out even when another target failed, so the
# next slot never posts the same Reel twice.
status=0
publisher "$@" --yes --confirm "$code" || status=$?
log="$PUBLISHER_CONFIG_DIR/posts.jsonl"
# Instagram sometimes answers "ProcessingFailedError" and accepts the same file a minute later.
# Retry once, only when nothing went out, so no target can get the Reel twice.
if [ "$status" -ne 0 ] && ! grep -q '"status":"published"' "$log" 2>/dev/null; then
  echo "Nothing posted on the first try; retrying once in 60 s." >> "$summary"
  sleep 60
  status=0
  publisher "$@" --yes --confirm "$code" || status=$?
fi
if grep -q '"status":"published"' "$log" 2>/dev/null; then
  echo "posted=true" >> "$out"
  PUBLISHER_LOG="$log" pnpm -s published sync
fi
if [ -n "${MEDIA_REPO_TOKEN:-}" ] &&
  jq -se 'any(.[]; .account == "techsimply" and .status == "published")' "$log" >/dev/null 2>&1; then
  media release delete "ep-$id" --yes --cleanup-tag || echo "::warning::could not delete the public copy ep-$id"
fi
[ "$status" -eq 0 ] || { echo "::error::$id: at least one target failed (see the results above)"; exit 1; }
