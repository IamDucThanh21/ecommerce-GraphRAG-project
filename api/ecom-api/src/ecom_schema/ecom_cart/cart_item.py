"""SQLAlchemy ORM for ecom_cart cart_item domain."""

from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

import sqlalchemy as sa
from sqlalchemy import Numeric, Integer, Index, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base

SCHEMA = "ecom_cart"

if TYPE_CHECKING:
    from .cart import Cart


class CartItem(Base):
    """Individual line item within a cart.

    References product_variant from the product bounded context by ID only;
    price fields are snapshotted at add-time to detect drift before checkout.
    """

    __tablename__ = "cart_item"
    __table_args__ = {"schema": SCHEMA}

    cart_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey(f"{SCHEMA}.cart._id"),
        nullable=False,
        index=True,
    )

    product_variant_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        nullable=False,
        index=True,
        comment="Reference to product context — no FK across bounded contexts",
    )
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    unit_price: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        comment="Price snapshot at time added to cart",
    )
    final_price: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        comment="unit_price after discount/promotion applied",
    )
    is_selected: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    # ── relationships ────────────────────────────────────────────────────────
    cart: Mapped["Cart"] = relationship(back_populates="items")