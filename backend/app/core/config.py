from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    app_name: str = "VegMarket API"
    api_prefix: str = "/api"
    jwt_secret: str = "dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7
    database_url: str = "sqlite+aiosqlite:///./dev.db"  # override with Postgres in production

    class Config:
        env_file = ".env"

@lru_cache
def get_settings() -> Settings:
    return Settings()
