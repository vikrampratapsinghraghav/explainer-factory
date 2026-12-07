# Phase 2 design — Studio, Clean Paper theme, first episode ("How a WhatsApp message gets sent")

- **Status:** Draft for approval (builder check done)
- **Date:** 2026-12-07

## Intent and why

The channel makes **easy English explainers of how big systems work** (system design for normal people), posted first as **Instagram Reels**. The first video: _how a WhatsApp message gets from your phone to your friend's_.

Later, a tool will take an idea → research → script → video by itself. This phase builds the video half of that tool by hand-feeding it one real episode. Everything visual must come from a **fixed, reusable theme and element kit**, so every future video looks like the same channel, never like one-off "vibe code".

## Decided by the owner

- Content: system design explainers, English, very simple language.
- Format: Instagram Reel, 9:16, about 60 seconds.
- Approach: Remotion with **reusable, data-driven diagram scenes** (not one-off animations, not AI-generated video).
- Theme: **Clean Paper** — warm paper background with a faint dot grid, bold ink outlines, flat colours, Nunito font. Approved from mockups and from the 16 s sample video (`episodes/2026-12-07-sample-whatsapp/theme-sample.mp4`).
- Element kit (approved sheet, `.superpowers/brainstorm/.../element-kit.html`): base screen, palette, type, nodes, packets and ticks, connectors, groups, node states, motion rules.

## Goals

1. `apps/studio` — Remotion project containing the theme tokens, the element kit as React components, the base screen, captions, and 3 scene types: **hook**, **diagram**, **recap**.
2. `storyboard.json` — a schema in `@ef/core` that says which scene shows which phrases and what happens on screen, with **no pixel values** (layout comes from the theme).
3. `packages/render` — `pnpm render episodes/<id>` → `video.mp4`.
4. `pnpm qa sheet episodes/<id>` — contact sheet (a frame every 2 s) for fast visual review.
5. First real episode: researched facts with sources, script (~60 s), hand-written storyboard, voice, video, sync check passing.

## Non-goals (this phase)

- LLM script writer and automatic storyboard (Phase 3).
- Review, publishing, scheduling (Phase 4).
- Music, sound effects, loudness normalisation (`packages/audio` beds — later).
- Other themes (tech-neon, 3D), Hindi episodes, talking characters with mouth sync.

## Anti-goals (failure even if it "works")

- Any colour, font, size or easing written inside a scene instead of coming from theme tokens.
- Animation code written per episode. A new episode must need **only JSON** (script + storyboard).
- Wrong or unsourced technical claims.
- Text or key visuals inside Instagram's covered zones (bottom ~22%, right-edge rail).
- Busy motion: spins, zooms, flashes, many things moving at once.

## Constraints

- 1080×1920, 30 fps, H.264 + AAC. Render must be deterministic (same inputs → same frames).
- Safe zones (px): progress y 64; tag y 130; title y 190–440 (max 2 lines at 96 px); **stage y 460–1250, x 60–940**; caption card y 1290–1480; handle y 1510; nothing important below 1500 or right of 940.
- Palette (only these): paper `#F6F1E7`, ink `#16161A`, soft `#6B675E`, muted `#E6E0D4`, yellow `#FFD23F` (focus), mint `#4FD1A5` (success/message), coral `#FF5A36` (problem/accent), sky `#5AB0FF` (data), lilac `#B79CFF` (cache), read-blue `#1F7FE0` (blue ticks only).
- One stroke width (8 px), rounded joins, flat fills, the only shadow is the active-node lift.
- Voice: Piper `en_US-ryan-high` through the existing `voice make`; captions within 50 ms (`qa sync`).

## Approaches considered

1. **Remotion + reusable data-driven scenes (chosen).** Storyboard JSON drives generic scene components; new topics reuse them. Exact diagrams, synced captions, versionable.
2. Remotion with one-off scenes per video — fast once, but every topic restarts from zero; defeats the future tool.
3. AI-generated video (Veo etc.) — slick but garbles labels/arrows, can't follow exact timing, costs per attempt.

## Design

### Data flow

