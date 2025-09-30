import asyncio
import pytest
from app.db.session import engine
from app.db import models

@pytest.fixture(scope="session", autouse=True)
def init_db():
    """Ensure database schema is created once for test session."""
    async def run():
        async with engine.begin() as conn:
            await conn.run_sync(models.Base.metadata.create_all)
    asyncio.get_event_loop().run_until_complete(run())
