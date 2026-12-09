# Source

Vendored from https://github.com/w-avw/instagram-viral-reels-research-claude-skill (`skills/viral-outliers`) at commit `a6d84757dd9518a4db348f733fdd17555c19e1a4` (MIT, see LICENSE). Method credited upstream to Ava Yuergens (@personalbrandlaunch).
Reviewed 2026-12-09. Renamed from `viral-outliers` to `instagram-viral-reels-research`.
Copied: SKILL.md, references/brand-profile.md, references/script-card.md, LICENSE.

Removed (ban risk or third-party services):
- §2 discovery: drove the user's logged-in Chrome session (OpenCLI + agent-reach) to call Instagram's private `/api/v1` endpoints. Replaced with owner-supplied candidates.
- §3 download: private media-info endpoint + CDN scrape. Replaced with an owner-saved MP4 (yt-dlp without login allowed, never cookies or credentials).
- §8 ManyChat keyword-to-auto-DM funnel.
- `scripts/getreel.sh` (same private-API access), `scripts/transcribe.py` (its code is already inline in SKILL.md §3), README.md, docs/, assets/ (site and images).
Added: a "Local use" note under the title.

Needs (all free, run locally by the owner): ffmpeg; faster-whisper (Python; downloads the open "small" model weights on first run). The cloud daily writer has neither and no connector, so it only reads cards already saved in `docs/research/viral-outliers/`.
To update: re-review the new commit, then replace these files and the commit above.
