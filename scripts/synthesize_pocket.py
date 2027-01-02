"""Synthesize a video's script.json using the secret-gated Pocket TTS Lambda
and align word-level timestamps locally with faster-whisper.

Reads TTS_URL and TTS_API_SECRET from environment variables (or falls back to
pocket-tts-lambda/.env if present). Never stores credentials or account IDs.

Usage:
  python scripts/synthesize_pocket.py --video hash-encode-encrypt
  python scripts/synthesize_pocket.py --video hash-encode-encrypt --prompt path/to/voice.wav
  python scripts/synthesize_pocket.py --video hash-encode-encrypt --voice alba
"""

import argparse
import base64
import hashlib
import json
import os
import time
import urllib.request

from faster_whisper import WhisperModel

ROOT = os.getcwd()
DEFAULT_ENV_FILE = os.path.join(ROOT, "pocket-tts-lambda", ".env")
DEFAULT_PROMPT = os.path.join(ROOT, "pocket-tts-lambda", "voices", "me.wav")
CACHE_DIR = os.path.join(ROOT, ".voice-cache", "pocket")


def load_env_config() -> tuple[str, str]:
    url = os.environ.get("TTS_URL", "").strip()
    secret = os.environ.get("TTS_API_SECRET", "").strip()

    if (not url or not secret) and os.path.exists(DEFAULT_ENV_FILE):
        with open(DEFAULT_ENV_FILE, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                if k == "TTS_URL" and not url:
                    url = v.strip()
                elif k == "TTS_API_SECRET" and not secret:
                    secret = v.strip()

    if not url or not secret:
        raise RuntimeError(
            "Missing TTS_URL or TTS_API_SECRET. Set them as env vars or in pocket-tts-lambda/.env."
        )
    return url, secret


def synth_beat(
    url: str,
    secret: str,
    text: str,
    voice: str | None,
    prompt_b64: str | None,
    prompt_hash: str,
) -> bytes:
    cache_key = hashlib.sha256(
        f"{text}|{voice or ''}|{prompt_hash}".encode("utf-8")
    ).hexdigest()[:16]
    cache_path = os.path.join(CACHE_DIR, f"{cache_key}.wav")

    if os.path.exists(cache_path):
        with open(cache_path, "rb") as f:
            return f.read()

    payload: dict = {"text": text}
    if prompt_b64:
        payload["voice_prompt_b64"] = prompt_b64
    elif voice:
        payload["voice"] = voice

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-api-key": secret},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    wav_bytes = base64.b64decode(data["audio_b64"])
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(cache_path, "wb") as f:
        f.write(wav_bytes)
    return wav_bytes


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", required=True, help="Slug under src/videos/")
    parser.add_argument("--prompt", default=DEFAULT_PROMPT, help="Reference WAV for voice cloning")
    parser.add_argument("--voice", default=None, help="Built-in Pocket voice (overrides --prompt)")
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()

    url, secret = load_env_config()
    script_path = os.path.join(ROOT, "src", "videos", args.video, "script.json")
    out_audio_dir = os.path.join(ROOT, "public", "audio", args.video)
    out_timeline = os.path.join(ROOT, "src", "videos", args.video, "timeline.json")
    os.makedirs(out_audio_dir, exist_ok=True)

    with open(script_path, "r", encoding="utf-8") as f:
        script = json.load(f)

    prompt_b64 = None
    prompt_hash = ""
    if not args.voice:
        if not os.path.exists(args.prompt):
            raise FileNotFoundError(f"Voice prompt not found: {args.prompt}")
        with open(args.prompt, "rb") as f:
            raw = f.read()
        prompt_b64 = base64.b64encode(raw).decode("ascii")
        prompt_hash = hashlib.sha256(raw).hexdigest()[:12]

    print("Loading faster-whisper (base, cpu, int8)...")
    whisper = WhisperModel("base", device="cpu", compute_type="int8")

    cursor_ms = 120
    beats_out = []
    words_out = []

    for beat in script["beats"]:
        beat_id = beat["id"]
        text = beat["text"].strip()
        pause_ms = int(beat.get("pauseMs", 450))
        wav_name = f"{beat_id}.wav"
        wav_path = os.path.join(out_audio_dir, wav_name)

        t0 = time.time()
        wav_bytes = synth_beat(url, secret, text, args.voice, prompt_b64, prompt_hash)
        with open(wav_path, "wb") as f:
            f.write(wav_bytes)

        # Estimate exact WAV duration from header-aware soundfile fallback or PCM math
        import soundfile as sf

        info = sf.info(wav_path)
        dur_ms = int(round(info.duration * 1000))
        print(f"[{beat_id}] {dur_ms / 1000:.2f}s ready in {time.time() - t0:.2f}s -> {wav_name}")

        segments, _ = whisper.transcribe(wav_path, word_timestamps=True, language="en")
        for seg in segments:
            if not seg.words:
                continue
            for w in seg.words:
                token = w.word.strip()
                if not token:
                    continue
                w_start = cursor_ms + int(round(w.start * 1000))
                w_end = cursor_ms + int(round(w.end * 1000))
                if w_end <= w_start:
                    w_end = w_start + 80
                words_out.append({"word": token, "startMs": w_start, "endMs": w_end})

        beats_out.append({
            "id": beat_id,
            "text": text,
            "startMs": cursor_ms,
            "endMs": cursor_ms + dur_ms,
            "audioSrc": f"audio/{args.video}/{wav_name}",
        })
        cursor_ms += dur_ms + pause_ms

    timeline = {
        "fps": args.fps,
        "durationMs": cursor_ms + 300,
        "beats": beats_out,
        "words": words_out,
    }
    with open(out_timeline, "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)

    print(f"Done! {timeline['durationMs'] / 1000:.2f}s, {len(words_out)} words -> {out_timeline}")


if __name__ == "__main__":
    main()
