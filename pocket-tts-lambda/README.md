# Pocket TTS Lambda (Secret-Gated)

Shared CPU-only `arm64` AWS Lambda container for Kyutai's Pocket TTS (zero-shot voice cloning). Built directly in **AWS CodeBuild** (`arm1.small`, 100 free minutes/month) — no local Docker and no GitHub Actions required.

## One-Time Setup
1. Accept the license on `kyutai/pocket-tts` and create a free Hugging Face Read token.
2. Store the token in SSM Parameter Store as a `SecureString` at `/pocket-tts/hf-token` (never committed to git or stored in Lambda env).
3. Create an ECR repo (with a lifecycle policy keeping the latest 2 images) and a CodeBuild project using `arm1.small` + `privileged-mode` + `buildspec.yml`.

## Lambda Configuration
- Architecture: `arm64`
- Memory: `3008`–`4096` MB
- Timeout: `120` s
- Function URL: Auth `NONE` (enforced via `x-api-key` header in `app.py`)
- Env var: `TTS_API_SECRET` (random strong secret shared by callers)

## Calling It

```bash
curl -X POST "$TTS_URL" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $TTS_API_SECRET" \
  -d '{"text":"Hello from Pocket TTS!","voice":"alba"}'
```

To clone your own voice per request without committing audio to git, pass `voice_prompt_b64` (base64 of a 5–10s 24 kHz mono WAV) or `voice_prompt_url` (e.g. a presigned S3 URL).
