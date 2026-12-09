#!/bin/sh
# CI: makes each episode (script review → voice → sync → render → cover) and publishes its media as
# the GitHub release ep-<id>. Usage: scripts/ci/make-episodes.sh <id>...
# Writes a minutes table to $GITHUB_STEP_SUMMARY and the failed ids to $RUNNER_TEMP/failed.txt.
set -u
cd "$(dirname "$0")/../.."
summary="${GITHUB_STEP_SUMMARY:-/dev/stdout}"
failed="${RUNNER_TEMP:-/tmp}/failed.txt"
minutes="${RUNNER_TEMP:-/tmp}/minutes.txt"
: > "$failed"
: > "$minutes"
printf '| Episode | Result | Minutes |\n| --- | --- | --- |\n' >> "$summary"

make_one() {
  dir="episodes/$1"
  pnpm -s qa script "$dir" &&
    pnpm -s voice make "$dir/script.json" &&
    pnpm -s qa sync "$dir" &&
    pnpm -s render "$dir" --force &&
    pnpm -s cover "$dir" --force
}

release_one() {
  id="$1"
  tag="ep-$id"
  dir="episodes/$id"
  # A draft is never "ready", so the post job can't pick a half-uploaded release.
  gh release delete "$tag" --yes --cleanup-tag 2>/dev/null || true
  gh release create "$tag" --draft --title "$id" --notes "Made by run $GITHUB_RUN_ID from $GITHUB_SHA." \
    "$dir/video.mp4" "$dir/cover.png" "$dir/qa/sync.json" "$dir/qa/script-review.json" &&
    gh release edit "$tag" --draft=false
}

for id in "$@"; do
  case "$id" in
    *[!a-z0-9-]* | "") echo "::error::bad episode id: $id"; echo "$id" >> "$failed"; continue ;;
  esac
  echo "::group::$id"
  start=$(date +%s)
  if make_one "$id" && release_one "$id"; then result="released ep-$id"; else result="FAILED"; echo "$id" >> "$failed"; fi
  mins=$(awk -v s="$(( $(date +%s) - start ))" 'BEGIN { printf "%.1f", s / 60 }')
  echo "::endgroup::"
  echo "$mins" >> "$minutes"
  printf '| %s | %s | %s |\n' "$id" "$result" "$mins" >> "$summary"
done

[ -s "$failed" ] && exit 1
exit 0
