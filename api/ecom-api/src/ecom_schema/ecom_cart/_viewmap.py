from typing import List, Optional
from sqlalchemy import ARRAY, Boolean, DateTime, Float, Integer, JSON, String, Text, Enum as SQLEnum, Numeric
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from . import SCHEMA, ViewBase
from .types import CartStatusEnum
import enum

class CartSummaryView(ViewBase):
    __tablename__ = "_cart_summary"
    __table_args__ = {"schema": SCHEMA, "info": {"is_view": True}}

    _id: Mapped[UUID] = mapped_column(UUID(as_uuid=True), primary_key=True)
    _created: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True))
    _updated: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True))
    _creator: Mapped[Optional[str]] = mapped_column(String(255))
    _updater: Mapped[Optional[str]] = mapped_column(String(255))
    _deleted: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True))
    _etag: Mapped[Optional[str]] = mapped_column(String(64))
    _realm: Mapped[Optional[str]] = mapped_column(String(255))

    user_id: Mapped[Optional[UUID]] = mapped_column(UUID(as_uuid=True))
    status: Mapped[Optional[str]] = mapped_column(String(50))
    version: Mapped[int] = mapped_column(Integer, nullable=False)

    total_items: Mapped[int] = mapped_column(Integer, nullable=False)

    selected_total_amount: Mapped[Integer] = mapped_column(
        Numeric(18, 2),
        nullable=False,
    )

class CartItemDetailView(ViewBase):
    __tablename__ = "_cart_item_detail"
    __table_args__ = {"schema": SCHEMA, "info": {"is_view": True}}

    _id: Mapped[UUID] = mapped_column(UUID(as_uuid=True), primary_key=True)
    _created: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True))
    _updated: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True))

    cart_id: Mapped[UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    user_id: Mapped[UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    product_variant_id: Mapped[UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    unit_price: Mapped[Numeric] = mapped_column(Numeric(18, 2), nullable=False)
    final_price: Mapped[Numeric] = mapped_column(Numeric(18, 2), nullable=False)
    is_selected: Mapped[bool] = mapped_column(Boolean, nullable=False)

    # product info
    product_id: Mapped[Optional[UUID]] = mapped_column(UUID(as_uuid=True))
    product_name: Mapped[Optional[str]] = mapped_column(String(255))
    product_status: Mapped[Optional[str]] = mapped_column(String(50))

    # variant info
    variant_sku: Mapped[Optional[str]] = mapped_column(String(100))
    base_price: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2))
    current_price: Mapped[Optional[Numeric]] = mapped_column(Numeric(18, 2))
    stock_quantity: Mapped[Optional[int]] = mapped_column(Integer)
    variant_status: Mapped[Optional[str]] = mapped_column(String(50))
    attributes: Mapped[Optional[dict]] = mapped_column(JSONB)

    # image
    image_url: Mapped[Optional[str]] = mapped_column(String(1000))