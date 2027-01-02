import base64
import hmac
import io
import json
import os
import tempfile
import urllib.request

import numpy as np
import scipy.io.wavfile as wavfile
import torch

# Disable oneDNN / mkldnn JIT on Lambda arm64 Firecracker microVMs where
# MIDR_EL1 sysfs isn't exposed and Xbyak_aarch64 throws "label is redefined".
torch.backends.mkldnn.enabled = False
torch.set_num_threads(1)
torch.jit.optimized_execution(False)

from pocket_tts import TTSModel

API_SECRET = os.environ.get("TTS_API_SECRET", "")
MAX_TEXT_CHARS = int(os.environ.get("MAX_TEXT_CHARS", "1200"))
DEFAULT_VOICE = os.environ.get("DEFAULT_VOICE", "alba")
BAKED_VOICE_PATH = "/var/task/voices/me.wav"

_model = None
_voice_cache = {}


def _get_model():
    global _model
    if _model is None:
        _model = TTSModel.load_model()
    return _model


def _resp(status: int, body: dict):
    return {
        "statusCode": status,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body),
    }


def _check_auth(event: dict) -> bool:
    if not API_SECRET:
        return False
    headers = {k.lower(): v for k, v in (event.get("headers") or {}).items()}
    provided = headers.get("x-api-key", "")
    return bool(provided) and hmac.compare_digest(provided, API_SECRET)


def _load_voice_state(model, body: dict):
    prompt_b64 = body.get("voice_prompt_b64")
    prompt_url = body.get("voice_prompt_url")
    voice = (body.get("voice") or DEFAULT_VOICE).strip()

    if prompt_b64:
        raw = base64.b64decode(prompt_b64)
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tmp:
            tmp.write(raw)
            tmp.flush()
            return model.get_state_for_audio_prompt(tmp.name)

    if prompt_url:
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tmp:
            urllib.request.urlretrieve(prompt_url, tmp.name)
            return model.get_state_for_audio_prompt(tmp.name)

    if voice == "me" and os.path.exists(BAKED_VOICE_PATH):
        if "me" not in _voice_cache:
            _voice_cache["me"] = model.get_state_for_audio_prompt(BAKED_VOICE_PATH)
        return _voice_cache["me"]

    if voice not in _voice_cache:
        _voice_cache[voice] = model.get_state_for_audio_prompt(voice)
    return _voice_cache[voice]


def handler(event, context):
    if not API_SECRET:
        return _resp(500, {"error": "Server misconfigured: TTS_API_SECRET missing"})

    if not _check_auth(event):
        return _resp(401, {"error": "Unauthorized"})

    raw_body = event.get("body") or "{}"
    if event.get("isBase64Encoded"):
        raw_body = base64.b64decode(raw_body).decode("utf-8")

    try:
        body = json.loads(raw_body)
    except json.JSONDecodeError:
        return _resp(400, {"error": "Invalid JSON body"})

    text = (body.get("text") or "").strip()
    if not text:
        return _resp(400, {"error": "Missing 'text' field"})
    if len(text) > MAX_TEXT_CHARS:
        return _resp(400, {"error": f"Text exceeds {MAX_TEXT_CHARS} chars"})

    model = _get_model()
    voice_state = _load_voice_state(model, body)
    audio = model.generate_audio(voice_state, text)
    samples = audio.numpy()

    pcm = np.clip(samples, -1.0, 1.0)
    pcm16 = (pcm * 32767.0).astype(np.int16)

    buf = io.BytesIO()
    wavfile.write(buf, model.sample_rate, pcm16)
    wav_bytes = buf.getvalue()
    duration_ms = int(round((len(pcm16) / model.sample_rate) * 1000))

    return _resp(
        200,
        {
            "audio_b64": base64.b64encode(wav_bytes).decode("ascii"),
            "sample_rate": int(model.sample_rate),
            "duration_ms": duration_ms,
            "format": "wav",
        },
    )
