import pytest
from unittest.mock import AsyncMock, patch


@pytest.fixture
def sample_segments():
    """Sample transcribed segments with timestamps."""
    return [
        {"start": 0.0, "end": 1.5, "text": "Hello"},
        {"start": 1.5, "end": 3.0, "text": "How are you?"},
        {"start": 3.0, "end": 4.5, "text": "I am fine."},
        {"start": 4.5, "end": 6.0, "text": "Thank you for asking."}
    ]


@pytest.fixture
def mock_nim_client(mocker):
    """Mock NIM translation client."""
    return mocker.patch("services.translation.nim_client")


@pytest.mark.asyncio
async def test_translate_preserves_timestamps(sample_segments, mock_nim_client):
    """Test that translation preserves original timestamps."""
    from services.translation import translate_segments
    
    # Mock NIM response
    mock_nim_client.complete_text = AsyncMock(
        return_value="Hola. ¿Cómo estás? Estoy bien. Gracias por preguntar."
    )
    
    translated = await translate_segments(sample_segments, source="en", target="es")
    
    # Check all timestamps are preserved
    assert len(translated) == len(sample_segments)
    for i, segment in enumerate(translated):
        assert segment["start"] == sample_segments[i]["start"]
        assert segment["end"] == sample_segments[i]["end"]


@pytest.mark.asyncio
async def test_translate_segment_text(sample_segments, mock_nim_client):
    """Test that segment text is translated."""
    from services.translation import translate_segments
    
    mock_responses = ["Hola", "¿Cómo estás?", "Estoy bien.", "Gracias por preguntar."]
    mock_nim_client.complete_text = AsyncMock(side_effect=mock_responses)
    
    translated = await translate_segments(sample_segments, source="en", target="es")
    
    assert translated[0]["text"] == "Hola"
    assert translated[1]["text"] == "¿Cómo estás?"
    assert translated[2]["text"] == "Estoy bien."
    assert translated[3]["text"] == "Gracias por preguntar."


@pytest.mark.asyncio
async def test_translate_multiple_languages(sample_segments, mock_nim_client):
    """Test translating segments to multiple target languages."""
    from services.translation import translate_all_languages
    
    def mock_translate(lang):
        return AsyncMock(side_effect=[
            f"translated_{lang}_1",
            f"translated_{lang}_2",
            f"translated_{lang}_3",
            f"translated_{lang}_4"
        ])
    
    mock_nim_client.complete_text = mock_translate("es")
    
    result = await translate_all_languages(
        sample_segments,
        source="en",
        targets=["es"]
    )
    
    assert "es" in result
    assert len(result["es"]) == 4


@pytest.mark.asyncio
async def test_translate_empty_segments(mock_nim_client):
    """Test translating empty segment list."""
    from services.translation import translate_segments
    
    translated = await translate_segments([], source="en", target="es")
    
    assert translated == []
    mock_nim_client.complete_text.assert_not_called()


@pytest.mark.asyncio
async def test_translate_handles_long_text(mock_nim_client):
    """Test translation of segments with long text."""
    from services.translation import translate_segments
    
    long_text = "This is a very long segment. " * 20
    segments = [{"start": 0.0, "end": 10.0, "text": long_text}]
    
    mock_nim_client.complete_text = AsyncMock(
        return_value="Este es un segmento muy largo. " * 20
    )
    
    translated = await translate_segments(segments, source="en", target="es")
    
    assert len(translated[0]["text"]) > 0
    assert translated[0]["start"] == 0.0
    assert translated[0]["end"] == 10.0


@pytest.mark.asyncio
async def test_translate_handles_special_characters(mock_nim_client):
    """Test translation preserves special characters."""
    from services.translation import translate_segments
    
    segments = [
        {"start": 0.0, "end": 1.0, "text": "It's \"quoted\" (text) & symbols!"}
    ]
    
    mock_nim_client.complete_text = AsyncMock(
        return_value="Es \"citado\" (texto) & ¡símbolos!"
    )
    
    translated = await translate_segments(segments, source="en", target="es")
    
    assert "\"" in translated[0]["text"]
    assert "(" in translated[0]["text"]
    assert "&" in translated[0]["text"]


@pytest.mark.asyncio
async def test_translate_nim_timeout_raises_error(sample_segments, mock_nim_client):
    """Test that NIM timeout raises appropriate error."""
    from services.translation import translate_segments
    
    mock_nim_client.complete_text = AsyncMock(
        side_effect=TimeoutError("NIM API timeout")
    )
    
    with pytest.raises(TimeoutError):
        await translate_segments(sample_segments, source="en", target="es")


@pytest.mark.asyncio
async def test_translate_invalid_language_code(sample_segments, mock_nim_client):
    """Test that invalid language code is rejected."""
    from services.translation import translate_segments
    
    with pytest.raises(ValueError):
        await translate_segments(sample_segments, source="invalid", target="es")


@pytest.mark.asyncio
async def test_translate_preserves_segment_order(sample_segments, mock_nim_client):
    """Test that translation preserves segment order."""
    from services.translation import translate_segments
    
    mock_nim_client.complete_text = AsyncMock(
        side_effect=[f"translated_{i}" for i in range(len(sample_segments))]
    )
    
    translated = await translate_segments(sample_segments, source="en", target="es")
    
    for i in range(len(translated) - 1):
        assert translated[i]["start"] < translated[i + 1]["start"]
        assert translated[i]["end"] <= translated[i + 1]["end"]


@pytest.mark.asyncio
async def test_translate_overlapping_timestamps(mock_nim_client):
    """Test translation with overlapping segments."""
    from services.translation import translate_segments
    
    # Overlapping timestamps (should still work)
    segments = [
        {"start": 0.0, "end": 2.0, "text": "First"},
        {"start": 1.5, "end": 3.0, "text": "Second"}
    ]
    
    mock_nim_client.complete_text = AsyncMock(
        side_effect=["Primero", "Segundo"]
    )
    
    translated = await translate_segments(segments, source="en", target="es")
    
    assert len(translated) == 2
    assert translated[0]["start"] == 0.0
    assert translated[1]["start"] == 1.5


@pytest.mark.asyncio
async def test_translate_with_zero_duration_segment(mock_nim_client):
    """Test translation of zero-duration segments."""
    from services.translation import translate_segments
    
    segments = [
        {"start": 0.0, "end": 0.0, "text": "Silence"},
        {"start": 0.0, "end": 1.0, "text": "Audio"}
    ]
    
    mock_nim_client.complete_text = AsyncMock(
        side_effect=["Silencio", "Audio"]
    )
    
    translated = await translate_segments(segments, source="en", target="es")
    
    assert len(translated) == 2
    assert translated[0]["start"] == translated[0]["end"]
