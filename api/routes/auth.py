import hashlib, secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from models import User, Plan
from core.database import get_db
from core.auth import create_token, get_current_user

router = APIRouter()

PLAN_LIMITS: dict[str, int] = {"free": 30, "pro": 300, "enterprise": 3000}


class MagicLinkRequest(BaseModel):
    email: str


class VerifyRequest(BaseModel):
    token: str


@router.post("/magic-link")
async def magic_link(req: MagicLinkRequest, db: AsyncSession = Depends(get_db)):
    """Send (stub: print) a one-time login token for the given email."""
    result = await db.execute(select(User).where(User.email == req.email))
    user = result.scalar_one_or_none()
    if not user:
        user = User(email=req.email)
        db.add(user)
    raw = secrets.token_urlsafe(32)
    user.hashed_token = hashlib.sha256(raw.encode()).hexdigest()
    await db.commit()
    # MVP stub — real impl would send email
    print(f"[MAGIC-LINK] email={req.email}  token={raw}")
    return {"message": "Magic link sent to your email.", "dev_token": raw}


@router.post("/verify")
async def verify(req: VerifyRequest, db: AsyncSession = Depends(get_db)):
    """Exchange a magic-link token for a JWT."""
    hashed = hashlib.sha256(req.token.encode()).hexdigest()
    result = await db.execute(select(User).where(User.hashed_token == hashed))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user.hashed_token = None
    await db.commit()
    return {"access_token": create_token(user.id), "token_type": "bearer"}


@router.get("/me")
async def me(user: User = Depends(get_current_user)):
    """Return current user profile + remaining minutes."""
    limit = PLAN_LIMITS.get(user.plan.value, 30)
    return {
        "id": user.id,
        "email": user.email,
        "plan": user.plan,
        "minutes_used": round(user.minutes_used, 2),
        "minutes_remaining": max(0, round(limit - user.minutes_used, 2)),
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }
