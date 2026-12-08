# 0003. Circuit theme for the tech page

- **Status:** Accepted
- **Date:** 2026-12-08
- **Supersedes:** the theme part of [0002](0002-clean-paper-theme-and-data-driven-scenes.md) (data-driven scenes stay)

## Context

The owner did not like Clean Paper for @techsimply.explained and asked for an "engineering / techy" look. Viewers are non-technical, so the look must say "tech" at a glance without becoming hard to read. Upcoming topics need ~15 more icons.

## Options considered

1. **Blueprint** — white line art on a blue grid with callouts. Calm and engineered, but outline-only icons feel less alive.
2. **Circuit (dark)** — dark screen, faint circuit traces, glowing panel icons, code-style labels. Most "tech", pops in the feed, cheap to extend.
3. **Iso Lab** — light isometric 3D scene. Premium, but ~3× the drawing work per icon and small icons read poorly.

## Decision

Option 2, **Circuit**, chosen by the owner from mockups. Semantic tokens (`bg`, `panel`, `edge`, `text`, `subtle`, `live`, `info`, `warn`, `danger`, `ai`), Space Grotesk for titles and captions, JetBrains Mono for tags and labels. The "characters" idea from 0002 stays as **glowing LED eyes** that act out each node's state (`eyesFor` in `kit/life.ts`); phones and small objects have no eyes. Error and offline recolour an icon through its `tone`, not by editing colours in the art.

## Consequences

- Easier: new icons are a panel + accent edge + optional eyes; the 200×200 design space and `VIEW` crops keep sizes consistent (checked by `shapes.test.ts`).
- Harder: dark frames can feel gloomy; keep text large and accents bright.
- Brand assets (avatar, highlight covers) follow the theme; re-export and re-upload them after this change.
- Later: one theme per page (e.g. Blueprint for a science page) on the same engine.
