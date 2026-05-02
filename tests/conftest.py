import pytest
import asyncio
from datetime import timedelta
import jwt
import os
from unittest.mock import AsyncMock, MagicMock


# JWT Configuration
JWT_SECRET = os.getenv("JWT_SECRET", "test-secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24


@pytest.fixture(scope="session")
def event_loop():
    """Create event loop for async tests."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
def valid_jwt_token():
    """Generate a valid JWT token for testing."""
    payload = {
        "sub": "test-user@example.com",
        "exp": jwt.datetime.datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


@pytest.fixture
def expired_jwt_token():
    """Generate an expired JWT token."""
    payload = {
        "sub": "test-user@example.com",
        "exp": jwt.datetime.datetime.utcnow() - timedelta(hours=1)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


@pytest.fixture
def auth_headers(valid_jwt_token):
    """Return authorization headers with valid token."""
    return {"Authorization": f"Bearer {valid_jwt_token}"}


@pytest.fixture
def sample_video_bytes():
    """Return minimal MP4 file bytes for testing."""
    # Minimal but valid MP4 structure
    return (
        b"\x00\x00\x00\x20ftypisom\x00\x00\x00\x00isomiso2"
        b"\x00\x00\x00\x00mdat"
        + b"\x00" * 100
    )


@pytest.fixture
def sample_audio_bytes():
    """Return minimal WAV file bytes for testing."""
    return b"RIFF" + b"\x00" * 4 + b"WAVE" + b"\x00" * 100


@pytest.fixture
def sample_segments():
    """Return sample transcribed segments."""
    return [
        {
            "id": "seg_1",
            "start": 0.0,
            "end": 2.5,
            "text": "Hello, welcome to this video."
        },
        {
            "id": "seg_2",
            "start": 2.5,
            "end": 5.0,
            "text": "Today we will discuss important topics."
        },
        {
            "id": "seg_3",
            "start": 5.0,
            "end": 7.5,
            "text": "Let's get started."
        },
        {
            "id": "seg_4",
            "start": 7.5,
            "end": 10.0,
            "text": "First point to consider."
        },
    ]


@pytest.fixture
def mock_job_data():
    """Return mock job data."""
    return {
        "job_id": "job_test_123",
        "user_email": "test-user@example.com",
        "status": "queued",
        "source_language": "en",
        "target_languages": ["es", "fr"],
        "video_url": "s3://bucket/videos/test.mp4",
        "video_duration": 30.0,
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-01-01T00:00:01Z"
    }


@pytest.fixture
def mock_plan_data():
    """Return mock subscription plan data."""
    return {
        "user_email": "test-user@example.com",
        "plan": "pro",
        "monthly_minutes": 120,
        "used_minutes": 45,
        "reset_date": "2024-02-01T00:00:00Z"
    }


@pytest.fixture
def mock_transcription_result():
    """Return mock Whisper transcription result."""
    return {
        "text": "Hello welcome to this video. Today we will discuss important topics.",
        "segments": [
            {
                "id": 0,
                "seek": 0,
                "start": 0.0,
                "end": 2.5,
                "text": "Hello welcome to this video.",
                "tokens": [50258, 2425],
                "temperature": 0.0,
                "avg_logprob": -0.5,
                "compression_ratio": 1.2,
                "no_speech_prob": 0.001
            },
            {
                "id": 1,
                "seek": 0,
                "start": 2.5,
                "end": 5.0,
                "text": "Today we will discuss important topics.",
                "tokens": [2406, 321],
                "temperature": 0.0,
                "avg_logprob": -0.45,
                "compression_ratio": 1.15,
                "no_speech_prob": 0.002
            }
        ],
        "language": "en"
    }


@pytest.fixture
def mock_translation_result():
    """Return mock NIM translation result."""
    return [
        {
            "start": 0.0,
            "end": 2.5,
            "text": "Hola, bienvenido a este video."
        },
        {
            "start": 2.5,
            "end": 5.0,
            "text": "Hoy discutiremos temas importantes."
        }
    ]


@pytest.fixture
def mock_synthesis_result():
    """Return mock TTS synthesis result (audio bytes)."""
    return b"audio_data_binary_content"


@pytest.fixture
def mock_mux_output():
    """Return mock mux operation result."""
    return "s3://bucket/outputs/job_test_123_es.mp4"


@pytest.fixture(autouse=True)
def reset_mocks(mocker):
    """Reset all mocks before each test."""
    yield
    mocker.resetall()


# Database fixtures
@pytest.fixture
async def mock_db_session(mocker):
    """Return a mock async SQLAlchemy session."""
    session = AsyncMock()
    session.execute = AsyncMock()
    session.add = MagicMock()
    session.commit = AsyncMock()
    session.rollback = AsyncMock()
    session.close = AsyncMock()
    return session


@pytest.fixture
def mock_s3_client(mocker):
    """Return a mock S3 client."""
    s3 = MagicMock()
    s3.upload_file = MagicMock()
    s3.get_object = MagicMock()
    s3.head_object = MagicMock()
    return s3


@pytest.fixture
def mock_redis_client(mocker):
    """Return a mock Redis client."""
    redis = AsyncMock()
    redis.set = AsyncMock()
    redis.get = AsyncMock()
    redis.delete = AsyncMock()
    redis.expire = AsyncMock()
    return redis


# Markers for test categorization
def pytest_configure(config):
    """Register custom pytest markers."""
    config.addinivalue_line(
        "markers", "integration: mark test as integration test"
    )
    config.addinivalue_line(
        "markers", "unit: mark test as unit test"
    )
    config.addinivalue_line(
        "markers", "slow: mark test as slow running"
    )
    config.addinivalue_line(
        "markers", "auth: mark test as authentication test"
    )
    config.addinivalue_line(
        "markers", "jobs: mark test as job management test"
    )
    config.addinivalue_line(
        "markers", "pipeline: mark test as pipeline test"
    )
    config.addinivalue_line(
        "markers", "translate: mark test as translation test"
    )
    config.addinivalue_line(
        "markers", "mux: mark test as muxing test"
    )
