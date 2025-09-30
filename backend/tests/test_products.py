import pytest
import httpx
from app.main import app

@pytest.mark.asyncio
async def test_create_and_list_products():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
        login = await ac.post("/api/auth/login", json={"email": "vendor@example.com", "password": "password"})
        assert login.status_code == 200, login.text
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        create = await ac.post(
            "/api/products/",
            json={
                "name": "Test Carrots",
                "category": "vegetables",
                "description": "Fresh test carrots",
                "price_per_kg": 12.5,
                "minimum_order_kg": 5,
                "available_quantity_kg": 200,
                "unit": "kg",
                "freshness": "A",
                "grade": "Premium",
                "images": [],
                "location": "Test Farm",
            },
            headers=headers,
        )
        assert create.status_code in (200, 201), create.text

        products_resp = await ac.get("/api/products/")
        assert products_resp.status_code == 200
        items = products_resp.json()
        created = next((p for p in items if p["name"] == "Test Carrots"), None)
        assert created

        upd = await ac.patch(
            f"/api/products/{created['id']}",
            json={"price_per_kg": 13.0},
            headers=headers,
        )
        assert upd.status_code == 200
        assert upd.json()["price_per_kg"] == 13.0

        dele = await ac.delete(f"/api/products/{created['id']}", headers=headers)
        assert dele.status_code in (200, 204)

        products_after = await ac.get("/api/products/")
        names = [p["name"] for p in products_after.json()]
        assert "Test Carrots" not in names
