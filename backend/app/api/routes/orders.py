from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from pydantic import BaseModel
from typing import List
import uuid
from app.db.session import get_db
from app.db import models
from app.api.deps import get_current_user

router = APIRouter(prefix="/orders", tags=["orders"])

class OrderItemIn(BaseModel):
    product_id: str
    product_name: str
    quantity_kg: float
    price_per_kg: float

class OrderCreate(BaseModel):
    vendor_id: str
    items: List[OrderItemIn]
    payment_method: models.PaymentMethod
    shipping_address: str

class OrderItemOut(BaseModel):
    id: str
    product_id: str
    product_name: str
    quantity_kg: float
    price_per_kg: float
    total_price: float

class OrderOut(BaseModel):
    id: str
    buyer_id: str
    vendor_id: str
    total_amount: float
    status: models.OrderStatus
    payment_method: models.PaymentMethod
    payment_status: models.PaymentStatus
    shipping_address: str
    tracking_number: str | None
    estimated_delivery: str | None
    items: List[OrderItemOut]

@router.get("/", response_model=List[OrderOut])
async def list_orders(db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    query = (select(models.Order)
             .options(selectinload(models.Order.items))
             .order_by(models.Order.created_at.desc()))
    if user.role == models.UserRole.vendor:
        query = query.where(models.Order.vendor_id == user.id)
    elif user.role == models.UserRole.buyer:
        query = query.where(models.Order.buyer_id == user.id)
    result = await db.execute(query)
    orders = result.scalars().all()
    return [serialize_order(o) for o in orders]

@router.post("/", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
async def create_order(payload: OrderCreate, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    if user.role != models.UserRole.buyer:
        raise HTTPException(status_code=403, detail="Only buyers can place orders")
    if not payload.items:
        raise HTTPException(status_code=400, detail="No items")
    # Validate all products belong to the same vendor and have stock
    product_ids = [i.product_id for i in payload.items]
    prod_res = await db.execute(select(models.Product).where(models.Product.id.in_(product_ids)))
    products_map = {p.id: p for p in prod_res.scalars().all()}
    for it in payload.items:
        prod = products_map.get(it.product_id)
        if not prod or not prod.is_active:
            raise HTTPException(status_code=400, detail=f"Product {it.product_id} unavailable")
        if prod.vendor_id != payload.vendor_id:
            raise HTTPException(status_code=400, detail="Mixed vendor products not allowed")
        if it.quantity_kg < prod.minimum_order_kg:
            raise HTTPException(status_code=400, detail=f"Quantity below minimum for {prod.name}")
        if it.quantity_kg > prod.available_quantity_kg:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {prod.name}")
    total_amount = sum(i.quantity_kg * i.price_per_kg for i in payload.items)
    order = models.Order(
        id=str(uuid.uuid4()),
        buyer_id=user.id,
        vendor_id=payload.vendor_id,
        total_amount=total_amount,
        payment_method=payload.payment_method,
        payment_status=models.PaymentStatus.pending,
        shipping_address=payload.shipping_address,
    )
    db.add(order)
    await db.flush()
    for it in payload.items:
        db.add(models.OrderItem(
            id=str(uuid.uuid4()),
            order_id=order.id,
            product_id=it.product_id,
            product_name=it.product_name,
            quantity_kg=it.quantity_kg,
            price_per_kg=it.price_per_kg,
            total_price=it.quantity_kg * it.price_per_kg,
        ))
        # decrement stock
        prod = products_map[it.product_id]
        prod.available_quantity_kg -= it.quantity_kg
    await db.commit()
    # Refresh with items eagerly loaded
    await db.refresh(order)
    # Re-query with eager load to ensure items are populated without lazy IO
    result = await db.execute(
        select(models.Order)
        .options(selectinload(models.Order.items))
        .where(models.Order.id == order.id)
    )
    order_fresh = result.scalar_one()
    return serialize_order(order_fresh)

class StatusUpdate(BaseModel):
    status: models.OrderStatus

@router.patch("/{order_id}/status", response_model=OrderOut)
async def update_status(order_id: str, payload: StatusUpdate, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    result = await db.execute(
        select(models.Order)
        .options(selectinload(models.Order.items))
        .where(models.Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role == models.UserRole.vendor and order.vendor_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    if user.role == models.UserRole.buyer and order.buyer_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    order.status = payload.status
    await db.commit()
    await db.refresh(order)
    # ensure items loaded
    result = await db.execute(
        select(models.Order)
        .options(selectinload(models.Order.items))
        .where(models.Order.id == order.id)
    )
    order_fresh = result.scalar_one()
    return serialize_order(order_fresh)

@router.get("/{order_id}", response_model=OrderOut)
async def get_order(order_id: str, db: AsyncSession = Depends(get_db), user: models.User = Depends(get_current_user)):
    res = await db.execute(
        select(models.Order)
        .options(selectinload(models.Order.items))
        .where(models.Order.id == order_id)
    )
    order = res.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Not found")
    if user.role == models.UserRole.vendor and order.vendor_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    if user.role == models.UserRole.buyer and order.buyer_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")
    return serialize_order(order)

# helpers

def serialize_order(o: models.Order) -> OrderOut:
    return OrderOut(
        id=o.id,
        buyer_id=o.buyer_id,
        vendor_id=o.vendor_id,
        total_amount=o.total_amount,
        status=o.status,
        payment_method=o.payment_method,
        payment_status=o.payment_status,
        shipping_address=o.shipping_address,
        tracking_number=o.tracking_number,
        estimated_delivery=o.estimated_delivery.isoformat() if o.estimated_delivery else None,
        items=[OrderItemOut(
            id=i.id,
            product_id=i.product_id,
            product_name=i.product_name,
            quantity_kg=i.quantity_kg,
            price_per_kg=i.price_per_kg,
            total_price=i.total_price,
        ) for i in o.items]
    )
