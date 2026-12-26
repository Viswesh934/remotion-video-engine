---
name: aws-voice
description: >-
  Synthesizes cost-efficient voice narration and word-level timestamps via AWS
  (starting with Amazon Polly generic voices, extensible to custom voices later),
  running preflight script filters and local caching before any API call. Use
  when setting up, testing, configuring, or running voice synthesis / TTS.
---

# AWS Voice Synthesis

Never use ElevenLabs. All narration flows through our own AWS voice pipeline so audio and frame-accurate timing stay deterministic and cost-efficient.

## Configuration (No Hardcoded Account Info)
- Never commit AWS profile names, account IDs, SSO URLs, or credentials to repo files or skills.
- Read configuration from environment variables (e.g., `AWS_PROFILE`, `AWS_REGION`, `POLLY_VOICE_ID`, `POLLY_ENGINE`).
- Start with **generic Amazon Polly voices** to validate the end-to-end audio + timestamp pipeline; swap in custom voices later behind the same provider interface.

## Cost-Efficiency & Preflight Filter Rules
Every script **must** pass through deterministic filters before calling Polly:
1. **Strip non-spoken content**: Remove visual directions, markdown formatting, URLs, comments, and duplicate whitespace.
2. **Normalize speech text**: Clean symbols/abbreviations that waste characters or read awkwardly in TTS.
3. **Deduplicate & chunk smartly**: Skip empty lines and reuse identical cached lines across beats/videos.
4. **Budget & dry-run check**: Count total characters and estimate cost before sending; support a dry-run mode to inspect the filtered text that will actually be billed.
5. **No extras**: Request only the outputs we use (audio + speech marks/timestamps) — no redundant re-renders or speculative variants.

## Pipeline Rules
1. **Always emit audio + timestamps together**: Produce the audio file and a `timeline.json` with word/sentence offsets in milliseconds (and/or frame indices at the video's FPS).
2. **Cache by content + voice config hash**: Skip AWS calls whenever filtered text, voice ID, engine, and speaking rate match the cached manifest.
3. **Keep provider code isolated**: Live under `src/voice/` behind a minimal provider interface so swapping Polly generic → custom voice requires zero changes to compositions.
4. **Verify output**: Confirm filtered text is clean, audio file is non-empty, timestamps are monotonically increasing, and frame duration covers the final spoken word plus tail padding.
