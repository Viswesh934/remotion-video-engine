---
name: new-genre
description: >-
  Defines a new self-contained visual genre pack under src/genres/<name>/ with
  its own palette, typography, aspect ratio, pacing rules, and default voice
  settings. Use when the user asks to introduce a new video style, format, or
  genre (e.g., Zack D. Films-style explainer, technical diagram, editorial story).
---

# Create a New Genre Pack

A genre is a composable style bundle that lets the engine produce distinct video styles without hacking core utilities or duplicating components.

## Steps

1. **Create `src/genres/<name>/`**
   - Keep each genre self-contained (e.g., `index.ts` exporting the typed genre config).
   - Do not modify existing genres to accommodate the new one.

2. **Define the core contract**
   - **Identity**: `id`, `name`, short description.
   - **Format defaults**: `width`, `height`, `fps`, safe margins (works across `9:16`, `4:5`, `1:1`, `16:9`).
   - **Visual system**: Background, surface, ink/foreground, primary/secondary/signal accents, borders, shadows.
     - Avoid dark-slate (`#0f172a`), neon cyberpunk, purple/indigo/cyan gradients, glows, and glitch defaults unless explicitly requested.
   - **Typography**: Heading, body, and mono fonts, scale ratios, weights, caption styling.
   - **Pacing**: Target beat length, transition style/duration, camera motion defaults.
   - **Voice defaults**: AWS voice synthesizer provider, voice ID, speaking rate, and style hints.

3. **Register & verify**
   - Export the genre from `src/genres/index.ts`.
   - Run `npm run lint` to verify strict TypeScript compliance.
