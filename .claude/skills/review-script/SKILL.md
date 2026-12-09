---
name: review-script
description: Review an explainer-factory script.json before voice or render — runs `pnpm qa script`, then judges what code can't (a real "wait, really?" moment, myth↔fact match, no claim stronger than its source, a 12-year-old gets it, a share/loop line) and returns a short scored report with concrete rewrites. Use for "review this script", "is this script ready", "check the script", or before `pnpm voice make`.
---

# Review a script

Rules live in `docs/ideas/script-formula.md` (§7 checklist, §8 template, §10 checklists). This skill never edits `script.json`; it proposes rewrites for the owner to accept.

## Steps

1. Run the deterministic checks (needs an episode folder or any folder holding `script.json`):

   ```bash
   pnpm qa script episodes/<id>
   ```

   For a draft that is not an episode yet, copy it to a scratch folder and point the command there. Never create an `episodes/` folder for an unapproved script.

2. Read `script.json`, `qa/script-review.json` and the formula. Copy every FAIL and WARN into the report as-is.

3. Judge the five things code can't check. Score each 0–2 (0 missing, 1 weak, 2 strong):

   | # | Judgment | What 2 looks like |
   | - | -------- | ----------------- |
   | J1 | **"Wait, really?" moment** | One fact most viewers don't know, landing by ~20 s (B3). Not a tutorial, not common knowledge. |
   | J2 | **Myth ↔ fact match** | B2's wrong guess is the exact thing B3 overturns, and the hook's promise is paid off. |
   | J3 | **No claim stronger than its source** | Open each `sources[].url` claim; every phrase says no more than it. Unsourced claims or numbers = 0. Prefer "designed so X can't…" over "impossible". |
   | J4 | **A 12-year-old gets it** | Every tech word has its everyday picture in the same phrase; one idea per phrase; B5 is one path end to end. |
   | J5 | **Loop / share line** | The last line echoes the hook or names who to send it to. No "follow for more". |

   Check each source URL you rely on with a web fetch when available; say so when you could not.

4. Write the report (max ~25 lines):

   ```
   Script review — <title>
   Code checks: <n> pass · <n> warn · <n> fail  (fails listed)
   Judgment: J1 x/2 · J2 x/2 · J3 x/2 · J4 x/2 · J5 x/2  →  total x/10
   Verdict: READY (code passes and ≥ 8/10) | FIX FIRST (any fail or < 8)

   Rewrites (only what changes the verdict, most important first):
   - <phrase id>: "<old caption>" → "<new caption>" — why, in ≤ 10 words
   ```

   Rewrites must keep captions ≤ 12 words, the highlight inside the caption, and the section kinds unchanged.

5. Stop. Ask the owner which rewrites to apply; apply none without a yes.

## Notes

- For hook alternatives, write 2–3 hooks from the formula's §8 hook patterns, each ≤ 12 words.
- Non-English scripts: the English word-list checks are skipped by the CLI, so do J4 by reading the caption and its `tts` aloud in that language.
