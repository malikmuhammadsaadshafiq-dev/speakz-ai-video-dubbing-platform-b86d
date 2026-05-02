import pytest
from httpx import AsyncClient
from datetime import timedelta
import jwt
from unittest.mock import AsyncMock, patch
import io


JWT_SECRET = "test-secret-key"
JWT_ALGORITHM = "HS256"


@pytest.fixture
async def client():
    """Async test client fixture."""
    from main import app
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac


@pytest.fixture
def auth_headers():
    """Generate authorization headers with valid JWT."""
    payload = {
        "sub": "test-user@example.com",
        "exp": jwt.datetime.datetime.utcnow() + timedelta(hours=1)
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
async def test_video_file():
    """Create a test video file bytes."""
    # Minimal MP4 file (5 seconds) for testing
    return b"\x00\x00\x00\x20ftypisom\x00\x00\x00\x00isomiso2" + b"\x00" * 100


@pytest.mark.asyncio
async def test_upload_video_creates_queued_job(client, auth_headers, test_video_file, mocker):
    """Test that uploading a video creates a job with status=queued."""
    mocker.patch(
        "services.storage.upload_to_s3",
        return_value="s3://bucket/videos/test.mp4"
    )
    
    response = await client.post(
        "/api/jobs/upload",
        headers=auth_headers,
        files={"file": ("test.mp4", test_video_file, "video/mp4")},
        data={"source_language": "en"}
    )
    
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "queued"
    assert data["source_language"] == "en"
    assert "job_id" in data


@pytest.mark.asyncio
async def test_upload_without_auth(client, test_video_file):
    """Test that upload without authentication returns 401."""
    response = await client.post(
        "/api/jobs/upload",
        files={"file": ("test.mp4", test_video_file, "video/mp4")},
        data={"source_language": "en"}
    )
    
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_upload_invalid_file_format(client, auth_headers):
    """Test that invalid file format is rejected."""
    response = await client.post(
        "/api/jobs/upload",
        headers=auth_headers,
        files={"file": ("test.txt", b"not a video", "text/plain")},
        data={"source_language": "en"}
    )
    
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_list_jobs_returns_user_jobs_only(client, auth_headers, mocker):
    """Test that list endpoint returns only current user's jobs."""
    mock_jobs = [
        {
            "job_id": "job1",
            "user_email": "test-user@example.com",
            "status": "queued",
            "source_language": "en",
            "created_at": "2024-01-01T00:00:00Z"
        },
        {
            "job_id": "job2",
            "user_email": "test-user@example.com",
            "status": "done",
            "source_language": "en",
            "created_at": "2024-01-02T00:00:00Z"
        }
    ]
    mocker.patch(
        "services.jobs.get_user_jobs",
        return_value=mock_jobs
    )
    
    response = await client.get("/api/jobs", headers=auth_headers)
    
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    assert all(job["user_email"] == "test-user@example.com" for job in data)


@pytest.mark.asyncio
async def test_list_jobs_empty(client, auth_headers, mocker):
    """Test that list endpoint returns empty list for new user."""
    mocker.patch("services.jobs.get_user_jobs", return_value=[])
    
    response = await client.get("/api/jobs", headers=auth_headers)
    
    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.asyncio
async def test_plan_limit_blocks_upload(client, auth_headers, test_video_file, mocker):
    """Test that user exceeding plan minutes cannot upload."""
    mocker.patch(
        "services.plans.get_user_plan",
        return_value={"plan": "starter", "monthly_minutes": 10}
    )
    mocker.patch(
        "services.plans.get_used_minutes",
        return_value=10  # Already used all minutes
    )
    
    response = await client.post(
        "/api/jobs/upload",
        headers=auth_headers,
        files={"file": ("test.mp4", test_video_file, "video/mp4")},
        data={"source_language": "en"}
    )
    
    assert response.status_code == 429
    data = response.json()
    assert "limit" in data["detail"].lower()


@pytest.mark.asyncio
async def test_plan_limit_allows_upload_within_limit(client, auth_headers, test_video_file, mocker):
    """Test that user within plan limits can upload."""
    mocker.patch(
        "services.plans.get_user_plan",
        return_value={"plan": "pro", "monthly_minutes": 120}
    )
    mocker.patch(
        "services.plans.get_used_minutes",
        return_value=60  # Only used 60 of 120 minutes
    )
    mocker.patch(
        "services.storage.upload_to_s3",
        return_value="s3://bucket/videos/test.mp4"
    )
    
    response = await client.post(
        "/api/jobs/upload",
        headers=auth_headers,
        files={"file": ("test.mp4", test_video_file, "video/mp4")},
        data={"source_language": "en"}
    )
    
    assert response.status_code == 201


@pytest.mark.asyncio
async def test_get_job_details(client, auth_headers, mocker):
    """Test retrieving job details."""
    job_data = {
        "job_id": "job123",
        "status": "done",
        "source_language": "en",
        "target_languages": ["es", "fr"],
        "video_url": "s3://bucket/videos/test.mp4",
        "created_at": "2024-01-01T00:00:00Z"
    }
    mocker.patch(
        "services.jobs.get_job",
        return_value=job_data
    )
    
    response = await client.get("/api/jobs/job123", headers=auth_headers)
    
    assert response.status_code == 200
    data = response.json()
    assert data["job_id"] == "job123"
    assert data["status"] == "done"


@pytest.mark.asyncio
async def test_delete_job(client, auth_headers, mocker):
    """Test deleting a job."""
    mocker.patch("services.jobs.delete_job", return_value=True)
    
    response = await client.delete("/api/jobs/job123", headers=auth_headers)
    
    assert response.status_code == 204
