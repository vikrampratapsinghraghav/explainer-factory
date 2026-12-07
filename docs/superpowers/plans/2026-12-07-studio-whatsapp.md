# Studio + Clean Paper theme + WhatsApp episode — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render `episodes/2026-12-07-whatsapp-message/video.mp4` (9:16, ~60 s) from JSON only, using a reusable Clean Paper theme and element kit.

**Architecture:** `@ef/core` gains the storyboard schema. `apps/studio` (Remotion) holds theme tokens, kit components, base screen and 3 data-driven scenes; pure timing/beat logic lives in `apps/studio/src/logic` and is unit-tested. `packages/render` bundles and renders through a `Renderer` port; `packages/qa` gains a contact sheet.

**Tech Stack:** Remotion 4.0.548 (`remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/google-fonts`), React 19.3.1, zod 4, vitest, ffmpeg.

**Spec:** `docs/superpowers/specs/2026-12-07-studio-whatsapp-design.md`

## Global Constraints

- 1080×1920, 30 fps, H.264 + AAC; deterministic render.
- Safe zones: progress y 64; tag y 130; title y 190–440 (max 2 lines, 96 px); stage y 460–1250, x 60–940; caption y 1290–1480; handle y 1510; nothing important below 1500 or right of 940.
- Colours only from `apps/studio/src/theme/tokens.ts`: paper `#F6F1E7`, ink `#16161A`, soft `#6B675E`, muted `#E6E0D4`, yellow `#FFD23F`, mint `#4FD1A5`, coral `#FF5A36`, sky `#5AB0FF`, lilac `#B79CFF`, readBlue `#1F7FE0`. Raw hex outside `theme/` fails lint.
- Stroke 8 px, rounded joins, flat fills; only shadow = active-node lift. Font Nunito 700/800/900.
- Scene transition: paper slide left, 12 frames, starting 10 frames before the next scene's first phrase.
- Voice: Piper `en_US-ryan-high`; `qa sync` ≤ 50 ms.
- A new episode needs only `script.json` + `storyboard.json`.
- Commits: owner is sole author; no AI co-author lines.

## Review Focus

1. Storyboard that skips, duplicates or reorders a script phrase → validation error naming the phrase (Task 1).
2. Beat referencing an unknown node/link/phrase → validation error, not a silent no-op (Task 1).
3. Long caption or title (3+ lines at full size) → text shrinks to fit its zone instead of spilling into the stage or Instagram UI (Task 4).
4. Diagram scene following a non-diagram scene → all nodes pop in fresh (no carry-over from two scenes back) (Task 3).
5. Re-running render with unchanged inputs → skipped; changed storyboard → re-rendered (Task 6).

---

### Task 1: Core — script additions + storyboard schema

**Files:**

- Modify: `packages/core/src/script.ts` (add `highlight?`, `recap` section kind)
- Create: `packages/core/src/storyboard.ts`, `packages/core/src/storyboard.test.ts`
- Modify: `packages/core/src/index.ts`, `packages/core/src/episode.ts` (`EPISODE_FILES.storyboard = 'storyboard.json'`, `video = 'video.mp4'`, `render = 'render.json'`)

**Interfaces — Produces:**

- `PhraseSchema.highlight?: string` (refine: substring of `caption`).
- `NODE_KINDS = ['phone','laptop','person','server','load-balancer','database','cache','queue','internet','api-gateway','push-service','lock']`
- `SLOTS = ['top-left','top','top-right','left','center','right','bottom-left','bottom','bottom-right']`
- `LINK_STYLES = ['request','reply','live','inactive','broken']`, `NODE_STATES = ['normal','active','offline','error','done']`, `PACKETS = ['message','encrypted','data']`
- `BeatSchema` = discriminated union on `do`: `show{node}`, `draw{link}`, `send{link,packet}`, `state{node,state}`, `ticks{node,count:1|2,blue?:boolean}`, `bubble{node,text}`, `highlight{node}`, `wait{node}`; all have `phrase: string`, `at: number` (0–1).
- `SceneSchema` (storyboard scene; name it `StoryboardSceneSchema` to avoid clash with existing `SceneSchema`) = union on `type`: `hook{props: {visual:'chat-send', messages:{from:'me'|'them',text}[]} | {visual:'node', kind, label}}`, `diagram{props:{nodes:{id,kind,label,at:Slot}[], links:{id,from,to,style,label?}[], groups?:{id,label,nodes:string[]}[], beats:Beat[]}}`, `recap{props:{items:{text,kind?}[] (3–5), next?: string}}`; common: `id`, `phraseIds: string[] (min 1)`, `title: {text, highlight}`.
- `StoryboardSchema = { episodeId, tag: string, scenes: Scene[] (min 1) }`; types `Storyboard`, `StoryboardScene`, `Beat`.
- `validateStoryboard(script: Script, storyboard: Storyboard): string[]` — returns problems (empty = ok).

