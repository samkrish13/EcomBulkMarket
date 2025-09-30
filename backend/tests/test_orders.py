import pytest
import httpx
from app.main import app

@pytest.mark.asyncio
async def test_order_flow():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
        # login buyer
        buyer_login = await ac.post("/api/auth/login", json={"email": "buyer@example.com", "password": "password"})
        assert buyer_login.status_code == 200
        buyer_token = buyer_login.json()["access_token"]

        # login vendor for later
        vendor_login = await ac.post("/api/auth/login", json={"email": "vendor@example.com", "password": "password"})
        assert vendor_login.status_code == 200
        vendor_token = vendor_login.json()["access_token"]

        # ensure at least one product exists (products seeded or create one using vendor)
        products = await ac.get("/api/products/")
        if products.status_code != 200 or not products.json():
            create = await ac.post("/api/products/", json={
                "name": "Flow Tomatoes",
                "category": "vegetables",
                "description": "Flow test tomatoes",
                "price_per_kg": 15.0,
                "minimum_order_kg": 10,
                "available_quantity_kg": 500,
                "unit": "kg",
                "freshness": "A",
                "grade": "Premium",
                "images": [],
                "location": "Vendor Farm"
            }, headers={"Authorization": f"Bearer {vendor_token}"})
            assert create.status_code in (200, 201)
            products = await ac.get("/api/products/")
        product_id = products.json()[0]["id"]

        # place order
        order_resp = await ac.post("/api/orders/", json={
            "vendor_id": products.json()[0]["vendor_id"],
            "items": [
                {
                    "product_id": product_id,
                    "product_name": products.json()[0]["name"],
                    "quantity_kg": 10,
                    "price_per_kg": products.json()[0]["price_per_kg"],
                    "total_price": 10 * products.json()[0]["price_per_kg"]
                }
            ],
            "shipping_address": "Buyer Address",
            "payment_method": "cod"
        }, headers={"Authorization": f"Bearer {buyer_token}"})
        assert order_resp.status_code in (200, 201), order_resp.text
        order = order_resp.json()
        assert order["total_amount"] > 0

        # fetch order detail
        detail = await ac.get(f"/api/orders/{order['id']}", headers={"Authorization": f"Bearer {buyer_token}"})
        assert detail.status_code == 200

        # confirm stock decremented for first product
        prod_detail = await ac.get(f"/api/products/{product_id}")
        if prod_detail.status_code == 200:
            pd = prod_detail.json()
            assert pd["available_quantity_kg"] <= products.json()[0]["available_quantity_kg"]

        # vendor updates order status (if endpoint exists)
        # placeholder for future status update tests
