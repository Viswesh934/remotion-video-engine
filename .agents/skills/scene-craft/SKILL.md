---
name: scene-craft
description: >-
  Design and implementation standards for building reusable Remotion primitives
  and scenes in src/primitives/ and src/scenes/. Use when creating, refactoring,
  or reviewing animated visual components, scenes, captions, or camera rigs.
---

# Scene & Primitive Craft

Build **visual-first, code-generated storytelling** — not slide decks with floating cards and fade-in bullet lists.

## Design Standards
- **Show, don't label**: Prefer animated physical metaphors, cutaways, moving diagrams, zoom-ins, and kinetic focal shifts over paragraphs of text.
- **No vibe slop**: No dark-slate backgrounds, glowing borders, neon cyberpunk hues, cliché purple/blue gradients, or gratuitous glitch effects. Pull colors, fonts, and shadows from the active genre config.
- **Built for Shorts & Reels (`9:16`)**: Open with an immediate visual hook in the first 1–2 seconds, keep focal subjects centered inside vertical mobile safe zones (clear of top/bottom UI chrome and right-side buttons), and hit a meaningful visual change every 1–2.5 seconds.
- **Responsive to aspect ratio**: Size and position elements relative to composition dimensions (`useVideoConfig()`) and genre safe margins — never hardcode pixel dimensions.

## Code Standards
- **Deterministic frame math**: Drive all motion from `useCurrentFrame()` and Remotion `interpolate()` / `spring()` (no CSS transitions, `setTimeout`, or `Math.random()` without a deterministic seed).
- **Props over duplication**: Parameterize copy, colors (from genre tokens), timing offsets, and data so the scene works across videos and genres.
- **Clean boundaries**:
  - `src/primitives/` — single visual idea (camera wrapper, callout pointer, counter, SVG mechanism, caption strip).
  - `src/scenes/` — reusable narrative beat built by composing primitives.
- **Verify**: Run `npm run lint` after every change.
