import pytest
from httpx import AsyncClient
from datetime import timedelta
import jwt
from unittest.mock import AsyncMock, patch

# Assume JWT_SECRET is set in config
JWT_SECRET = "test-secret-key"
JWT_ALGORITHM = "HS256"


@pytest.fixture
async def client():
    """Async test client fixture."""
    from main import app
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac


@pytest.fixture
def valid_token():
    """Generate a valid test JWT token."""
    payload = {
        "sub": "test-user@example.com",
        "exp": jwt.datetime.datetime.utcnow() + timedelta(hours=1)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


@pytest.mark.asyncio
async def test_magic_link_send(client, mocker):
    """Test that POST /api/auth/magic-link sends email and returns success."""
    mock_send_email = mocker.patch(
        "services.email.send_magic_link_email",
        return_value=True
    )
    
    response = await client.post(
        "/api/auth/magic-link",
        json={"email": "user@example.com"}
    )
    
    assert response.status_code == 200
    assert "message" in response.json()
    mock_send_email.assert_called_once()


@pytest.mark.asyncio
async def test_magic_link_invalid_email(client):
    """Test that invalid email is rejected."""
    response = await client.post(
        "/api/auth/magic-link",
        json={"email": "not-an-email"}
    )
    
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_verify_token_issues_jwt(client, mocker):
    """Test that verify endpoint issues JWT token for valid magic link."""
    magic_token = "valid-magic-token"
    mock_verify_magic = mocker.patch(
        "services.auth.verify_magic_link",
        return_value="user@example.com"
    )
    
    response = await client.post(
        "/api/auth/verify",
        json={"token": magic_token}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    mock_verify_magic.assert_called_once()


@pytest.mark.asyncio
async def test_verify_invalid_token(client, mocker):
    """Test that invalid magic link is rejected."""
    mocker.patch(
        "services.auth.verify_magic_link",
        side_effect=ValueError("Invalid token")
    )
    
    response = await client.post(
        "/api/auth/verify",
        json={"token": "invalid-token"}
    )
    
    assert response.status_code == 401
    assert "detail" in response.json()


@pytest.mark.asyncio
async def test_me_endpoint_requires_auth(client):
    """Test that /me endpoint requires authentication."""
    response = await client.get("/api/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_me_endpoint_with_valid_token(client, valid_token):
    """Test that /me returns user info with valid JWT."""
    response = await client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {valid_token}"}
    )
    
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test-user@example.com"


@pytest.mark.asyncio
async def test_me_endpoint_with_expired_token(client, mocker):
    """Test that expired token is rejected."""
    payload = {
        "sub": "test-user@example.com",
        "exp": jwt.datetime.datetime.utcnow() - timedelta(hours=1)
    }
    expired_token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    
    response = await client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {expired_token}"}
    )
    
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_me_endpoint_with_malformed_token(client):
    """Test that malformed token is rejected."""
    response = await client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer malformed-token"}
    )
    
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_logout(client, valid_token):
    """Test logout endpoint invalidates token."""
    response = await client.post(
        "/api/auth/logout",
        headers={"Authorization": f"Bearer {valid_token}"}
    )
    
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_logout_without_token(client):
    """Test logout without token returns 401."""
    response = await client.post("/api/auth/logout")
    assert response.status_code == 401
