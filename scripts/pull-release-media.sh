#!/bin/sh
# Downloads each released episode's video.mp4 and cover.png (made in the cloud) into episodes/<id>/
# when missing locally, so backups include cloud-made videos. Needs the GitHub CLI.
set -eu
cd "$(dirname "$0")/.."
command -v gh >/dev/null || { echo "gh not installed: skipped pulling cloud videos"; exit 0; }
for tag in $(gh release list --limit 300 --json tagName,isDraft --jq '.[] | select(.isDraft | not) | .tagName'); do
  id=${tag#ep-}
  [ "$id" != "$tag" ] && [ -d "episodes/$id" ] || continue
  for asset in video.mp4 cover.png; do
    [ -f "episodes/$id/$asset" ] || gh release download "$tag" --pattern "$asset" --dir "episodes/$id"
  done
done
echo "Cloud videos pulled into episodes/"
