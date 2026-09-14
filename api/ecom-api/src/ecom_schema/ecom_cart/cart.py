"""SQLAlchemy ORM for ecom_cart cart domain."""

from __future__ import annotations

from decimal import Decimal
from typing import Optional, List, TYPE_CHECKING

import sqlalchemy as sa
from sqlalchemy import Numeric, String, Index, ForeignKey, DateTime, Enum as SQLEnum, Integer, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base
from .types import CartStatusEnum

SCHEMA = "ecom_cart"

if TYPE_CHECKING:
    from .cart_item import CartItem
    from .cart_discount import CartDiscount


class Cart(Base):
    """Aggregate root for the cart bounded context.

    Owns all cart items within a shopping session. Exactly one active
    cart per user is enforced at the application/service layer.
    """

    __tablename__ = "cart"
    __table_args__ = {"schema": SCHEMA}

    user_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        nullable=False,
        index=True,
        comment="Reference to identity context — no FK across bounded contexts",
    )
    status: Mapped[CartStatusEnum] = mapped_column(
        SQLEnum(
            CartStatusEnum,
            name="cartstatusenum",
            schema=SCHEMA,
            native_enum=True,
            values_callable=lambda e: [x.value for x in e],
        ),
        default=CartStatusEnum.ACTIVE,
        nullable=False,
    )

    version: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False,
        comment="Optimistic locking — increment on each state change",
    )

    # ── relationships ────────────────────────────────────────────────────────
    items: Mapped[List["CartItem"]] = relationship(
        back_populates="cart",
        cascade="all, delete-orphan",
    )