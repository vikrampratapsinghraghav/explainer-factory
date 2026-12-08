# Circuit Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Clean Paper with the dark Circuit theme, glowing-eye icons, and 15 new node kinds.

**Architecture:** All look lives in `apps/studio/src/theme/` (semantic tokens, two fonts, motion). Kit components read only tokens. Eye shape per mood is a pure function in `kit/life.ts`; icon art is a `Record<Exclude<NodeKind,'phone'>, Art>` in `kit/shapes.tsx` so a missing kind fails typecheck.

**Tech Stack:** Remotion 4, React 19, TypeScript strict, zod, vitest, @remotion/google-fonts (SpaceGrotesk, JetBrainsMono).

**Spec:** `docs/superpowers/specs/2026-12-08-circuit-theme-design.md`

## Global Constraints

- Colours only in `apps/studio/src/theme/` (eslint `no-restricted-syntax` on hex literals).
- Motion computed from the frame only (deterministic).
- Token values: `bg #0A0F1A`, `panel #131B2B`, `edge #2A3854`, `text #E8EEF8`, `subtle #7F8BA3`, `live #19E6A1`, `info #3BA3FF`, `warn #FFC83D`, `danger #FF4D6D`, `ai #A78BFA`, `trace #1C2A44`.
- Fonts: Space Grotesk 500/600/700 (`headFont`), JetBrains Mono 500/600/700 (`monoFont`).
- Commits: owner is sole author, no AI co-author lines; pre-commit runs `pnpm verify`.

## Review Focus

- Long node labels in the mono chip: must not exceed ~300 px unnoticed → keep `whiteSpace: nowrap`, check KitDiagram + episode sheet.
- Offline/error states on every icon: colour swap via `accent` override, not string replace → test that `NodeShape` art accepts an accent override (typecheck) and KitDiagram shows error/offline.
- Existing episodes (whatsapp, whatsapp-uz, bijli) still render with no storyboard change → render whatsapp sheet.
- Highlight covers for all kinds still render (brand) → render `HighlightCover` for `phone` and `server`.
- Dark text contrast: captions/titles use `text` on `bg`/`panel` only.

---

### Task 1: Theme tokens, fonts and restyle of every component (12 existing icons)

**Files:**
- Modify: `apps/studio/src/theme/tokens.ts`, `theme/fonts.ts`, `kit/life.ts`, `kit/life.test.ts`, `kit/shapes.tsx`, `kit/Node.tsx`, `kit/chat.tsx`, `kit/Connector.tsx`, `kit/Envelope.tsx`, `kit/Group.tsx`, `kit/KitSheet.tsx`, `screen/BaseScreen.tsx`, `scenes/HookScene.tsx`, `scenes/RecapScene.tsx`, `brand/BrandAssets.tsx`, `Episode.tsx`

**Interfaces:**
- Produces: `tokens.color.{bg,panel,edge,text,subtle,live,info,warn,danger,ai,trace,dot}`, `tokens.glow` (blur px), `tokens.stroke = 5`; `headFont`, `monoFont` from `theme/fonts.ts`; `eyesFor(mood: Mood, blinking: boolean): EyeShape` with `type EyeShape = 'open' | 'wide' | 'dash' | 'worried' | 'arc'`; `Art = (w, h, life: Life, accent?: string) => ReactNode`.

- [ ] **Step 1: Failing test** in `kit/life.test.ts`: `eyesFor('happy', false) === 'open'`, `('excited', false) === 'wide'`, `('asleep', false) === 'dash'`, `('worried', false) === 'worried'`, `('proud', false) === 'arc'`, `('happy', true) === 'dash'`, `('worried', true) === 'dash'`.
- [ ] **Step 2:** `pnpm test apps/studio/src/kit/life.test.ts` → FAIL (`eyesFor` missing).
- [ ] **Step 3:** Implement `eyesFor` in `kit/life.ts`; rewrite tokens/fonts; restyle all listed components per spec (Eyes component in shapes, glow filter, trace links, capsule/envelope packets, mono label chips, caption accent bar, `> topic 03/07` tag).
- [ ] **Step 4:** `pnpm verify` → green; render `KitSheet`, `KitDiagram` stills and look.
- [ ] **Step 5:** Commit `studio: Circuit theme — dark tokens, Space Grotesk + JetBrains Mono, glowing-eye icons`.

### Task 2: 15 new node kinds

**Files:**
- Modify: `packages/core/src/storyboard.ts` (NODE_KINDS), `packages/core/src/storyboard.test.ts`, `apps/studio/src/kit/shapes.tsx`, `apps/studio/src/theme/tokens.ts` (`NODE_BOXES`)

**Interfaces:**
- Produces: NodeKind additions `satellite`, `undersea-cable`, `tag`, `card`, `payment-terminal`, `car`, `map-pin`, `cloud-storage`, `key`, `browser`, `camera`, `battery`, `cell-tower`, `wifi-router`, `ai-chip`.

- [ ] **Step 1: Failing test** `it.each(NEW_KINDS)('accepts the %s node kind', …)` parsing the sample storyboard with that kind.
- [ ] **Step 2:** `pnpm test packages/core` → FAIL.
- [ ] **Step 3:** Add kinds; add art for each (eyes on: browser, wifi-router, ai-chip, payment-terminal, tag, cloud-storage, battery); boxes: `undersea-cable 280×170`, `car 260×170`, `card 240×160`.
- [ ] **Step 4:** `pnpm verify` → green; KitSheet shows all 27.
- [ ] **Step 5:** Commit `kit: 15 new Circuit icons for upcoming topics`.

### Task 3: Docs and before/after

**Files:**
- Create: `docs/adr/0003-circuit-theme.md`
- Modify: `CLAUDE.md` (Video rules), `ARCHITECTURE.md` if it names Clean Paper, `docs/adr/0002-*.md` (status: theme superseded by 0003)

- [ ] **Step 1:** Write ADR + rule updates.
- [ ] **Step 2:** Copy `voice.wav` (+ `voice/`) from the main checkout's whatsapp episode, `pnpm render episodes/2026-12-07-whatsapp-message --force`, `pnpm qa sheet …`; compare with the old sheet.
- [ ] **Step 3:** `pnpm verify` → green; commit `docs: ADR 0003 Circuit theme`.
