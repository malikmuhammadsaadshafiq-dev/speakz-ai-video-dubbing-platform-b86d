import asyncio, json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sse_starlette.sse import EventSourceResponse
from models import User, DubJob, JobStatus
from core.database import get_db, AsyncSessionLocal
from core.auth import get_current_user
from core.storage import save_upload, file_response
from services.dub_pipeline import run_pipeline

router = APIRouter()
PLAN_LIMITS = {"free": 30, "pro": 300, "enterprise": 3000}


def _j(job: DubJob) -> dict:
    return {
        "id": job.id, "user_id": job.user_id, "source_url": job.source_url,
        "source_filename": job.source_filename, "target_language": job.target_language,
        "voice_style": job.voice_style, "status": job.status.value,
        "duration_sec": job.duration_sec, "error": job.error,
        "created_at": job.created_at.isoformat() if job.created_at else None,
        "completed_at": job.completed_at.isoformat() if job.completed_at else None,
    }


@router.post("/upload")
async def upload_job(
    bg: BackgroundTasks, file: UploadFile = File(...),
    target_lang: str = Form(...), voice_style: str = Form("neutral"),
    user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db),
):
    if user.minutes_used >= PLAN_LIMITS.get(user.plan.value, 30):
        raise HTTPException(402, "Minute limit reached — upgrade your plan")
    job = DubJob(user_id=user.id, target_language=target_lang,
                 voice_style=voice_style, source_filename=file.filename)
    db.add(job); await db.commit(); await db.refresh(job)
    path = await save_upload(file, job.id)
    bg.add_task(run_pipeline, job.id, path, None)
    return _j(job)


class FromUrlRequest(BaseModel):
    url: str
    target_lang: str
    voice_style: str = "neutral"


@router.post("/from-url")
async def from_url(
    req: FromUrlRequest, bg: BackgroundTasks,
    user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db),
):
    if user.minutes_used >= PLAN_LIMITS.get(user.plan.value, 30):
        raise HTTPException(402, "Minute limit reached — upgrade your plan")
    job = DubJob(user_id=user.id, target_language=req.target_lang,
                 voice_style=req.voice_style, source_url=req.url)
    db.add(job); await db.commit(); await db.refresh(job)
    bg.add_task(run_pipeline, job.id, None, req.url)
    return _j(job)


@router.get("")
async def list_jobs(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(DubJob).where(DubJob.user_id == user.id)
                         .order_by(DubJob.created_at.desc()))
    return [_j(j) for j in r.scalars().all()]


@router.get("/{job_id}")
async def get_job(job_id: str, user: User = Depends(get_current_user),
                  db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(DubJob).where(DubJob.id == job_id, DubJob.user_id == user.id))
    job = r.scalar_one_or_none()
    if not job:
        raise HTTPException(404, "Job not found")
    return _j(job)


@router.get("/{job_id}/stream")
async def stream_job(job_id: str, user: User = Depends(get_current_user)):
    """SSE endpoint — polls job status every 3 s until DONE or ERROR."""
    async def _gen():
        for _ in range(120):  # max 6 min
            async with AsyncSessionLocal() as db:
                r = await db.execute(
                    select(DubJob).where(DubJob.id == job_id, DubJob.user_id == user.id))
                job = r.scalar_one_or_none()
            if not job:
                break
            yield {"data": json.dumps({"status": job.status.value, "error": job.error})}
            if job.status in (JobStatus.DONE, JobStatus.ERROR):
                break
            await asyncio.sleep(3)
    return EventSourceResponse(_gen())


@router.get("/{job_id}/download")
async def download_job(job_id: str, user: User = Depends(get_current_user),
                       db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(DubJob).where(DubJob.id == job_id, DubJob.user_id == user.id))
    job = r.scalar_one_or_none()
    if not job or not job.output_video_path:
        raise HTTPException(404, "Output not ready yet")
    return file_response(job.output_video_path, f"dubbed_{job.id}.mp4")


@router.delete("/{job_id}")
async def delete_job(job_id: str, user: User = Depends(get_current_user),
                     db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(DubJob).where(DubJob.id == job_id, DubJob.user_id == user.id))
    job = r.scalar_one_or_none()
    if not job:
        raise HTTPException(404, "Job not found")
    await db.delete(job); await db.commit()
    return {"deleted": True, "job_id": job_id}
