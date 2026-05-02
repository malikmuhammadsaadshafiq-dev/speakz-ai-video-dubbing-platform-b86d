import json
from core.llm_client import complete_text


async def translate_segments(
    segments: list[dict],
    target_language: str,
    job_id: str,
) -> tuple[list[dict], str]:
    """
    Translate segment texts to target_language via NVIDIA NIM.
    Returns (translated_segments, translated_json_path).
    Preserves original start/end timestamps.
    """
    texts = [s["text"] for s in segments]
    system = (
        f"You are a professional translator. "
        f"Translate the following JSON array of strings into {target_language}. "
        f"Return ONLY a valid JSON array of translated strings — same length, same order. "
        f"No markdown, no extra text."
    )
    raw = await complete_text(system, json.dumps(texts, ensure_ascii=False))

    try:
        translated_texts: list[str] = json.loads(raw)
        if len(translated_texts) != len(texts):
            raise ValueError("Length mismatch")
    except Exception:
        # Fallback: keep originals
        translated_texts = texts

    result = [
        {"start": s["start"], "end": s["end"], "text": t}
        for s, t in zip(segments, translated_texts)
    ]
    out_path = _save_json(result, job_id)
    return result, out_path


def _save_json(data: list, job_id: str) -> str:
    import json as _json
    from core.storage import get_path
    path = get_path("translated", job_id, ".json")
    with open(path, "w", encoding="utf-8") as f:
        _json.dump(data, f, ensure_ascii=False, indent=2)
    return path
