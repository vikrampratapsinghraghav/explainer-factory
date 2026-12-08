# Circuit theme and icon kit — design

- **Date:** 2026-12-08 · **Branch:** `feat/theme-explore`
- **Mockups:** directions (Blueprint / Circuit / Iso Lab), icon kit sheet, faces vs no faces — shown to the owner in the session; source in `apps/studio/src/explore/` (scratch, deleted before commit).

## Intent

The owner does not like Clean Paper for the tech page and wants an "engineering / techy" look. The page is @techsimply.explained: tech explained simply for non-technical viewers, as 9:16 Reels. The video must say "tech" at a glance, stand out in the feed, and stay easy to follow. Upcoming topics need ~15 more icons.

## Goals

- Replace Clean Paper with **Circuit**: dark screen, faint circuit traces, glowing accent edges, Space Grotesk + JetBrains Mono.
- Redraw the 12 node kinds and add 15 new ones in the same style, all on the KitSheet.
- Keep the "characters" idea as **glowing LED eyes** that act out each node's state.
- Restyle every on-screen part: background, header, caption, nodes, phones/chat, connectors, packets, groups, hook, recap, brand assets.
- Before/after render of the WhatsApp episode.

## Non-goals

- No per-page theme switching yet (one theme, as CLAUDE.md says). Other niches get their own theme later on the same engine.
- No change to storyboard semantics, timing, voice or captions sync. Only `NODE_KINDS` grows.
- No camera moves or scene transitions beyond what exists (follow-up).

## Anti-goals

- Gloomy or hard to read: text must stay large and high contrast; dark ≠ dim.
- "Hacker movie" noise (matrix rain, glitch) that distracts from the explanation.
- Raw colours outside `theme/` (lint forbids it).

## Approaches considered

1. **Replace Clean Paper with Circuit (picked).** One theme, semantic tokens, every component restyled. Matches "one fixed theme"; least moving parts.
2. **Theme switch per page now.** Tokens become a theme object chosen per episode. Useful once a second page exists; extra work and tests now for no current user.
3. **Only new icons in Circuit.** Mixed looks; rejected.

## Decided with the owner

- Direction 2 · **Circuit (dark)** over Blueprint and Iso Lab.
- The icon set as mocked: 12 redrawn + 15 new.
- **Glowing eyes** on icons that have a screen or body.

## Design

### Tokens (`apps/studio/src/theme/tokens.ts`)
Semantic colour names replace paper/ink names:
`bg #0A0F1A`, `panel #131B2B`, `edge #2A3854`, `text #E8EEF8`, `subtle #7F8BA3`, `live #19E6A1` (green: active, secure, mine), `info #3BA3FF` (blue: devices, data, read ticks), `warn #FFC83D` (yellow: traffic, alerts), `danger #FF4D6D` (red: error, broken), `ai #A78BFA` (violet: speed, AI), `trace #1C2A44`, `dot` (info at low alpha). Plus `glow` sizes (blur px) and `stroke` (5). Zones and slot grid stay.

### Fonts (`theme/fonts.ts`)
`headFont` Space Grotesk 500/600/700 (titles, captions, labels in recap) and `monoFont` JetBrains Mono 500/600/700 (tag line, node labels, link labels, handle).

### Screen
- **Background:** bg + dot grid + a few static faint traces + soft vignette.
- **Progress bars:** done = text, current = live, later = edge.
- **Tag:** mono, live colour, `> topic_name 03/07` style (lower-case, spaces → `_`).
- **Title:** Space Grotesk 700, highlight word in live colour (no box).
- **Caption card:** panel, 2 px edge, 12 px live accent bar on the left, highlight in live.
- **Handle:** mono, subtle.

### Nodes (`kit/shapes.tsx`, `kit/Node.tsx`)
- Each icon: panel fill + 5 px edge in its accent colour + glow (SVG blur filter) + small LEDs that pulse with `life.pulse`.
- **Eyes** (`Eyes` component) replace `Face`: two rounded LED rectangles in the accent colour. Mood → shape: happy = normal, excited = bigger, asleep = flat dashes, worried = eyes + raised inner brows, proud = happy arcs. Blink = dashes for the blink frames (existing `idle()`).
- Eyes on: person, laptop, server, database, cache, api-gateway, push-service, lock, internet, browser, wifi-router, ai-chip, payment-terminal, tag, cloud-storage, battery. No eyes: phone (its chat is its face), load-balancer, queue, satellite, undersea-cable, card, car, map-pin, key, camera, cell-tower.
- **States:** active = soft live glow disc behind + lift; offline = desaturated, 45 % opacity, "zz" in mono; error = edge and LEDs turn danger + "!" badge; done = live tick badge; waiting = clock badge. Colour swap for error/offline is done by passing an accent override into the art function, not by string replace.
- Node labels: mono 34 px chip (panel + edge), like `whatsapp.server` in the mock but keeping the storyboard's label text as written.

### New node kinds (`packages/core/src/storyboard.ts`)
`satellite`, `undersea-cable`, `tag`, `card`, `payment-terminal`, `car`, `map-pin`, `cloud-storage`, `key`, `browser`, `camera`, `battery`, `cell-tower`, `wifi-router`, `ai-chip`. Box sizes in `nodeBox` where not 200×200 (undersea-cable, car, card wider). Schema test covers that each new kind validates.

### Phone and chat (`kit/chat.tsx`)
Phone = panel body with info edge, dark screen. Bubbles: mine = live fill with bg text, theirs = edge fill with text colour. Ticks: subtle, read = info. Typing dots in subtle.

### Connectors and packets (`kit/Connector.tsx`, `kit/geometry.ts`, `kit/Envelope.tsx`)
- Keep the existing curved geometry (no routing change) but draw as **traces**: live = live colour + glow, with 3 bright pulses running along it; request = text colour + arrowhead; reply / inactive = edge colour dashed; broken = danger + ✕. Small round "pads" at both ends.
- Packets: message = glowing envelope outline (live), encrypted = same + warn lock, data = info capsule. Same shape every time so viewers follow it.
- Link labels: mono chip, warn edge.

### Groups
Dashed edge-colour box, label as a mono chip (text on edge background).

### Hook and recap
Restyled with the new tokens only (send button = live, tap ring = live; recap ticks = live disc with bg tick; "Next:" card = panel with warn edge, "Next:" in warn).

### Brand assets (`brand/BrandAssets.tsx`)
Avatar and highlight covers redrawn in Circuit (server mascot with glowing eyes on bg). **Owner must re-export and re-upload them** if the page already uses the old ones.

### Docs
- ADR `0003-circuit-theme.md`: supersedes the theme part of 0002 (keeps data-driven scenes and "characters" idea as eyes).
- CLAUDE.md "Video rules": Clean Paper → Circuit.

## Testing

- vitest: `NODE_KINDS` includes the 15 new kinds and each parses; `eyesFor(mood, blinking)` (pure) returns the right eye shape per mood; tokens test unchanged (slots); every `NodeKind` except phone has art (type-level `Record` + a runtime test).
- Visual: KitSheet (all 27 icons + packets), KitDiagram (states + link styles), WhatsApp episode `qa sheet` before vs after.
- `pnpm verify` green.

## Left to the builder

Exact icon path details, glow strength, label sizes, and how the faint background traces are laid out — tuned by eye on the stills.
