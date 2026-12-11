# Circuit 2.0 — motion style system for @techsimply.explained

- **Status:** Draft, waiting for the owner's approval
- **Date:** 2026-12-11
- **Branch:** `feat/circuit-2`
- **Builds on:** ADR 0003 (Circuit theme), `docs/superpowers/specs/2026-12-08-circuit-theme-design.md`

## Why

About 16 Reels are live and the template works, but the picture is a set of flat icons on a dark screen that only changes when a scene slides. The owner saw Keyframes (a paid Claude Code video kit) and wants the same lift for free, built by us, without losing the cloud daily pipeline.

What the research says actually moves watch time is **rhythm, not look**. The picture should change on the word the voice says. Something should always be moving. Frame 0 should already be full and in motion. Circuit 2.0 is mostly about timing and motion. The colours, fonts and icon kit stay.

## What changes vs today

| Area | Circuit today | Circuit 2.0 |
|---|---|---|
| Captions | Whole phrase in a card, highlight in green | **Word-by-word kinetic captions**, 2–5 words at a time, timed to the voice. The script's `highlight` word gets a glowing box that "stamps" in |
| Camera | Fixed stage; scenes slide sideways | **One moving camera per scene**: slow drift, a **push-in** onto the node a beat names, pull back for the next beat |
| Depth | Flat background, dot grid | **3 parallax layers**: far traces (slow), mid glow particles and current pulses running along traces, front stage. Bloom on lit parts, soft grain |
| Scene change | Paper slide (12 frames) | **Whip-pan with blur streaks** plus a whoosh. A hard cut with a flash for the myth → truth flip |
| Character | LED eyes on nodes | Same eyes, plus **"Bit"**, a small code-drawn chip mascot. Its mouth moves from `mouth.json` and it reacts (nod, shock, point). It appears in the hook, at the reveal and in the recap |
| Sound | 6 generated SFX + generated bed | Same, plus **riser** (into the reveal), **impact** (on the stamp word and on numbers), **swipe** (whip-pan), **glitch** (danger and error), **soft tick** (caption emphasis). A new generated bed with a steady pulse. Still all generated: no claims, no licences |
| Hook | Title fades in over 10 frames | Frame 0 is already moving: camera mid-push, hook words slam in one by one inside 1.5 s |
| Pacing | Visual change only on beats | A **visual event at least every 2 s**, checked by a test (beats, push-ins, caption word stamps and pulses all count) |
| Numbers | Plain text | **Count-up** with an impact when a caption highlight contains a number (e.g. `$68M+`) |

Unchanged: the 1080×1920 frame, tokens and colours, fonts, the icon kit, `script.json`, `storyboard.json`, `timing.json`, the voice step, covers, QA steps and the publishing flow.

## Principles taken from the research (sources at the end)

1. **Picture changes on the word.** Time every move to word timings, not to a fixed cut rate. A slideshow and overstimulation are the same fault: picture and voice on two clocks. [S, Keyframes guides]
2. **Hook in 1–2 s.** No title card. The payoff object is on screen at 0.0 s. [P, YouTube; P, Instagram 3 s skip rate]
3. **One idea per picture.** The push-in hides everything except the node being talked about. [S]
4. **Word-by-word captions with one emphasised word.** Captions help silent viewing (Meta: captioned video ads increased view time by about 12%). Text must never cover most of the screen. [P, Meta; P, Instagram]
5. **A recurring character that acts on the words.** Keyframes uses one in 4 of 6 public samples. Ours is original: a chip with our existing LED eyes. [S]
6. **Sound sells motion.** Whoosh on camera moves, an impact on the key word, the bed well under the voice. [H]
7. **Loop ending.** The last line flows back into the hook. That is the script's job; the style only has to avoid an outro card. [S, Hootsuite; P, Mosseri on watch time]
8. **Originality.** Instagram shows reposted or watermarked Reels less. Everything is drawn by our code. Nothing is copied from Keyframes or HyperFrames. [P, Instagram]

## Approaches considered

1. **Extend our Remotion studio (chosen).** Add Circuit 2.0 as a second style in `apps/studio`, selected by one prop. It reuses the timeline, kit and sound plumbing, keeps the storyboard format, and the cloud pipeline keeps working unchanged until the owner flips the default. Cost: we write the motion pieces ourselves.
2. **Switch to HyperFrames** (Apache 2.0, about 450 blocks). It has rich ready-made blocks, but means rewriting the studio, renderer and QA, plus GSAP licence questions. It breaks "keep our automation". We borrow ideas only.
3. **Lottie and stock-asset heavy.** Free designer motion, but hard to theme to Circuit, a licence trail to keep for every file, and it looks like everyone else's Reels. At most, later, for one-off accent icons.

## Design

### Style switch (pipeline compatibility)

- New optional prop `style: 'circuit' | 'circuit2'` on `EpisodeProps`, default `'circuit'`.
- `pnpm render episodes/<id> --style circuit2 [--out video.circuit2.mp4]`. The style is part of the render hash, so the two versions don't overwrite or skip each other.
- `storyboard.json` and `script.json` stay **exactly** as they are. Everything Circuit 2.0 does is derived from existing data: beats → camera targets, highlights → stamp words and count-ups, the script section kinds → reveal and riser placement (see "Calls settled" below). So all 16+ live episodes and every future cloud episode can render in either style.
- The default stays `circuit` until the owner says yes. Switching is a one-line change later.

