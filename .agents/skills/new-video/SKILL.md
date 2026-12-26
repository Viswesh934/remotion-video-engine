---
name: new-video
description: >-
  Scaffolds and builds a new code-generated video under src/videos/<slug>/ using
  a reusable genre pack, cached AWS voice synthesis with word-level timestamps,
  and composable scenes/primitives. Use when the user asks to create, draft,
  or build a new video or composition.
---

# Create a New Video

Follow this workflow to ship a new video without creating monolithic single-file compositions.

## Steps

1. **Confirm the brief**
   - Slug (`src/videos/<slug>/`)
   - Genre (`src/genres/<genre>/`) — create one first with the `new-genre` skill if it does not exist.
   - Format defaults to **Shorts / Reels (`9:16`, `1080×1920`, 15–60s)**. Only override aspect ratio if explicitly asked.
   - Core hook (first 1–2s) and visual payoff.

2. **Write the beat script (`src/videos/<slug>/script.ts` or `script.json`)**
   - Break the video into tight, spoken beats (1–3 seconds per visual beat for short explainers).
   - Keep narration crisp and visual-first (write what the viewer *sees* happening alongside what is said).

3. **Generate or reuse voice + timestamps**
   - Use the `aws-voice` skill to filter the script, verify character count, synthesize narration via AWS (using env-configured credentials), and write cached audio + `timeline.json` into `src/videos/<slug>/`.
   - Derive scene start frames and durations from `timeline.json` — never hardcode guessed durations.

4. **Compose thinly (`src/videos/<slug>/index.tsx`)**
   - Reuse existing modules from `src/scenes/` and `src/primitives/`.
   - If a beat needs a new visual component that could be reused in future videos, create it in `src/primitives/` or `src/scenes/` first (following the `scene-craft` skill).
   - Register the composition in `src/Root.tsx` using the genre/video dimensions and computed frame count.

5. **Verify**
   - Run `npm run lint` to confirm zero ESLint or TypeScript errors.
   - Preview or render a quick test frame/clip before declaring done.
