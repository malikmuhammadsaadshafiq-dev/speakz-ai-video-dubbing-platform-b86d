import pytest
from datetime import timedelta
import jwt
from unittest.mock import AsyncMock, patch, MagicMock


JWT_SECRET = "test-secret-key"
JWT_ALGORITHM = "HS256"


@pytest.fixture
async def client():
    """Async test client fixture."""
    from main import app
    from httpx import AsyncClient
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


@pytest.mark.asyncio
async def test_pipeline_transition_queued_to_transcribing(mocker):
    """Test job transitions from queued to transcribing."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mock_whisper = mocker.patch(
        "services.transcription.transcribe_with_whisper",
        return_value={"segments": [{"start": 0, "end": 1, "text": "Hello"}]}
    )
    
    job_data = {
        "job_id": "job123",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en"
    }
    
    await process_job(job_data)
    
    # Should start with transcribing status
    assert mock_update_status.call_count >= 1
    first_call = mock_update_status.call_args_list[0]
    assert first_call[0][0] == "job123"
    assert first_call[0][1] == "transcribing"


@pytest.mark.asyncio
async def test_pipeline_transition_transcribing_to_translating(mocker):
    """Test job transitions from transcribing to translating."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mock_whisper = mocker.patch(
        "services.transcription.transcribe_with_whisper",
        return_value={
            "segments": [
                {"start": 0.0, "end": 1.5, "text": "Hello world"},
                {"start": 1.5, "end": 3.0, "text": "How are you?"}
            ]
        }
    )
    mock_translate = mocker.patch(
        "services.translation.translate_segments",
        return_value=[
            {"start": 0.0, "end": 1.5, "text": "Hola mundo"},
            {"start": 1.5, "end": 3.0, "text": "¿Cómo estás?"}
        ]
    )
    
    job_data = {
        "job_id": "job124",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en",
        "target_languages": ["es"]
    }
    
    await process_job(job_data)
    
    # Should transition through transcribing, then translating
    status_calls = [call[0][1] for call in mock_update_status.call_args_list]
    assert "transcribing" in status_calls
    assert "translating" in status_calls


@pytest.mark.asyncio
async def test_pipeline_transition_to_synthesizing(mocker):
    """Test job transitions to synthesizing."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mocker.patch(
        "services.transcription.transcribe_with_whisper",
        return_value={"segments": [{"start": 0, "end": 1, "text": "Hello"}]}
    )
    mocker.patch(
        "services.translation.translate_segments",
        return_value=[{"start": 0, "end": 1, "text": "Hola"}]
    )
    mock_tts = mocker.patch(
        "services.synthesis.synthesize_audio",
        return_value=b"audio_bytes"
    )
    
    job_data = {
        "job_id": "job125",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en",
        "target_languages": ["es"]
    }
    
    await process_job(job_data)
    
    status_calls = [call[0][1] for call in mock_update_status.call_args_list]
    assert "synthesizing" in status_calls


@pytest.mark.asyncio
async def test_pipeline_complete_success(mocker):
    """Test job completes successfully with status=done."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mocker.patch(
        "services.transcription.transcribe_with_whisper",
        return_value={"segments": [{"start": 0, "end": 1, "text": "Hello"}]}
    )
    mocker.patch(
        "services.translation.translate_segments",
        return_value=[{"start": 0, "end": 1, "text": "Hola"}]
    )
    mocker.patch(
        "services.synthesis.synthesize_audio",
        return_value=b"audio_bytes"
    )
    mocker.patch(
        "services.mux.mux_video",
        return_value="s3://bucket/output.mp4"
    )
    
    job_data = {
        "job_id": "job126",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en",
        "target_languages": ["es"]
    }
    
    await process_job(job_data)
    
    # Should end with done status
    final_call = mock_update_status.call_args_list[-1]
    assert final_call[0][1] == "done"


@pytest.mark.asyncio
async def test_pipeline_failure_on_transcription_error(mocker):
    """Test pipeline marks job as failed on transcription error."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mocker.patch(
        "services.transcription.transcribe_with_whisper",
        side_effect=Exception("Whisper API error")
    )
    
    job_data = {
        "job_id": "job127",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en"
    }
    
    await process_job(job_data)
    
    # Should transition to failed with error message
    final_call = mock_update_status.call_args_list[-1]
    assert final_call[0][1] == "failed"
    assert "error" in final_call[0][2]


@pytest.mark.asyncio
async def test_pipeline_failure_on_translation_error(mocker):
    """Test pipeline marks job as failed on translation error."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mocker.patch(
        "services.transcription.transcribe_with_whisper",
        return_value={"segments": [{"start": 0, "end": 1, "text": "Hello"}]}
    )
    mocker.patch(
        "services.translation.translate_segments",
        side_effect=Exception("NIM API timeout")
    )
    
    job_data = {
        "job_id": "job128",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en",
        "target_languages": ["es"]
    }
    
    await process_job(job_data)
    
    final_call = mock_update_status.call_args_list[-1]
    assert final_call[0][1] == "failed"


@pytest.mark.asyncio
async def test_pipeline_failure_on_synthesis_error(mocker):
    """Test pipeline marks job as failed on TTS error."""
    from services.pipeline import process_job
    
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mocker.patch(
        "services.transcription.transcribe_with_whisper",
        return_value={"segments": [{"start": 0, "end": 1, "text": "Hello"}]}
    )
    mocker.patch(
        "services.translation.translate_segments",
        return_value=[{"start": 0, "end": 1, "text": "Hola"}]
    )
    mocker.patch(
        "services.synthesis.synthesize_audio",
        side_effect=Exception("TTS synthesis failed")
    )
    
    job_data = {
        "job_id": "job129",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en",
        "target_languages": ["es"]
    }
    
    await process_job(job_data)
    
    final_call = mock_update_status.call_args_list[-1]
    assert final_call[0][1] == "failed"


@pytest.mark.asyncio
async def test_pipeline_stores_error_message(mocker):
    """Test that pipeline stores error messages in failed jobs."""
    from services.pipeline import process_job
    
    error_message = "Video codec not supported"
    mock_update_status = mocker.patch(
        "services.jobs.update_job_status"
    )
    mocker.patch(
        "services.transcription.transcribe_with_whisper",
        side_effect=Exception(error_message)
    )
    
    job_data = {
        "job_id": "job130",
        "status": "queued",
        "video_url": "s3://bucket/test.mp4",
        "source_language": "en"
    }
    
    await process_job(job_data)
    
    final_call = mock_update_status.call_args_list[-1]
    assert error_message in str(final_call)