### Word timing (the base of everything)

`timing.json` has phrase times only. Circuit 2.0 estimates **word times** inside each phrase. The duration is split by syllable weight, then each word start is snapped to the nearest loudness dip in `mouth.json` within ±60 ms. Pure function, deterministic, unit-tested. No new engine.

Caption text is the `caption` (on screen). The voice reads `tts`, which can differ, so words are spread over the caption text; drift is limited because both say the same thing.

### Pieces (all in `apps/studio/src/circuit2/`, theme values in `theme/`)

- **`KineticCaption`**: groups words into chunks of 2–5 (break at punctuation, max about 22 characters per line, 2 lines), shows each word as it is spoken (pop from 85% to 100% plus fade, 4 frames), and stamps the highlight word in a glowing `live` box with an impact SFX. It sits in a band just under the stage (top about y=1240, at most 2 lines). That keeps it clear of the like/comment rail and the bottom Reels caption.
- **`Camera`**: wraps the stage. Pure `cameraAt(frame, targets)` returns scale, x, y and rotation: a slow drift (seeded noise), a push-in to 1.25–1.4× centred on the node of each `highlight`, `bubble`, `state` or `show` beat, easing back before the next. Clamped so nodes never leave the frame.
- **`DepthBackground`**: far trace layer (parallax 0.3× camera), mid layer of 20–30 glow particles plus current pulses running along the traces (0.6×), vignette and grain. SVG and CSS only.
- **`WhipPan`** transition: 8 frames, the outgoing scene shoots left with horizontal blur streaks (stacked translucent copies, no WebGL), the incoming scene lands with slight overshoot, plus a swipe SFX. **`FlashCut`** for myth → truth (the first scene after the hook and after the `analogy` section).
- **`Bit` mascot**: original SVG. A rounded chip body with pins, our LED eyes, a mouth bar whose height follows `mouth.json`, and two small arms. Poses: `talk`, `nod`, `shock`, `point-left` and `point-right`, `cheer`. Where it appears: hook (bottom corner, shocked at the hook word), reveal scene (points at the pushed-in node), recap (cheers on each tick). Drawn to the existing 200×200 design-space rules.
- **`CountUp`**: when a highlight has a number, it counts from 0 to the value over about 18 frames, then an impact. Used in the caption stamp and any diagram label.
- **Sound additions** in `@ef/audio`: `riser`, `impact`, `swipe`, `glitch`, `softTick` recipes plus `bed2` music, all procedural and seeded. Cue derivation stays in `logic/sound.ts`, extended for Circuit 2.0 cues (riser ends on the reveal phrase start; impact on stamps and count-ups; glitch on `error` and `broken`).

### Motion moves library (`circuit2/moves.ts`)

Pure functions `(frame, start, opts) → style values`, each unit-tested, reused by every piece above. These are the 14 moves:

`popIn`, `stampIn` (scale 1.6→1 with impact), `slamWord`, `typeOn`, `drawOn` (path draw), `pushIn`, `pullBack`, `drift`, `whipOut` and `whipIn`, `flash`, `shake` (error), `glitch` (RGB split, danger), `pulseRing` (sonar ring on a node), `countUp`.

### Pacing check

Pure `eventGaps(timeline)` lists every visual event (beat, push-in, word stamp, scene change, mascot pose change). A test fails any built-in fixture with a gap over 2 s. `pnpm qa sync` is unchanged.

### Deliverable for review

1. Regenerate the SIM-swap voice locally (`pnpm voice make`). The release has no voice.wav.
2. Render `video.mp4` (Circuit, current) and `video.circuit2.mp4`.
3. `pnpm compare episodes/2026-12-09-sim-swap` (a small ffmpeg script) writes `qa/side-by-side.mp4`: the two videos next to each other, each scaled to 540×960, with Circuit 2.0's audio, plus a contact sheet of both.
4. Show these to the owner. Nothing is posted and the default doesn't change.

### Calls settled after the builder check (Claude's calls; the owner can change any of them)

