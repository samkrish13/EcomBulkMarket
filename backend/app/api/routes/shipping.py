from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
import uuid
from datetime import datetime
from app.db.session import get_db
from app.db import models
from app.api.deps import get_current_user

router = APIRouter(prefix="/shipping", tags=["shipping"])

class ShippingCreate(BaseModel):
    status: str
    location: str
    description: str
    estimated_delivery: str | None = None

class ShippingOut(BaseModel):
    id: str
    order_id: str
    status: str
    location: str
    timestamp: str
    description: str
    estimated_delivery: str | None

@router.get("/{order_id}", response_model=list[ShippingOut])
async def list_updates(order_id: str, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    order_res = await db.execute(select(models.Order).where(models.Order.id == order_id))
    order = order_res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role == models.UserRole.vendor and order.vendor_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    if user.role == models.UserRole.buyer and order.buyer_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    res = await db.execute(select(models.ShippingUpdate).where(models.ShippingUpdate.order_id == order_id).order_by(models.ShippingUpdate.timestamp.asc()))
    updates = res.scalars().all()
    return [serialize_update(u) for u in updates]

@router.post("/{order_id}", response_model=ShippingOut, status_code=status.HTTP_201_CREATED)
async def create_update(order_id: str, payload: ShippingCreate, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    order_res = await db.execute(select(models.Order).where(models.Order.id == order_id))
    order = order_res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role not in (models.UserRole.vendor, models.UserRole.admin):
        raise HTTPException(status_code=403, detail="Forbidden")
    if user.role == models.UserRole.vendor and order.vendor_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    upd = models.ShippingUpdate(
        id=str(uuid.uuid4()),
        order_id=order_id,
        status=payload.status,
        location=payload.location,
        description=payload.description,
        estimated_delivery=None if not payload.estimated_delivery else payload.estimated_delivery,
    )
    db.add(upd)
    await db.commit()
    await db.refresh(upd)
    return serialize_update(upd)

# helper

def serialize_update(u: models.ShippingUpdate) -> ShippingOut:
    return ShippingOut(
        id=u.id,
        order_id=u.order_id,
        status=u.status,
        location=u.location,
        timestamp=u.timestamp.isoformat(),
        description=u.description,
        estimated_delivery=u.estimated_delivery.isoformat() if u.estimated_delivery else None,
    )
