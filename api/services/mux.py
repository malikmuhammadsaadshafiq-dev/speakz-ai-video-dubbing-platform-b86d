import asyncio
from core.storage import get_path


async def extract_audio(video_path: str, job_id: str) -> str:
    """Extract mono 16 kHz WAV from a video file using ffmpeg."""
    out = get_path("audio", job_id, ".wav")
    await _run([
        "ffmpeg", "-y", "-i", video_path,
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        out,
    ])
    return out


async def mux_video(video_path: str, dubbed_audio: str, job_id: str) -> str:
    """
    Mux dubbed audio with the original video.
    Original audio is ducked to -20 dB and mixed under the dubbed track.
    Returns path to the output MP4.
    """
    out = get_path("output", job_id, ".mp4")
    filter_complex = "[0:a]volume=-20dB[orig];[orig][1:a]amix=inputs=2:duration=longest[aout]"
    await _run([
        "ffmpeg", "-y",
        "-i", video_path,
        "-i", dubbed_audio,
        "-filter_complex", filter_complex,
        "-map", "0:v",
        "-map", "[aout]",
        "-c:v", "copy",
        "-shortest",
        out,
    ])
    return out


async def get_duration(path: str) -> float:
    """Return media duration in seconds via ffprobe."""
    proc = await asyncio.create_subprocess_exec(
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        path,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, _ = await proc.communicate()
    try:
        return float(stdout.decode().strip())
    except ValueError:
        return 0.0


async def _run(cmd: list[str]) -> None:
    proc = await asyncio.create_subprocess_exec(
        *cmd,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    _, stderr = await proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg error: {stderr.decode()[-500:]}")
