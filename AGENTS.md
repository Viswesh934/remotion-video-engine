# Remotion Video Engine — Agent Rules

## Identity & Scope
This is a **personal, 100% code-generated short-form video engine** built strictly for the owner's own **Shorts and Reels** (15–60s, vertical `9:16` default — no long-form right now).
- Optimize for speed from idea → script → voice → deterministic Remotion render.
- Do **not** build SaaS boilerplate, auth, multi-tenant abstractions, plugin marketplaces, or "for everybody" platform complexity.

## Hard Anti-Slop Rules
- **No AI video slop**: Every frame is deterministic React/Remotion code (SVG, CSS, Canvas, procedural motion, clean props).
- **No ElevenLabs voice slop**: Voice narration comes from our own AWS voice synthesis workflow (starting with Amazon Polly generic voices, configured via environment variables — never commit account IDs, profile names, or credentials).
- **No dark/neon vibe slop**: Never default to dark slate (`#0f172a`), cyberpunk neon, purple/indigo/cyan gradients, glowing borders, or glitch title effects unless explicitly requested for a specific one-off video.

## Reusability & Architecture
**Never dump an entire video into one giant file** (the legacy 1,200-line `FetchVsAxios.tsx` is the anti-pattern).

Target structure for all new work:
- `src/primitives/` — Low-level reusable visual building blocks (shapes, cameras, callouts, counters, SVG rigs, kinetic captions).
- `src/scenes/` — Reusable beat patterns (hook, cutaway, before/after, step-by-step, zoom-reveal, stat punch, outro).
- `src/genres/<name>/` — Self-contained genre packs (palette, typography, spacing, default aspect ratio, pacing rules, allowed scene patterns, default voice config).
- `src/voice/` — Shared audio/timestamp types and AWS TTS client helpers. Decouple voice providers from Remotion rendering.
- `src/videos/<slug>/` — One small folder per video:
  - `script.ts` (or `script.json`): Narration lines, visual beats, and genre reference.
  - `timeline.json`: Generated word/sentence timestamps from AWS TTS (cached).
  - `index.tsx`: Thin orchestrator that maps beats to reusable scenes and primitives.

Rules:
- If a visual component or motion pattern is needed twice, extract it to `src/primitives/` or `src/scenes/`.
- Keep files focused and readable. Split compositions before they grow past ~200 lines.
- Default format is **vertical `9:16` (`1080×1920`)** for Shorts & Reels; still avoid hardcoding `1080×1920` or `1920×1080` inside reusable components/scenes so other ratios (`4:5`, `1:1`, `16:9`) work later without rewrites.

## Multi-Genre First
- Adding a new video style means adding a new module under `src/genres/<name>/`, never rewriting core engine utilities or mutating another genre.
- Visuals, captions, camera pacing, and voice settings should all read from the active genre config.

## Voice & Timing
- Scene durations and visual transitions lock to **real audio timestamps**, not guessed frame counts.
- **Cost efficiency first**: All scripts must pass through preflight text filters (strip non-spoken markup/stage directions, normalize whitespace/symbols, enforce character budget) before calling Polly.
- Always cache synthesized audio + timestamps per line/hash so unchanged narration never re-calls AWS.

## Commands
- `npm run dev` — Launch Remotion Studio
- `npm run lint` — Run ESLint and TypeScript type-check
- `npx remotion render src/index.ts <CompositionId> out/<CompositionId>.mp4` — Render a composition
