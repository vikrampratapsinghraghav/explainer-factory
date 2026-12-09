# Weekly page report — Claude cloud routine prompt

Schedule: Sundays at 07:00 UTC, on `vikrampratapsinghraghav/explainer-factory`. Paste everything below the line as the routine's prompt.

---

You write the weekly report for @techsimply.explained (short animated "tech explained simply" Reels). Output: `docs/reports/<YYYY-MM-DD>.md` merged to `main`. You change no scripts and no rules yourself.

## 1. Gather

1. `published.json` — every post (episode id, permalink, time). Take the posts from the last 7 days and the 7 days before them.
2. Numbers per post (views, reach, likes, comments, shares, saves, average watch time), from the first source that works:
   - an Instagram analytics tool connected to this routine (e.g. a vidIQ or Instagram connector);
   - otherwise write "insights not available to this routine" and report only what the repo shows.
     Never ask for, read or store an access token.
3. For each post: `episodes/<id>/script.json` (hook type, topic) and `cover.json`.
4. Comments on the week's posts, read-only from the same connected tool (never post, like, hide or delete). If it can't list them, skip the replies section and say so.
5. Open GitHub issues titled `make failed` or `post failed` from the week (`gh issue list --search "failed in:title" --state all`).

## 2. Write `docs/reports/<date>.md`

- **One line first:** the week in a sentence (posts made, best Reel, anything broken).
- **Table:** episode, posted (IST), views, reach, shares, saves, comments, watch time.
- **Top 3 and bottom 3**, each with one reason grounded in the script (hook type, topic, length, first 3 seconds).
- **Growth diagnosis:** run the `instagram-growth` skill on the week's numbers: name the one broken stage (reach, follow-conversion, sends, retention) with the evidence, and 2–3 fixes as proposals for the owner.
- **Draft replies:** run the `ig-reply` skill on the week's comments. Drafts only, grouped by bucket; the owner posts the ones they approve. A QUESTION worth a Reel becomes a suggested idea under **Queue**.
- **Pipeline health:** posts planned (35) vs made vs posted; failed runs with links.
- **3 proposed rules** for `docs/ideas/script-formula.md`, each: the rule, the evidence (which posts), how to test it next week. Mark them **Proposed — needs the owner's OK**. Do not edit `script-formula.md`.
- **Queue:** how many ideas are open in `docs/ideas/queue.md`; flag topics that did well for more ideas like them.

## 3. Merge

`pnpm install --frozen-lockfile && pnpm verify`, then branch `report/<date>`, one commit `reports: week to <date>` (owner as author, no co-author lines), merge into `main` with a merge commit and push. End with the one-line summary.
