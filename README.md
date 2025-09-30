# Bulk Marketplace - Vegetable B2B Platform

## Overview
A full-stack B2B marketplace for bulk vegetable trading with Next.js frontend and FastAPI backend.

## Features
- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend**: FastAPI with async SQLAlchemy 2.0
- **Database**: PostgreSQL (production) / SQLite (development)
- **Authentication**: JWT-based auth with role-based access (vendor/buyer)
- **UI Components**: Radix UI with custom styling
- **Database ORM**: Prisma (frontend) + SQLAlchemy (backend)

## Deployment on Vercel

### Prerequisites
1. PostgreSQL database (recommended: Supabase, PlanetScale, or Neon)
2. Vercel account

### Environment Variables
Set these in your Vercel dashboard or `.env.local`:

```bash
DATABASE_URL="postgresql://username:password@host:port/database"
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters"
JWT_EXPIRES="7d"
NEXTAUTH_URL="https://your-domain.vercel.app"
NEXTAUTH_SECRET="your-nextauth-secret-key"
NODE_ENV="production"
```

### Deploy Steps
1. Push your code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy will run automatically with `prisma generate && next build`

### Common Deployment Issues Fixed
- ✅ Serverless function timeout handling
- ✅ Database connection pooling for serverless
- ✅ Proper error handling and logging
- ✅ CORS headers for API routes
- ✅ Environment variable validation
- ✅ Prisma client optimization for serverless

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

