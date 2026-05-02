from openai import AsyncOpenAI
import os, asyncio

_client = AsyncOpenAI(
    api_key=os.getenv("NVIDIA_API_KEY", ""),
    base_url=os.getenv("NVIDIA_BASE_URL", "https://integrate.api.nvidia.com/v1"),
    timeout=300.0,  # 5-min hard timeout — NIM can stall silently
)

MODEL = os.getenv("NVIDIA_MODEL", "mistralai/mistral-7b-instruct-v0.3")


async def complete_text(system: str, user: str) -> str:
    """
    Single-turn completion via NVIDIA NIM.
    Retries once after 60 s on timeout.
    NOTE: Never pass tool_choice="required" — kimi-k2 hangs indefinitely.
    """
    for attempt in range(2):
        try:
            resp = await _client.chat.completions.create(
                model=MODEL,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                max_tokens=4096,
            )
            return resp.choices[0].message.content or ""
        except Exception as exc:
            if attempt == 0:
                await asyncio.sleep(60)
            else:
                raise RuntimeError(f"LLM call failed after retry: {exc}") from exc
    return ""