```
script.json ──voice make──▶ voice.wav, timing.json, mouth.json
script.json + storyboard.json + timing.json ──render──▶ video.mp4
video.mp4 ──qa sheet──▶ qa/sheet.png        voice.wav + timing.json ──qa sync──▶ qa/sync.json
```

### Script additions (`@ef/core`)

- `language` gains `en` (done in the sample).
- `Phrase.highlight?: string` — words of the caption shown in yellow; must be a substring of `caption`.

### Storyboard schema (`@ef/core`)

```jsonc
{
  "episodeId": "2026-12-07-whatsapp-message",
  "tag": "HOW WHATSAPP WORKS",
  "scenes": [
    {
      "id": "s1",
      "type": "hook",
      "phraseIds": ["p1", "p2"],
      "title": { "text": "What happens when you hit Send?", "highlight": "Send" },
      "props": {
        "visual": "chat-send",
        "messages": [
          { "from": "them", "text": "dinner at 8?" },
          { "from": "me", "text": "on my way 👋" },
        ],
      },
    },
    {
      "id": "s2",
      "type": "diagram",
      "phraseIds": ["p3", "p4", "p5"],
      "title": { "text": "Step 1: to the server", "highlight": "server" },
      "props": {
        "nodes": [
          { "id": "you", "kind": "phone", "label": "You", "at": "left" },
          { "id": "srv", "kind": "server", "label": "WhatsApp server", "at": "top" },
          { "id": "friend", "kind": "phone", "label": "Friend", "at": "right" },
        ],
        "links": [
          { "id": "l1", "from": "you", "to": "srv", "style": "live" },
          { "id": "l2", "from": "srv", "to": "friend", "style": "live" },
        ],
        "beats": [
          { "phrase": "p3", "at": 0.1, "do": "draw", "link": "l1" },
          { "phrase": "p4", "at": 0.1, "do": "send", "link": "l1", "packet": "message" },
          { "phrase": "p4", "at": 0.7, "do": "ticks", "node": "you", "count": 1 },
          { "phrase": "p5", "at": 0.2, "do": "state", "node": "friend", "state": "offline" },
        ],
      },
    },
    {
      "id": "s5",
      "type": "recap",
      "phraseIds": ["p9"],
      "title": { "text": "The whole trip", "highlight": "trip" },
      "props": {
        "items": [
          "Live connection",
          "Server holds it",
          "Push wakes the phone",
          "Ticks report back",
        ],
      },
    },
  ],
}
```

- Every phrase in the script belongs to exactly one scene, in order (validated).
- **Positions are named slots**, not pixels: a 3×3 grid over the stage (`top-left`, `top`, `top-right`, `left`, `center`, `right`, `bottom-left`, `bottom`, `bottom-right`). The theme maps slots to pixels.
- **Node kinds** = the kit: `phone, laptop, person, server, load-balancer, database, cache, queue, internet, api-gateway, push-service, lock`.
- **Link styles** = the kit: `request, reply, live, inactive, broken`, optional `label` (pill).
- **Beats** (what happens, when): `at` is a fraction (0–1) of that phrase's spoken duration, so motion follows the voice. Actions: `show` (node pops in; default: all nodes pop in at scene start, staggered), `draw` (link), `send` (packet travels a link: `message | encrypted | data`), `state` (`normal | active | offline | error | done`), `ticks` (`count` 1–2, `blue`), `bubble` (text on a phone screen), `highlight` (active halo on a node until the next state change).
- A diagram scene can **carry nodes over** from the previous diagram scene (same ids = same node, no re-pop), so a story can grow across scenes.

### Scene details (builder's calls, marked for owner review)