- [ ] **Step 1: Write failing tests** in `storyboard.test.ts`:
  - `accepts the sample storyboard` → `StoryboardSchema.safeParse(fixture).success === true`
  - `validateStoryboard` returns `['phrase "p3" is missing from the storyboard']` when p3 is dropped; `['phrase "p2" is in more than one scene']` on duplicate; `['phrases are out of script order at "p4"']` on reorder.
  - returns `['scene "s2": beat uses unknown link "l9"']`, unknown node, and `['scene "s2": beat phrase "p7" is not in this scene']`.
  - returns `['scene "s2": link "l1" points to unknown node "x"']`.
  - title highlight not in title text → `['scene "s1": title highlight "Foo" is not in the title']`.
  - In `script.test.ts`: phrase `highlight` not in caption → schema fails.
- [ ] **Step 2:** `pnpm vitest run packages/core` → FAIL.
- [ ] **Step 3:** Implement schemas and `validateStoryboard`.
- [ ] **Step 4:** `pnpm vitest run packages/core` → PASS.
- [ ] **Step 5:** Commit `core: storyboard schema and phrase highlight`.

### Task 2: Studio scaffold, theme tokens, lint guard

**Files:**

- Create: `apps/studio/package.json` (`@ef/studio`; deps remotion 4.0.548, @remotion/cli, @remotion/google-fonts, react/react-dom 19.3.1, `@ef/core`; dev `@types/react`), `apps/studio/src/index.ts` (registerRoot), `apps/studio/src/Root.tsx`, `apps/studio/src/theme/tokens.ts`, `apps/studio/src/theme/motion.ts`, `apps/studio/src/theme/fonts.ts`, `apps/studio/remotion.config.ts`
- Modify: `pnpm-workspace.yaml` (+ `apps/*`), `tsconfig.json` (`jsx: react-jsx`, include `apps/*/src`), `eslint.config.js` (rule: `no-restricted-syntax` on `Literal[value=/#[0-9a-fA-F]{3,8}\b/]` for `apps/studio/src/**` except `theme/**`), `vitest.config.ts` (include `apps/*/src/**/*.test.ts`), `knip.json`, `.forge/config.json`.
- Run once: `cd apps/studio && npx remotion skills add` (official Remotion skills).

**Interfaces — Produces:**

- `tokens`: `{ color: {paper, ink, soft, muted, yellow, mint, coral, sky, lilac, readBlue}, stroke: 8, radius: {node: 36, phone: 44, card: 44}, font: {title: 96, caption: 56, tag: 36, label: 44, bubble: 28}, zone: {progressY: 64, tagY: 130, titleTop: 190, titleBottom: 440, stage: {top: 460, bottom: 1250, left: 60, right: 940}, captionTop: 1290, captionBottom: 1480, handleY: 1510}, video: {width: 1080, height: 1920, fps: 30} }` (as const).
- `slotCenter(slot: Slot): {x:number; y:number}` in `theme/tokens.ts` (3×3 grid over the stage).
- `motion`: `pop(frame, start, fps)`, `drawProgress(frame, start, durationFrames)`, `SLIDE_FRAMES = 12`, `SLIDE_LEAD = 10`, `MOVE_FRAMES = 18`.
- `fontFamily` from `theme/fonts.ts`.

- [ ] **Step 1: Failing tests** `theme/tokens.test.ts`: `slotCenter('top-left')` x ≥ 60 and `slotCenter('bottom-right')` x ≤ 940, y within stage; every slot distinct.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS; `pnpm lint` flags a test fixture file containing `'#ff0000'` under `apps/studio/src/kit/` (check manually, then delete the fixture).
- [ ] **Step 5:** `pnpm verify` green. Commit `studio: scaffold, theme tokens, raw-colour lint guard`.

### Task 3: Studio logic — timeline, beats, carry-over

**Files:** Create `apps/studio/src/logic/timeline.ts`, `logic/diagramState.ts` + tests.

**Interfaces — Produces:**

