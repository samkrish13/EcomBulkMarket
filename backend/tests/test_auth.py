import pytest
import httpx
from app.main import app

@pytest.mark.asyncio
async def test_register_and_login(tmp_path, monkeypatch):
    # Use in-memory sqlite for tests if desired
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
        # Register
        resp = await ac.post("/api/auth/register", json={
            "email": "tester@example.com",
            "password": "secret123",
            "name": "Tester",
            "role": "buyer"
        })
        assert resp.status_code in (200, 400)  # 400 if already exists via demo seeding

        # Login
        resp = await ac.post("/api/auth/login", json={
            "email": "tester@example.com",
            "password": "secret123"
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "access_token" in data

        token = data["access_token"]
        me = await ac.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me.status_code == 200
        me_data = me.json()
        assert me_data["email"] == "tester@example.com"
