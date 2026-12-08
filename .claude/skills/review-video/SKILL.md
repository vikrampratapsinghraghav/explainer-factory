---
name: review-video
description: Review a rendered explainer-factory video before posting — runs `pnpm qa sync` and `pnpm qa sheet`, then checks the contact sheet against the first-watch clarity checklist (docs/ideas/script-formula.md §10) and returns pass/fix items. Use for "review the video", "is the video ready to post", "check the render", or after `pnpm render`.
---

# Review a video

## Steps

1. Make sure the script passed first (`pnpm qa script episodes/<id>`; see the review-script skill). Do not review a video whose script fails.

2. Run the machine checks:

   ```bash
   pnpm qa sync episodes/<id>
   ```

   ```bash
   pnpm qa sheet episodes/<id>
   ```

   `sync` must pass (captions within 50 ms of the voice). `sheet` writes `qa/sheet.png`, one frame every 2 s. If `video.mp4` is missing, run `pnpm render episodes/<id>` first.

3. Open `episodes/<id>/qa/sheet.png` with the Read tool and look at every frame next to `script.json` and `storyboard.json`. Check the **first-watch clarity** list:

   - [ ] One idea per scene; the scene title says its job.
   - [ ] No unexplained tech word on screen; the analogy is shown (title + highlighted node), not only said.
   - [ ] Captions readable: one line of thought, ≤ 12 words, not covered by other elements, inside the safe area (nothing important in the top ~14 % or bottom ~20 % of the 9:16 frame).
   - [ ] Max 4 nodes and 3 links on screen; each node appears when it is named.
   - [ ] Works on mute: hook text, titles and captions tell the story alone.
   - [ ] No step skipped: the mechanism (B5) is one path the eye can follow.
   - [ ] No frame is blank, frozen-looking or mid-transition garbage; colours match the Clean Paper theme.

   And the **worth it** list: the headline number is on screen as a scene title, the myth is visible in B2, and the last frame gives a reason to send.

4. Report (max ~20 lines): `READY` or `FIX FIRST`, then each failed item with the frame time (sheet index × 2 s) and the concrete fix (script phrase, storyboard beat or kit element). Never fix by improvising a one-off visual; a new visual idea is a new kit element request.

## Optional paid final pass

vidIQ's watch tool (`vidiq_watch_shortform_content` / `vidiq_video_watch` in the vidIQ connector) can watch the finished Reel and comment on hook strength and retention risk. It costs vidIQ credits and uploads the video to a third party, so run it only when the owner asks, after this free review passes.
