# 0002. Clean Paper theme and data-driven scenes

- **Status:** Accepted; theme superseded by [0003](0003-circuit-theme.md)
- **Date:** 2026-12-07

## Context

The channel makes easy English system-design explainers as Instagram Reels (9:16, ~45–60 s). Every video must look like the same channel, and a future tool must turn an idea into a video without new code.

## Options considered

1. **Remotion + reusable data-driven scenes** — exact diagrams, synced captions, versionable; needs an up-front kit.
2. **One-off Remotion scenes per video** — fast once; every topic restarts from zero.
3. **AI-generated video** — slick, but garbles labels and arrows and can't follow exact timing.

## Decision

Option 1 with one fixed theme, **Clean Paper** (paper + dot grid, ink outlines, flat colours, Nunito), chosen by the owner from mockups and a sample video (`docs/reference/theme-sample.mp4`). Episodes are JSON: the script and a storyboard of hook / diagram / recap scenes with nodes, links, groups and beats timed to the voice.

## Consequences

- Easier: new topics are JSON only; the look stays consistent; motion is always in sync with the voice.
- Harder: a new kind of visual needs a deliberate kit or scene addition.
- Watch: slot grid density (more than ~4 nodes per scene gets crowded); Piper voice quality vs paid voices.

## Update 2026-12-08

The owner found flat icons lifeless and chose the "Characters" treatment: icons get faces that act out their state, plus small idle motion (bob, blink, lights). Phones stay face-less because they show the chat content.
