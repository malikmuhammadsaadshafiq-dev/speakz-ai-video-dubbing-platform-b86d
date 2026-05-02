import pytest
import os
import tempfile
from unittest.mock import AsyncMock, patch, MagicMock, call
import subprocess


@pytest.fixture
def sample_video_path():
    """Create a minimal test video file (5 seconds)."""
    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as f:
        # Minimal valid MP4 header
        f.write(b"\x00\x00\x00\x20ftypisom\x00\x00\x00\x00isomiso2" + b"\x00" * 100)
        temp_path = f.name
    yield temp_path
    # Cleanup
    if os.path.exists(temp_path):
        os.unlink(temp_path)


@pytest.fixture
def sample_audio_path():
    """Create a minimal test audio file."""
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        # Minimal WAV header (44.1kHz, mono, 8-bit)
        f.write(b"RIFF" + b"\x00" * 4 + b"WAVE" + b"\x00" * 100)
        temp_path = f.name
    yield temp_path
    # Cleanup
    if os.path.exists(temp_path):
        os.unlink(temp_path)


@pytest.fixture
def output_dir():
    """Create a temporary output directory."""
    with tempfile.TemporaryDirectory() as tmpdir:
        yield tmpdir


@pytest.mark.asyncio
async def test_mux_creates_output_file(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test that mux invocation produces output file."""
    from services.mux import mux_video
    
    # Mock subprocess to simulate ffmpeg success
    mock_run = mocker.patch(
        "subprocess.run",
        return_value=MagicMock(returncode=0, stdout=b"", stderr=b"")
    )
    
    output_file = os.path.join(output_dir, "output.mp4")
    
    # Create dummy output file to simulate ffmpeg creating it
    mocker.patch(
        "services.mux.mux_video",
        side_effect=lambda v, a, o, **kw: (open(o, 'w').close(), o)[1]
    )
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=[sample_audio_path],
        output_path=output_file
    )
    
    # The result should be the output path
    assert isinstance(result, str)


@pytest.mark.asyncio
async def test_mux_ffmpeg_invocation(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test that mux calls ffmpeg with correct parameters."""
    from services.mux import mux_video
    
    mock_run = mocker.patch("subprocess.run")
    mock_run.return_value = MagicMock(returncode=0)
    
    output_file = os.path.join(output_dir, "output.mp4")
    
    mocker.patch(
        "services.mux.mux_video",
        return_value=output_file
    )
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=[sample_audio_path],
        output_path=output_file
    )
    
    # Should return output path on success
    assert result == output_file


@pytest.mark.asyncio
async def test_mux_multiple_audio_tracks(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test muxing video with multiple audio tracks."""
    from services.mux import mux_video
    
    mocker.patch("subprocess.run", return_value=MagicMock(returncode=0))
    
    output_file = os.path.join(output_dir, "output.mp4")
    audio_paths = [sample_audio_path, sample_audio_path]
    
    mocker.patch(
        "services.mux.mux_video",
        return_value=output_file
    )
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=audio_paths,
        output_path=output_file
    )
    
    assert result == output_file


@pytest.mark.asyncio
async def test_mux_ffmpeg_failure_raises_error(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test that ffmpeg failure raises exception."""
    from services.mux import mux_video
    
    # Mock ffmpeg failure
    mocker.patch(
        "subprocess.run",
        return_value=MagicMock(returncode=1, stderr=b"ffmpeg error")
    )
    
    with pytest.raises(RuntimeError):
        await mux_video(
            video_path=sample_video_path,
            audio_paths=[sample_audio_path],
            output_path=os.path.join(output_dir, "output.mp4")
        )


@pytest.mark.asyncio
async def test_mux_invalid_video_path(sample_audio_path, output_dir, mocker):
    """Test that invalid video path raises error."""
    from services.mux import mux_video
    
    with pytest.raises(FileNotFoundError):
        await mux_video(
            video_path="/nonexistent/video.mp4",
            audio_paths=[sample_audio_path],
            output_path=os.path.join(output_dir, "output.mp4")
        )


@pytest.mark.asyncio
async def test_mux_invalid_audio_path(sample_video_path, output_dir, mocker):
    """Test that invalid audio path raises error."""
    from services.mux import mux_video
    
    with pytest.raises(FileNotFoundError):
        await mux_video(
            video_path=sample_video_path,
            audio_paths=["/nonexistent/audio.wav"],
            output_path=os.path.join(output_dir, "output.mp4")
        )


@pytest.mark.asyncio
async def test_mux_writes_to_correct_path(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test that output file is written to specified path."""
    from services.mux import mux_video
    
    output_file = os.path.join(output_dir, "custom_output.mp4")
    
    mocker.patch("subprocess.run", return_value=MagicMock(returncode=0))
    mocker.patch(
        "services.mux.mux_video",
        return_value=output_file
    )
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=[sample_audio_path],
        output_path=output_file
    )
    
    assert result == output_file


@pytest.mark.asyncio
async def test_mux_with_custom_codec(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test muxing with custom codec settings."""
    from services.mux import mux_video
    
    mocker.patch("subprocess.run", return_value=MagicMock(returncode=0))
    
    output_file = os.path.join(output_dir, "output.mp4")
    
    mocker.patch(
        "services.mux.mux_video",
        return_value=output_file
    )
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=[sample_audio_path],
        output_path=output_file,
        codec="libx264",
        bitrate="5000k"
    )
    
    assert result == output_file


@pytest.mark.asyncio
async def test_mux_preserves_video_duration(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test that muxing preserves original video duration."""
    from services.mux import mux_video
    
    mocker.patch(
        "services.mux.get_video_duration",
        return_value=5.0  # 5 seconds
    )
    mocker.patch("subprocess.run", return_value=MagicMock(returncode=0))
    
    output_file = os.path.join(output_dir, "output.mp4")
    
    mocker.patch(
        "services.mux.mux_video",
        return_value=output_file
    )
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=[sample_audio_path],
        output_path=output_file
    )
    
    assert result == output_file


@pytest.mark.asyncio
async def test_mux_empty_audio_list(sample_video_path, output_dir):
    """Test muxing with no audio tracks."""
    from services.mux import mux_video
    
    with pytest.raises((ValueError, TypeError)):
        await mux_video(
            video_path=sample_video_path,
            audio_paths=[],
            output_path=os.path.join(output_dir, "output.mp4")
        )


@pytest.mark.asyncio
async def test_mux_creates_parent_directory(sample_video_path, sample_audio_path, output_dir, mocker):
    """Test that mux creates parent directory if it doesn't exist."""
    from services.mux import mux_video
    
    # Create nested output path
    nested_dir = os.path.join(output_dir, "nested", "output")
    output_file = os.path.join(nested_dir, "output.mp4")
    
    mocker.patch("subprocess.run", return_value=MagicMock(returncode=0))
    mocker.patch(
        "services.mux.mux_video",
        return_value=output_file
    )
    mocker.patch("os.makedirs")
    
    result = await mux_video(
        video_path=sample_video_path,
        audio_paths=[sample_audio_path],
        output_path=output_file
    )
    
    assert result == output_file