- `buildTimeline(script: Script, timing: Timing, storyboard: Storyboard, fps: number): Timeline` where `Timeline = { durationInFrames: number; phrases: {id, caption, highlight?, from, to}[]; scenes: {scene: StoryboardScene; index: number; from: number; to: number; prev?: StoryboardScene}[] }`. Scene `from` = first phrase start − `SLIDE_LEAD` (0 for scene 0); `to` = next scene's `from` (last: duration). `durationInFrames` = ceil(timing.durationMs·fps/1000) + 15.
- `beatFrame(beat: Beat, phrases: Timeline['phrases']): number` = phrase.from + at·(to − from), rounded.
- `diagramStateAt(scene, prevScene: StoryboardScene | undefined, timeline, frame): DiagramFrame` where `DiagramFrame = { nodes: {id, kind, label, slot, fromSlot?, appear: number /*frames since appear, Infinity if carried*/, state: NodeState, ticks: {count: 0|1|2, blue: boolean}, bubble?: string, waiting: boolean}[]; links: {id, from, to, style, label?, drawStart: number | 'carried'}[]; packets: {link: string, packet: Packet, start: number, end: number}[] }`.

- [ ] **Step 1: Failing tests:**
  - timeline: scene 2 `from` = its first phrase frame − 10; durations sum to `durationInFrames`.
  - `beatFrame({phrase:'p3', at: 0.5})` = midpoint frame of p3.
  - state: before a `state offline` beat node is `normal`, after it `offline`; `ticks` beat sets count; latest beat wins.
  - carry-over: node `you` in prev diagram scene with ticks 1 keeps ticks 1 and `appear: Infinity` in the next diagram scene; slot change sets `fromSlot`.
  - Review Focus 4: prev scene is `hook` → nodes get finite `appear` (fresh pop), nothing carried.
  - packet `end` = `start` + 55% of the phrase length.
- [ ] **Step 2–4:** fail → implement → pass. **Step 5:** commit `studio: timeline and diagram state logic`.

### Task 4: Kit components + base screen

**Files:** Create `apps/studio/src/kit/{Phone,Laptop,Person,Server,LoadBalancer,Database,Cache,Queue,Internet,ApiGateway,PushService,Lock,Envelope,Ticks,Bubble,Connector,Group,NodeFrame,Node}.tsx`, `apps/studio/src/screen/{Background,ProgressDots,Header,CaptionCard,Handle,BaseScreen,FitText}.tsx`.

Port the look from the spike (`scratchpad/theme-sample/src/Sample.tsx`) and the kit sheet. `NodeFrame` wraps any node with label, halo (`active`), greyed + 💤 (`offline`), coral outline + `!` (`error`), mint badge (`done`), clock badge (`waiting`). `Node` = `kind` → component map. `Connector` draws the 5 link styles on a quadratic curve with `draw` progress (live = ink 26 px + paper 10 px + 3 flowing mint dots). `FitText` shrinks font until text fits a box (Review Focus 3).

**Interfaces — Produces:** `<Node kind label state ticks bubble waiting active/>`, `<Connector from to style label draw/>`, `<Envelope kind/>`, `<BaseScreen tag title sceneIndex sceneCount caption>{stage}</BaseScreen>`, `<FitText maxSize minSize box>`.

- [ ] **Step 1:** Add a `KitSheet` composition (dev only) rendering every node, connector and state on one frame.
- [ ] **Step 2:** `npx remotion still apps/studio/src/index.ts KitSheet /tmp/kit.png` → open and compare with the kit sheet; fix until it matches.
- [ ] **Step 3: Failing test** `screen/fitText.test.ts` for the pure helper `fitFontSize(text, maxSize, minSize, widthPx, maxLines): number` (avg char width 0.56 em): long 3-line title returns < 96 and ≥ min.
- [ ] **Step 4:** implement → pass. **Step 5:** commit `studio: element kit and base screen`.

### Task 5: Scenes + Episode composition

**Files:** Create `apps/studio/src/scenes/{HookScene,DiagramScene,RecapScene,registry}.tsx`, `apps/studio/src/Episode.tsx`, `apps/studio/src/fixtures/sample-episode.ts`; modify `Root.tsx`.

`Episode` props: `{ script: Script; timing: Timing; storyboard: Storyboard }`; `calculateMetadata` sets `durationInFrames` from `buildTimeline`. Each scene renders inside `<Sequence from to>` wrapped in the paper slide; `<Audio src={staticFile('voice.wav')}>`; caption from current phrase with `highlight` in yellow. Recap: items tick in spread over the scene's phrases; `next` = yellow "Next:" card during the last phrase.

