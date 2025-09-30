from sqlalchemy import String, DateTime, Enum, Float, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime
from app.db.session import Base
import enum

class UserRole(str, enum.Enum):
    vendor = "vendor"
    buyer = "buyer"
    admin = "admin"

class OrderStatus(str, enum.Enum):
    pending = "pending"
    confirmed = "confirmed"
    packed = "packed"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"

class PaymentMethod(str, enum.Enum):
    upi = "upi"
    card = "card"
    cod = "cod"

class PaymentStatus(str, enum.Enum):
    pending = "pending"
    paid = "paid"
    failed = "failed"

class ProductCategory(str, enum.Enum):
    fruits = "fruits"
    vegetables = "vegetables"

class FreshnessGrade(str, enum.Enum):
    A = "A"
    B = "B"
    C = "C"

class QualityGrade(str, enum.Enum):
    Premium = "Premium"
    Standard = "Standard"
    Economy = "Economy"

class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String)
    name: Mapped[str] = mapped_column(String)
    role: Mapped[UserRole] = mapped_column(Enum(UserRole))
    phone: Mapped[str | None]
    address: Mapped[str | None]
    business_name: Mapped[str | None]
    gst_number: Mapped[str | None]
    rating: Mapped[float] = mapped_column(Float, default=0)
    total_orders: Mapped[int] = mapped_column(default=0)
    joined_date: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    products: Mapped[list["Product"]] = relationship(back_populates="vendor")
    orders_as_buyer: Mapped[list["Order"]] = relationship(back_populates="buyer", foreign_keys="Order.buyer_id")
    orders_as_vendor: Mapped[list["Order"]] = relationship(back_populates="vendor", foreign_keys="Order.vendor_id")

class Product(Base):
    __tablename__ = "products"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    vendor_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    vendor: Mapped[User] = relationship(back_populates="products")
    name: Mapped[str]
    category: Mapped[ProductCategory] = mapped_column(Enum(ProductCategory))
    description: Mapped[str]
    price_per_kg: Mapped[float]
    minimum_order_kg: Mapped[float]
    available_quantity_kg: Mapped[float]
    unit: Mapped[str]
    freshness: Mapped[FreshnessGrade] = mapped_column(Enum(FreshnessGrade))
    grade: Mapped[QualityGrade] = mapped_column(Enum(QualityGrade))
    images: Mapped[str] = mapped_column(Text)  # store JSON string list
    harvest_date: Mapped[datetime | None]
    expiry_date: Mapped[datetime | None]
    location: Mapped[str]
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    order_items: Mapped[list["OrderItem"]] = relationship(back_populates="product")


class Order(Base):
    __tablename__ = "orders"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    buyer_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    vendor_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    buyer: Mapped[User] = relationship(back_populates="orders_as_buyer", foreign_keys=[buyer_id])
    vendor: Mapped[User] = relationship(back_populates="orders_as_vendor", foreign_keys=[vendor_id])
    total_amount: Mapped[float] = mapped_column(Float)
    status: Mapped[OrderStatus] = mapped_column(Enum(OrderStatus), default=OrderStatus.pending)
    payment_method: Mapped[PaymentMethod] = mapped_column(Enum(PaymentMethod))
    payment_status: Mapped[PaymentStatus] = mapped_column(Enum(PaymentStatus), default=PaymentStatus.pending)
    shipping_address: Mapped[str]
    tracking_number: Mapped[str | None]
    estimated_delivery: Mapped[datetime | None]
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", cascade="all, delete-orphan")
    shipping_updates: Mapped[list["ShippingUpdate"]] = relationship(back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    order_id: Mapped[str] = mapped_column(ForeignKey("orders.id"))
    product_id: Mapped[str] = mapped_column(ForeignKey("products.id"))
    product_name: Mapped[str]
    quantity_kg: Mapped[float]
    price_per_kg: Mapped[float]
    total_price: Mapped[float]
    order: Mapped[Order] = relationship(back_populates="items")
    product: Mapped[Product] = relationship(back_populates="order_items")

class ShippingUpdate(Base):
    __tablename__ = "shipping_updates"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    order_id: Mapped[str] = mapped_column(ForeignKey("orders.id"))
    status: Mapped[str]
    location: Mapped[str]
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    description: Mapped[str]
    estimated_delivery: Mapped[datetime | None]
    order: Mapped[Order] = relationship(back_populates="shipping_updates")
