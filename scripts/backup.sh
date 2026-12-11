#!/bin/sh
# Mirrors everything this project makes (episodes with videos and voices, brand kit, references,
# research) to BACKUP_DIR, after pulling cloud-made videos from the GitHub releases. Copies and updates; never deletes at the destination. Secrets are skipped.
set -eu
cd "$(dirname "$0")/.."
if [ -z "${BACKUP_DIR:-}" ] && [ -f .env ]; then
  BACKUP_DIR=$(sed -n 's/^BACKUP_DIR=//p' .env | tail -1)
fi
[ -n "${BACKUP_DIR:-}" ] || { echo "Set BACKUP_DIR in .env (see .env.example)"; exit 2; }
[ -d "$(dirname "$BACKUP_DIR")" ] || { echo "Backup location not found: $(dirname "$BACKUP_DIR")"; exit 1; }
mkdir -p "$BACKUP_DIR"
sh scripts/pull-release-media.sh
for dir in episodes brand docs; do
  rsync -a --exclude '.env' --exclude '.env.*' --exclude '*.key' --exclude '*.pem' \
    --exclude '.DS_Store' --exclude '*.partial.mp4' "$dir/" "$BACKUP_DIR/$dir/"
done
echo "Backed up to: $BACKUP_DIR"
du -sh "$BACKUP_DIR"