- [ ] **Step 1:** Fixture episode (copy of the sample's timing + a 3-scene storyboard: hook, diagram, recap).
- [ ] **Step 2:** Render stills at 5 frames → contact sheet → compare against the sample video look; fix.
- [ ] **Step 3:** `pnpm verify` green. Commit `studio: hook, diagram, recap scenes and Episode composition`.

### Task 6: Render package

**Files:** Create `packages/render/{package.json,src/ports/renderer.ts,src/adapters/remotionRenderer.ts,src/use-cases/renderEpisode.ts,src/cli/renderCli.ts,src/main.ts}` + tests; root script `"render": "tsx packages/render/src/main.ts"`.

**Interfaces — Produces:**

- `interface Renderer { render(input: { episodeDir: string; props: EpisodeProps; outFile: string }): Promise<void> }`
- `renderEpisode(episodeDir: string, deps: { renderer: Renderer; studioVersion: string; force?: boolean }): Promise<{ skipped: boolean; outFile: string }>` — validates script/storyboard/timing (+ `validateStoryboard`, errors joined), hashes inputs (sha256 of script, storyboard, timing, voice.wav bytes, studioVersion), skips when `render.json` hash matches and `video.mp4` exists; renders to `video.mp4.partial` then renames; writes `render.json {hash, renderedAt}`.
- Remotion adapter: `bundle({ entryPoint: apps/studio/src/index.ts, publicDir: episodeDir })`, `selectComposition`, `renderMedia({ codec: 'h264', inputProps })`.
- CLI: `render episodes/<id> [--force]`, exit 0/1/2.

- [ ] **Step 1: Failing tests** with a fake renderer: renders once; second run `skipped: true`; changed storyboard → renders again; invalid storyboard → rejects with the validation message; `--force` renders.
- [ ] **Step 2–4:** fail → implement → pass. **Step 5:** commit `render: render episodes to video.mp4`.

### Task 7: QA contact sheet

**Files:** Create `packages/qa/src/use-cases/makeContactSheet.ts`, `packages/qa/src/adapters/ffmpeg.ts` (spawn with timeout, no shell), tests; extend `cli/qaCli.ts` with `sheet`.

**Interfaces — Produces:** `makeContactSheet(episodeDir, deps: { run: RunProcess, everySeconds = 2 }): Promise<string>` → `qa/sheet.png` via `ffmpeg -i video.mp4 -vf "fps=1/2,scale=270:-1,tile=6x<rows>" -frames:v 1`; rows = ceil(duration/2/6) from `ffprobe`.

- [ ] **Step 1: Failing tests:** builds expected ffmpeg args for a 60 s video (tile 6x5); missing `video.mp4` → error `"video.mp4 not found — run pnpm render first"`; CLI `qa sheet x` routes to it.
- [ ] **Step 2–4:** fail → implement → pass. **Step 5:** commit `qa: contact sheet`.

### Task 8: WhatsApp episode — research, script, storyboard, render

**Files:** Create `docs/research/whatsapp-message-delivery.md`, `episodes/2026-12-07-whatsapp-message/{script.json,storyboard.json}`; move `episodes/2026-12-07-sample-whatsapp/theme-sample.mp4` → `docs/reference/theme-sample.mp4`; delete the sample episode folder.

- [ ] **Step 1:** Research with sources (WhatsApp FAQ on ticks, WhatsApp encryption overview/whitepaper, engineering write-ups on persistent connections and offline delivery). Only sourced claims.
- [ ] **Step 2:** Script, ~60 s, 8–10 phrases, plain English, `highlight` per phrase: hook → live connection → to server (✓) → delivered (✓✓) → offline: server holds it + push wakes phone → read (blue) → end-to-end encryption → recap → teaser.
- [ ] **Step 3:** Storyboard: hook (`chat-send`), 3–4 diagram scenes building on each other (you/server/friend, queue, push-service, lock), recap with `next`.
- [ ] **Step 4:** `PIPER_MODEL=models/piper/en_US-ryan-high.onnx pnpm voice make …` → `pnpm qa sync …` OK → `pnpm render …` → `pnpm qa sheet …`.
- [ ] **Step 5:** Review the sheet and stills against the kit; fix until clean. Commit `episode: how a WhatsApp message gets sent`.

### Task 9: Docs, verify, review, push

- [ ] Update `ARCHITECTURE.md` (studio, render, storyboard flow), `CLAUDE.md` commands, `.env.example` (`PIPER_MODEL` English default), ADR 0002 (Clean Paper theme + data-driven scenes).
- [ ] `pnpm verify` green; independent code review of the branch; fix findings.
- [ ] Commit and push; send the owner `video.mp4`.