1. **Reveal scene** = the scene that holds the first phrase of the script's first `effect` section. `docs/ideas/script-formula.md` puts the reveal there. If there is no `effect` section, it is the scene starting nearest 65 % of the runtime. The riser ends on it, the camera does its biggest push-in, and Bit points at the pushed-in node.
2. **Myth → truth flash** = one hard cut with a white flash *into* the scene holding the phrase right after the myth phrase. The myth phrase is the first caption containing "most people think" or "most people guess", case-insensitive. A flash happens only if that phrase starts a new scene. Episodes with no myth phrase get no flash, and every other scene change is a whip-pan. In SIM-swap that means a flash into `number` ("Actually, a text code follows your number").
3. **`mouth.json`** becomes an optional prop (`mouth: Mouth | null`). The renderer passes it only for `circuit2` and adds it to the hash only for `circuit2`, so **`circuit` render hashes don't change** and no live episode re-renders. If it's missing, words are not snapped (syllable split only) and Bit's mouth uses a gentle talk loop while a phrase plays.
4. **Pacing events** = scene changes, beats, push-ins and pull-backs, stamp words, count-ups, mascot pose changes, and **auto accents**. Ordinary caption words do **not** count. When a gap over 2 s would remain, an auto accent fills it: a `pulseRing` on the camera's current target node, or a small drift turn if there is no node. This is part of the `Camera` and `eventGaps` logic, not a separate component. The test runs on the SIM-swap storyboard and the sample fixture.
5. **On-screen chrome in `circuit2`:** the scene header (tag line plus title) and progress bars stay, **outside** the camera, so they never move. `KineticCaption` replaces `CaptionCard`, also outside the camera. The handle stays. In the hook scene the hook **title** words slam in one by one, and the existing hook picture (node or chat) stays, inside the camera.
6. **Render speed:** measured locally on SIM-swap (both styles, same machine, `time pnpm render`), written in the review notes. It is not a CI gate yet. It becomes one when the owner flips the default. Budget from the start: at most 4 blur copies in a whip, at most 30 particles, grain as one static SVG noise tile shifted per frame.
7. **Languages:** English is fully supported. For `hi`, `hinglish` and `uz` captions, word splitting falls back to splitting by character count (a space-separated split weighted by length) and the same chunk rules. Those episodes must render without errors, and a test covers one Devanagari phrase. Hindi polish is out of scope.

## Goals, non-goals, anti-goals

- **Goals:** a visibly richer, more rhythmic Reel from the same files. Reusable pieces with tests. `pnpm verify` green. Side-by-side for review.
- **Non-goals:** changing scripts or the idea queue, covers, the voice engine, posting, the default style, paid tools, WebGL effects (light leaks, film burn). The WebGL effects need `--gl=swangle` on GPU-less CI runners and slow renders; revisit later.
- **Anti-goals (fail even if it works):** busier but harder to follow; captions covering the diagram; anything resembling Keyframes' character, templates or look; music that could get claimed; a render more than 2× slower than today in CI; breaking any existing episode or the daily cloud run.

## Constraints

- Free only. Remotion's free licence covers a 1-person page. All new audio is generated.
- Deterministic: everything driven by `useCurrentFrame()` and seeded randomness.
- Repo rules: theme values only in `theme/`, pure logic in `logic/` or `circuit2/*.ts` with tests next to it, no `any`, files small.
- The owner is the sole commit author. No AI co-author lines.

## Left to the builder

- Exact easing curves, particle counts, blur strength and mascot proportions, within the tokens.
- How the chunk breaker handles edge cases (numbers, `$68M+`, hyphenated words).
- File split inside `circuit2/`.

## Sources

- Keyframes product and guides: https://getkeyframes.com/ · https://getkeyframes.com/blogs/guides/claude-video-skills · https://getkeyframes.com/blogs/guides/claude-video-looks-generic · https://getkeyframes.com/blogs/guides/how-people-make-claude-reels
- HyperFrames (Apache 2.0): https://github.com/heygen-com/hyperframes · https://raw.githubusercontent.com/heygen-com/hyperframes/main/LICENSE
- Remotion licence and features: https://www.remotion.dev/docs/license/pricing · https://www.remotion.dev/docs/transitions/presentations · https://www.remotion.dev/docs/motion-blur · https://www.remotion.dev/docs/light-leaks
- Meta captions and safe zones: https://business.meta.com/news/updated-features-for-video-ads/ · https://www.facebook.com/business/help/980593475366490
- Instagram ranking and originality: https://about.instagram.com/blog/announcements/instagram-ranking-explained · https://creators.instagram.com/blog/instagram-recommendations-eligibility-tips-creators
- YouTube Shorts "viewed vs swiped away": https://support.google.com/youtube/answer/12383149
- Loops: https://blog.hootsuite.com/instagram-algorithm/
- Sound licences (why we stay procedural): https://pixabay.com/service/license-summary/ · https://freesound.org/help/faq/ · https://kenney.nl/support · https://lottiefiles.com/page/license
- Our earlier pacing research: `docs/research/` and the explainer-techniques note (Muller 2008, Instagram and Mosseri guidance)

## Changes made while building (2026-12-11)

- **Diagram → diagram cuts jolt, not whip.** These scenes carry nodes over; a whip duplicated them. Whips stay for hook → diagram and diagram → recap.
- **Whip blur is a directional SVG blur**, not stacked copies: cleaner and cheaper.
- **Riser is 0.95 s with a 28-frame lead** (keeps the existing "every SFX under 1 s" rule).
- **Unspoken caption words show as faint ghosts** (28% opacity), so each line stays centred as words light up.
- **Push-ins are gentler:** 1.2 / reveal 1.3 (the first render cut off nodes at 1.3 / 1.4).
- **Bit stands on the side away from the node it points at.**
- **Glows are drawn as wide faint strokes, and grain is one cached noise tile.** Blur filters made renders 3–4× slower; Circuit 2.0 is now about 1.9× the CPU of Circuit.
