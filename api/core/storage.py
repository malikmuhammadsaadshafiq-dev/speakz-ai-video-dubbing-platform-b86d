import os, aiofiles
from pathlib import Path
from fastapi import UploadFile
from fastapi.responses import FileResponse

STORAGE_DIR = Path(os.getenv("STORAGE_DIR", "./storage"))
_SUBDIRS = ["uploads", "audio", "transcripts", "translated", "output"]


def _ensure_dirs() -> None:
    for sub in _SUBDIRS:
        (STORAGE_DIR / sub).mkdir(parents=True, exist_ok=True)


async def save_upload(file: UploadFile, job_id: str) -> str:
    """Persist an uploaded file and return its path."""
    _ensure_dirs()
    ext = Path(file.filename or "upload").suffix or ".bin"
    path = STORAGE_DIR / "uploads" / f"{job_id}{ext}"
    async with aiofiles.open(path, "wb") as f:
        content = await file.read()
        await f.write(content)
    return str(path)


def get_path(subdir: str, job_id: str, ext: str) -> str:
    """Return a deterministic storage path for a pipeline artifact."""
    _ensure_dirs()
    return str(STORAGE_DIR / subdir / f"{job_id}{ext}")


def file_response(path: str, filename: str) -> FileResponse:
    """Return a FileResponse or raise 404."""
    if not os.path.exists(path):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(path, filename=filename, media_type="application/octet-stream")
