# Veg Market Python Backend (FastAPI)

## Features
- FastAPI app with modular routers: auth, products, orders, shipping, health
- JWT auth (demo users auto-seeded: vendor@example.com & buyer@example.com / password)
- Async SQLAlchemy 2.0 models (SQLite dev, Postgres ready)
- Order + OrderItems + ShippingUpdates schema
- CORS enabled for localhost:3000

## Quick Start
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -e .
uvicorn app.main:app --reload --port 8000
```

Auto create SQLite tables on startup (dev) — for Postgres use Alembic (to be added).

Then test auth:
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"vendor@example.com","password":"password"}'
```

List products (empty initially):
```bash
curl http://localhost:8000/api/products/
```

Create product (as vendor):
```bash
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"vendor@example.com","password":"password"}' | jq -r .access_token)
curl -X POST http://localhost:8000/api/products/ \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Fresh Tomatoes","category":"vegetables","description":"Premium tomatoes","price_per_kg":45,"minimum_order_kg":50,"available_quantity_kg":2000,"unit":"kg","freshness":"A","grade":"Premium","images":["/fresh-red-tomatoes.jpg"],"location":"Punjab, India"}'
```

## Environment
Create `.env` (optional):
```
DATABASE_URL=sqlite+aiosqlite:///./dev.db
JWT_SECRET=change-me-long-secret
```

## Endpoint Overview
Auth:
- POST /api/auth/login
- POST /api/auth/register
- GET /api/auth/me

Products:
- GET /api/products/
- POST /api/products/ (vendor/admin)

Orders:
- GET /api/orders/
- POST /api/orders/
- PATCH /api/orders/{order_id}/status

Shipping:
- GET /api/shipping/{order_id}
- POST /api/shipping/{order_id}

## Roadmap
- Add Alembic migrations & schema versioning
- Add update/delete routes for products
- Implement robust validation & error normalization
- Introduce refresh tokens / revoke list
- Add tests & lint (ruff) config
- Observability: logging + metrics

