# Cloud daily pipeline — design

**Goal:** 5 new Reels a day on @techsimply.explained, made and posted in the cloud, with the owner's laptop off. **$0 extra:** the Claude plan the owner already has, plus GitHub's free minutes.

## Why

The page grows from volume plus learning. A video a day by hand doesn't scale, and the laptop can't be the factory. The template is proven (10 Reels, all pass review), so making them can now run on its own.

## Goals

- **Every day:** 5 new episodes written, checked, rendered and posted at 5 spread-out times.
- **No double posts:** the publisher guard plus `published.json`.
- **Visible state:** everything (scripts, the record, reports) lives in the private repo and is backed up.
- **Failures are loud:** a failed day opens a GitHub issue (GitHub emails the owner). It never posts a video that failed QA.

## Non-goals (for now)

- Commenting on other accounts or following. The API doesn't allow it, and bots get pages banned.
- New visual kit elements. Scripts must use the existing kit. Ideas that need new icons are queued for a human.
- Platforms other than Instagram. YouTube and TikTok come later, once their accounts are connected.

## Anti-goals

- A wrong fact or broken video posted under the page's name.
- A surprise bill.

## Approaches considered

1. **GitHub Actions + Claude API:** reliable, but about $10–20/month for an API key. Rejected because the owner wants $0 extra.
2. **Claude cloud routine does everything:** free, but 5 renders a day can hit session limits, and runs aren't repeatable.
3. **Picked, hybrid:** a Claude routine writes (judgment work, on the existing plan); GitHub Actions renders and posts (heavy, repeatable work, free minutes). The owner chose this.

## How it works

```
06:00 UTC  Claude cloud routine (daily)
           ├─ picks 5 ideas from docs/ideas/queue.md (kit-only), adds new ones when < 15 left
           ├─ writes script.json + storyboard.json + caption.md + first-comment.md + cover.json per episode
           ├─ pnpm qa script → fix until 0 fail (drops an idea after 3 tries)
           └─ commits episodes/<date>-<slug>/ to branch `daily/<date>` and merges to main when all checks pass

push to main with new episodes → GitHub job "make"
           ├─ installs Node, pnpm, Python + kokoro-onnx, ffmpeg; Kokoro model from a cached release asset
           ├─ voice → render → qa sync → cover for each new episode
           ├─ any QA fail → that episode is skipped and an issue is opened
           └─ uploads video.mp4 + cover.png as a GitHub release asset `ep-<id>` (media stays out of git)

5 crons a day (UTC 03:30, 06:30, 09:30, 12:30, 15:30 ≈ 9 am–9 pm IST) → GitHub job "post"
           ├─ next ready episode not in published.json (oldest first)
           ├─ downloads its release assets, clones the private publisher repo
           ├─ publisher publish --yes (Instagram), then pnpm published sync, commit published.json
           └─ refreshes the Instagram token when it's within 10 days of expiry

Sunday     Claude routine "page report": insights for the last 7 days → docs/reports/<date>.md, plus
           the 3 rules it proposes for scripts (added to script-formula.md only after the owner's OK)
```

## Secrets (the owner adds them once; Claude never handles their values)

- `IG_ACCESS_TOKEN`, `IG_USER_ID`: from the publisher's local account.
- `PUBLISHER_REPO_TOKEN`: a fine-grained GitHub token, read-only on `publisher` (to clone it), plus secrets write on `explainer-factory` (to store the refreshed Instagram token).

## Decisions made for the builder

- **Posting times:** in IST. Re-tune later from Insights.
- **Media storage:** release assets, not git, not Drive. Drive backup stays on the Mac's `pnpm backup`.
- **Branch:** scheduled workflows only run on the default branch, so `feat/brand-kit` must merge into `main` first.
- **Render time:** measured on the first run. If the month would pass 1,800 minutes, the job warns in an issue before it costs anything.

## Left to the builder

The exact workflow layout, caching keys, and the publisher's non-interactive token input (env vars).
