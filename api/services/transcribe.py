import json, os


async def transcribe(audio_path: str, job_id: str) -> tuple[list[dict], str]:
    """
    Transcribe audio with faster-whisper (falls back to a stub if not installed).
    Returns (segments, transcript_json_path).
    Each segment: {start: float, end: float, text: str}
    """
    try:
        from faster_whisper import WhisperModel
        model_size = os.getenv("WHISPER_MODEL", "base")
        model = WhisperModel(model_size, device="cpu", compute_type="int8")
        raw_segments, _ = model.transcribe(audio_path, beam_size=5)
        segments = [
            {"start": s.start, "end": s.end, "text": s.text.strip()}
            for s in raw_segments
        ]
    except ImportError:
        # Graceful stub — lets the rest of the pipeline still run
        segments = [
            {
                "start": 0.0,
                "end": 5.0,
                "text": "[faster-whisper not installed — transcription stub]",
            }
        ]

    out_path = _save_json(segments, job_id, "transcripts")
    return segments, out_path


def _save_json(data: list, job_id: str, subdir: str) -> str:
    from core.storage import get_path
    path = get_path(subdir, job_id, ".json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return path
