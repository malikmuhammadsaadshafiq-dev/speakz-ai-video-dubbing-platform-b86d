from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import DeclarativeBase, relationship
from datetime import datetime
from enum import Enum
import uuid


class Base(DeclarativeBase):
    pass


class Plan(str, Enum):
    FREE = "free"
    PRO = "pro"
    ENTERPRISE = "enterprise"


class JobStatus(str, Enum):
    QUEUED = "queued"
    EXTRACTING = "extracting"
    TRANSCRIBING = "transcribing"
    TRANSLATING = "translating"
    SYNTHESIZING = "synthesizing"
    MUXING = "muxing"
    DONE = "done"
    ERROR = "error"


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_token = Column(String, nullable=True)
    plan = Column(SAEnum(Plan), default=Plan.FREE)
    minutes_used = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    jobs = relationship("DubJob", back_populates="user")


class DubJob(Base):
    __tablename__ = "dub_jobs"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    source_url = Column(String, nullable=True)
    source_filename = Column(String, nullable=True)
    target_language = Column(String, nullable=False)
    voice_style = Column(String, default="neutral")
    status = Column(SAEnum(JobStatus), default=JobStatus.QUEUED)
    transcript_path = Column(String, nullable=True)
    translated_path = Column(String, nullable=True)
    dubbed_audio_path = Column(String, nullable=True)
    output_video_path = Column(String, nullable=True)
    duration_sec = Column(Float, nullable=True)
    error = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    user = relationship("User", back_populates="jobs")


class UsageLog(Base):
    __tablename__ = "usage_logs"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    job_id = Column(String, ForeignKey("dub_jobs.id"), nullable=False)
    minutes_consumed = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