- **Hook visuals are a fixed set** (`props.visual`): `chat-send` (phone with chat bubbles, Send gets tapped; props `messages[]`) and `node` (one kit node shown large with a pulse; props `kind`, `label`). New visuals = new code, added on purpose.
- **Recap:** 3–5 items, each `{ text, kind? }` where `kind` is an optional kit node shown as a small icon. Items tick in one by one, spread across the scene's phrases.
- **Teaser:** the last phrase of the recap scene; shown as a yellow "Next:" card on the stage (`props.next`). No 4th scene type.
- **Carry-over:** automatic when the previous scene is also a diagram. The new scene lists every node and link it shows; ids that existed before keep their state (ticks, bubbles, offline etc.) and don't re-pop; a node whose slot changed glides to it (motion preset `move`, 18 frames); links already drawn stay drawn; anything not listed fades out.
- **Groups:** diagram `props.groups[]` = `{ id, label, nodes[] }` (dashed box with a label pill around those nodes). **Waiting mark:** beat action `wait` puts a clock badge on a node until its next state change.
- **Progress dots = storyboard scenes** (one dot per scene; tag shows `n/total`).
- **Script sections:** `SECTION_KINDS` gains `recap`. Sections stay a writing aid; validation only requires every phrase to sit in exactly one scene, in script order.
- **Reference code:** the theme-sample spike source (scratchpad `theme-sample/src/Sample.tsx`) is ported into the kit, not rebuilt. `theme-sample.mp4` moves to `docs/reference/` (committed) as the look reference before the sample episode folder is deleted.

### Studio structure (`apps/studio`)

```
src/theme/       tokens.ts (colours, fonts, stroke, sizes, safe zones, slot grid), motion.ts (pop, draw, slide presets)
src/kit/         one component per kit element (Phone, Server, Database, Queue, Envelope, Ticks, Connector, Group, …)
src/screen/      BaseScreen (background, progress, tag, title, caption card, handle), Caption
src/scenes/      HookScene, DiagramScene, RecapScene + registry (type → component)
src/logic/       pure functions: timeline (phrase → frames), beat resolution (beats → per-frame node/link state),
                 slot layout, storyboard validation helpers  ← unit-tested
src/Episode.tsx  composition: reads props {script, timing, storyboard}, sequences scenes, plays voice
```

- Rule: `kit/` and `scenes/` import colours/sizes only from `theme/`. A lint check fails on raw hex colours outside `theme/`.
- Scene transition: paper slide left, 12 frames, starting 10 frames before the next scene's first phrase.
- The theme sample's look (sizes, halo, dot grid, live-link double line with flowing dots) is the reference.

### Render (`packages/render`)

- `pnpm render episodes/<id>`: validates files, bundles the studio once with the episode folder as `publicDir` (so `voice.wav` is a static file), renders the `Episode` composition with the episode JSON as input props, writes `video.mp4` atomically.
- Idempotent: writes `render.json` with a hash of inputs (script, storyboard, timing, voice, studio version); skips if unchanged unless `--force`.
- Follows the existing package layers: cli → use-case → Remotion adapter behind a `Renderer` port; tests use a fake renderer.

### QA contact sheet (`packages/qa`)

- `pnpm qa sheet episodes/<id>` → `qa/sheet.png`: one frame every 2 s from `video.mp4`, in a grid, via ffmpeg (adapter behind a port).

### First episode

- `docs/research/whatsapp-message-delivery.md`: facts with source links (official WhatsApp docs/FAQ, WhatsApp encryption whitepaper, reputable engineering write-ups). Claims we can't source are left out.
- Story outline (~60 s, 8–10 phrases): hook (hit Send) → live connection → message to server (✓) → friend online: delivered (✓✓) → friend offline: server holds it, push notification wakes the phone → read (blue ✓✓) → end-to-end encryption: server can't read it (locked envelope) → recap → teaser for the next episode.
- Folder: `episodes/2026-12-07-whatsapp-message/`. The sample folder and the scratchpad spike are deleted once the real episode renders.

## Testing

- Unit: storyboard schema (phrase coverage, ids, highlight substring), timeline, beat resolution, slot layout.
- Integration: render use-case with a fake renderer; qa sheet with a fake ffmpeg runner.
- Visual: `qa sheet` reviewed before calling the episode done; one still per scene checked against the kit.
- `pnpm verify` stays green (studio included in lint/typecheck/tests/knip).

## Left to the builder

Exact pixel sizes per kit element, spring settings, stagger timings, caption line-breaking, packet travel easing, recap animation details — as long as they follow the tokens, the kit sheet and the motion rules.
