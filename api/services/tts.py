import os
from core.storage import get_path


async def synthesize_segments(
    segments: list[dict],
    job_id: str,
    voice_style: str = "neutral",
) -> str:
    """
    Synthesise dubbed audio from translated segments.
    Uses ElevenLabs if ELEVENLABS_API_KEY is set, otherwise Coqui XTTS-v2.
    Falls back to a silent WAV stub if neither library is available.
    Returns path to the output WAV file.
    """
    out_path = get_path("audio", job_id, "_dubbed.wav")
    full_text = " ".join(s["text"] for s in segments)

    if os.getenv("ELEVENLABS_API_KEY"):
        return await _elevenlabs(full_text, out_path)
    return await _coqui(full_text, out_path)


async def _elevenlabs(text: str, out_path: str) -> str:
    import httpx
    api_key = os.getenv("ELEVENLABS_API_KEY", "")
    voice_id = os.getenv("ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8ikWAM")
    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
            headers={"xi-api-key": api_key, "Content-Type": "application/json"},
            json={"text": text, "model_id": "eleven_multilingual_v2"},
        )
        resp.raise_for_status()
        with open(out_path, "wb") as f:
            f.write(resp.content)
    return out_path


async def _coqui(text: str, out_path: str) -> str:
    try:
        from TTS.api import TTS
        tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2")
        tts.tts_to_file(text=text, file_path=out_path)
    except ImportError:
        _write_silent_wav(out_path)
    return out_path


def _write_silent_wav(path: str, seconds: int = 5) -> None:
    """Write a short silent WAV so the pipeline can continue end-to-end."""
    import wave, struct
    samples = [0] * (22050 * seconds)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(22050)
        wf.writeframes(struct.pack(f"<{len(samples)}h", *samples))
