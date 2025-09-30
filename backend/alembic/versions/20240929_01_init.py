"""init schema

Revision ID: 20240929_01_init
Revises: 
Create Date: 2025-09-29
"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '20240929_01_init'
down_revision = None
branch_labels = None
depends_on = None

def upgrade() -> None:
    op.create_table('users',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('email', sa.String(), nullable=False, unique=True),
        sa.Column('password_hash', sa.String(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('role', sa.String(), nullable=False),
        sa.Column('phone', sa.String()),
        sa.Column('address', sa.String()),
        sa.Column('business_name', sa.String()),
        sa.Column('gst_number', sa.String()),
        sa.Column('rating', sa.Float(), default=0),
        sa.Column('total_orders', sa.Integer(), default=0),
        sa.Column('joined_date', sa.DateTime(), nullable=False),
    )
    op.create_table('products',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('vendor_id', sa.String(), sa.ForeignKey('users.id')),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('category', sa.String(), nullable=False),
        sa.Column('description', sa.String(), nullable=False),
        sa.Column('price_per_kg', sa.Float(), nullable=False),
        sa.Column('minimum_order_kg', sa.Float(), nullable=False),
        sa.Column('available_quantity_kg', sa.Float(), nullable=False),
        sa.Column('unit', sa.String(), nullable=False),
        sa.Column('freshness', sa.String(), nullable=False),
        sa.Column('grade', sa.String(), nullable=False),
        sa.Column('images', sa.Text()),
        sa.Column('harvest_date', sa.DateTime()),
        sa.Column('expiry_date', sa.DateTime()),
        sa.Column('location', sa.String(), nullable=False),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_table('orders',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('buyer_id', sa.String(), sa.ForeignKey('users.id')),
        sa.Column('vendor_id', sa.String(), sa.ForeignKey('users.id')),
        sa.Column('total_amount', sa.Float(), nullable=False),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('payment_method', sa.String(), nullable=False),
        sa.Column('payment_status', sa.String(), nullable=False),
        sa.Column('shipping_address', sa.String(), nullable=False),
        sa.Column('tracking_number', sa.String()),
        sa.Column('estimated_delivery', sa.DateTime()),
        sa.Column('created_at', sa.DateTime(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
    )
    op.create_table('order_items',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('order_id', sa.String(), sa.ForeignKey('orders.id')),
        sa.Column('product_id', sa.String(), sa.ForeignKey('products.id')),
        sa.Column('product_name', sa.String(), nullable=False),
        sa.Column('quantity_kg', sa.Float(), nullable=False),
        sa.Column('price_per_kg', sa.Float(), nullable=False),
        sa.Column('total_price', sa.Float(), nullable=False),
    )
    op.create_table('shipping_updates',
        sa.Column('id', sa.String(), primary_key=True),
        sa.Column('order_id', sa.String(), sa.ForeignKey('orders.id')),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('location', sa.String(), nullable=False),
        sa.Column('timestamp', sa.DateTime(), nullable=False),
        sa.Column('description', sa.String(), nullable=False),
        sa.Column('estimated_delivery', sa.DateTime()),
    )

def downgrade() -> None:
    op.drop_table('shipping_updates')
    op.drop_table('order_items')
    op.drop_table('orders')
    op.drop_table('products')
    op.drop_table('users')
