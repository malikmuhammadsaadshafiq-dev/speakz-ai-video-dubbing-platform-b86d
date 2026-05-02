"""
Async dubbing pipeline — runs as a FastAPI BackgroundTask.
Steps: download? → extract audio → transcribe → translate → TTS → mux → done
"""
import asyncio, glob as _glob
from datetime import datetime
from sqlalchemy import select
from core.database import AsyncSessionLocal
from core.storage import get_path
from models import DubJob, JobStatus, User, UsageLog
from services.transcribe import transcribe
from services.translate import translate_segments
from services.tts import synthesize_segments
from services.mux import extract_audio, mux_video, get_duration


async def _set(job_id: str, status: JobStatus, **fields) -> None:
    async with AsyncSessionLocal() as db:
        r = await db.execute(select(DubJob).where(DubJob.id == job_id))
        job = r.scalar_one_or_none()
        if not job:
            return
        job.status = status
        for k, v in fields.items():
            setattr(job, k, v)
        if status == JobStatus.DONE:
            job.completed_at = datetime.utcnow()
        await db.commit()


async def run_pipeline(job_id: str, file_path: str | None, url: str | None) -> None:
    # Fetch immutable job config upfront
    async with AsyncSessionLocal() as db:
        r = await db.execute(select(DubJob).where(DubJob.id == job_id))
        job = r.scalar_one()
        user_id = job.user_id
        target_lang = job.target_language
        voice_style = job.voice_style

    try:
        if url and not file_path:
            file_path = await _download(url, job_id)

        await _set(job_id, JobStatus.EXTRACTING)
        audio_path = await extract_audio(file_path, job_id)
        duration = await get_duration(file_path)

        await _set(job_id, JobStatus.TRANSCRIBING, duration_sec=duration)
        segments, transcript_path = await transcribe(audio_path, job_id)

        await _set(job_id, JobStatus.TRANSLATING, transcript_path=transcript_path)
        translated, translated_path = await translate_segments(segments, target_lang, job_id)

        await _set(job_id, JobStatus.SYNTHESIZING, translated_path=translated_path)
        dubbed_audio = await synthesize_segments(translated, job_id, voice_style)

        await _set(job_id, JobStatus.MUXING, dubbed_audio_path=dubbed_audio)
        output_path = await mux_video(file_path, dubbed_audio, job_id)

        await _set(job_id, JobStatus.DONE, output_video_path=output_path)

        # Record usage
        async with AsyncSessionLocal() as db:
            mins = duration / 60
            db.add(UsageLog(user_id=user_id, job_id=job_id, minutes_consumed=mins))
            u = (await db.execute(select(User).where(User.id == user_id))).scalar_one()
            u.minutes_used = (u.minutes_used or 0) + mins
            await db.commit()

    except Exception as exc:
        await _set(job_id, JobStatus.ERROR, error=str(exc)[:500])


async def _download(url: str, job_id: str) -> str:
    """Download a video from URL using yt-dlp."""
    out_tmpl = get_path("uploads", job_id, ".%(ext)s")
    proc = await asyncio.create_subprocess_exec(
        "yt-dlp", "-o", out_tmpl, "--no-playlist", "--no-progress", url,
        stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
    )
    await proc.communicate()
    # Resolve the actual filename yt-dlp chose
    matches = _glob.glob(get_path("uploads", job_id, ".*"))
    if not matches:
        raise RuntimeError(f"yt-dlp produced no output for {url}")
    return matches[0]
