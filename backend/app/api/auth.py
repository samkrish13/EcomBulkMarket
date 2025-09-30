from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.db import models
from sqlalchemy import select
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
import uuid
from app.core.config import get_settings

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
settings = get_settings()
router = APIRouter(prefix="/auth", tags=["auth"])

class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: models.UserRole

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    role: models.UserRole

class LoginRequest(BaseModel):
    email: str
    password: str

class SimpleTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

async def ensure_demo_users(db: AsyncSession):
    demo = [
        {"email": "vendor@example.com", "name": "Fresh Farms Co.", "role": models.UserRole.vendor},
        {"email": "buyer@example.com", "name": "Metro Wholesale", "role": models.UserRole.buyer},
    ]
    for d in demo:
        result = await db.execute(select(models.User).where(models.User.email == d["email"]))
        if not result.scalar_one_or_none():
            user = models.User(
                id=str(uuid.uuid4()),
                email=d["email"],
                name=d["name"],
                role=d["role"],
                password_hash=pwd_context.hash("password"),
            )
            db.add(user)
    await db.commit()

@router.post("/register", response_model=TokenResponse)
async def register(payload: UserCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(models.User).where(models.User.email == payload.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = models.User(
        id=str(uuid.uuid4()),
        email=payload.email,
        name=payload.name,
        role=payload.role,
        password_hash=pwd_context.hash(payload.password),
    )
    db.add(user)
    await db.commit()
    token = create_token(user.id, user.role.value, user.email)
    return TokenResponse(access_token=token, user=UserOut(id=user.id, email=user.email, name=user.name, role=user.role))

@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    await ensure_demo_users(db)
    result = await db.execute(select(models.User).where(models.User.email == payload.email))
    user = result.scalar_one_or_none()
    if not user or not pwd_context.verify(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user.id, user.role.value, user.email)
    return TokenResponse(access_token=token, user=UserOut(id=user.id, email=user.email, name=user.name, role=user.role))

from app.api.deps import get_current_user

@router.get("/me", response_model=UserOut)
async def me(user: models.User = Depends(get_current_user)):
    return UserOut(id=user.id, email=user.email, name=user.name, role=user.role)

def create_token(sub: str, role: str, email: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    payload = {"sub": sub, "role": role, "email": email, "exp": expire}
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)
