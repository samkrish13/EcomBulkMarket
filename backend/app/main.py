from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.core.config import get_settings
from app.api import auth
from app.api.routes import products, orders, shipping
from app.db.session import engine
from app.db import models
import asyncio
import logging

settings = get_settings()
app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(products.router, prefix=settings.api_prefix)
app.include_router(orders.router, prefix=settings.api_prefix)
app.include_router(shipping.router, prefix=settings.api_prefix)

@app.on_event("startup")
async def startup():
    # Dev convenience: auto create tables if using sqlite and they don't exist yet
    if settings.database_url.startswith("sqlite"):
        async with engine.begin() as conn:
            await conn.run_sync(models.Base.metadata.create_all)
        logging.info("SQLite tables ensured.")

@app.get("/health")
async def health():
    return {"status": "ok"}
