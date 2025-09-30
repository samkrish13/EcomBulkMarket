from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
import uuid, json
from app.db.session import get_db
from app.db import models
from app.api.deps import get_current_user

router = APIRouter(prefix="/products", tags=["products"])

class ProductCreate(BaseModel):
    name: str
    category: models.ProductCategory
    description: str
    price_per_kg: float
    minimum_order_kg: float
    available_quantity_kg: float
    unit: str = Field(pattern="^(kg|tonnes)$")
    freshness: models.FreshnessGrade
    grade: models.QualityGrade
    images: List[str] = []
    harvest_date: str | None = None
    expiry_date: str | None = None
    location: str

    @field_validator("price_per_kg", "minimum_order_kg", "available_quantity_kg")
    @classmethod
    def positive(cls, v: float):  # noqa: D401
        if v <= 0:
            raise ValueError("Must be > 0")
        return v

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price_per_kg: Optional[float] = None
    minimum_order_kg: Optional[float] = None
    available_quantity_kg: Optional[float] = None
    unit: Optional[str] = Field(default=None, pattern="^(kg|tonnes)$")
    freshness: Optional[models.FreshnessGrade] = None
    grade: Optional[models.QualityGrade] = None
    images: Optional[List[str]] = None
    harvest_date: Optional[str] = None
    expiry_date: Optional[str] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None

    @field_validator("price_per_kg", "minimum_order_kg", "available_quantity_kg")
    @classmethod
    def non_negative(cls, v: Optional[float]):
        if v is not None and v <= 0:
            raise ValueError("Must be > 0")
        return v

class ProductOut(BaseModel):
    id: str
    vendor_id: str
    name: str
    category: models.ProductCategory
    description: str
    price_per_kg: float
    minimum_order_kg: float
    available_quantity_kg: float
    unit: str
    freshness: models.FreshnessGrade
    grade: models.QualityGrade
    images: List[str]
    harvest_date: str | None
    expiry_date: str | None
    location: str
    is_active: bool

@router.get("/", response_model=list[ProductOut])
async def list_products(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(models.Product).where(models.Product.is_active == True).order_by(models.Product.created_at.desc()))  # noqa: E712
    products = result.scalars().all()
    return [serialize_product(p) for p in products]

@router.post("/", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
async def create_product(payload: ProductCreate, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    if user.role not in (models.UserRole.vendor, models.UserRole.admin):
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    prod = models.Product(
        id=str(uuid.uuid4()),
        vendor_id=user.id,
        name=payload.name,
        category=payload.category,
        description=payload.description,
        price_per_kg=payload.price_per_kg,
        minimum_order_kg=payload.minimum_order_kg,
        available_quantity_kg=payload.available_quantity_kg,
        unit=payload.unit,
        freshness=payload.freshness,
        grade=payload.grade,
        images=json.dumps(payload.images),
        harvest_date=None if not payload.harvest_date else payload.harvest_date,
        expiry_date=None if not payload.expiry_date else payload.expiry_date,
        location=payload.location,
    )
    db.add(prod)
    await db.commit()
    await db.refresh(prod)
    return serialize_product(prod)

@router.get("/{product_id}", response_model=ProductOut)
async def get_product(product_id: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(models.Product).where(models.Product.id == product_id, models.Product.is_active == True))  # noqa: E712
    prod = res.scalar_one_or_none()
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    return serialize_product(prod)

@router.patch("/{product_id}", response_model=ProductOut)
async def update_product(product_id: str, payload: ProductUpdate, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    res = await db.execute(select(models.Product).where(models.Product.id == product_id))
    prod = res.scalar_one_or_none()
    if not prod or not prod.is_active:
        raise HTTPException(status_code=404, detail="Product not found")
    if user.role not in (models.UserRole.admin, models.UserRole.vendor) or (user.role == models.UserRole.vendor and prod.vendor_id != user.id):
        raise HTTPException(status_code=403, detail="Forbidden")
    data = payload.model_dump(exclude_unset=True)
    if "images" in data and isinstance(data["images"], list):
        import json
        data["images"] = json.dumps(data["images"])
    for k, v in data.items():
        setattr(prod, k, v)
    await db.commit()
    await db.refresh(prod)
    return serialize_product(prod)

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(product_id: str, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    res = await db.execute(select(models.Product).where(models.Product.id == product_id))
    prod = res.scalar_one_or_none()
    if not prod or not prod.is_active:
        return  # idempotent
    if user.role not in (models.UserRole.admin, models.UserRole.vendor) or (user.role == models.UserRole.vendor and prod.vendor_id != user.id):
        raise HTTPException(status_code=403, detail="Forbidden")
    prod.is_active = False
    await db.commit()
    return

# Helpers

def serialize_product(p: models.Product) -> ProductOut:
    images = []
    try:
        images = json.loads(p.images) if p.images else []
    except Exception:
        pass
    return ProductOut(
        id=p.id,
        vendor_id=p.vendor_id,
        name=p.name,
        category=p.category,
        description=p.description,
        price_per_kg=p.price_per_kg,
        minimum_order_kg=p.minimum_order_kg,
        available_quantity_kg=p.available_quantity_kg,
        unit=p.unit,
        freshness=p.freshness,
        grade=p.grade,
        images=images,
        harvest_date=p.harvest_date.isoformat() if p.harvest_date else None,
        expiry_date=p.expiry_date.isoformat() if p.expiry_date else None,
        location=p.location,
        is_active=p.is_active,
    )
