"""SQLAlchemy ORM for ecom_message message domain."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, Optional, TYPE_CHECKING

import sqlalchemy as sa
from sqlalchemy import DateTime, ForeignKey, Integer, Index, String, Text, Numeric, Enum as SQLEnum, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import Base
from .types import MessageRoleEnum, MessageIntentEnum

SCHEMA = "ecom_message"

if TYPE_CHECKING:
    from .conversation import Conversation
    from .chat_recommendation import Recommendation


class Message(Base):
    """Entity within the Conversation aggregate.
 
    Always accessed through its parent ``Conversation`` aggregate root.
    Captures both user utterances and assistant replies with intent tagging.
    """
 
    __tablename__ = "message"
    __table_args__ = {"schema": SCHEMA}
 
    conversation_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey(f"{SCHEMA}.conversation._id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    sequence_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        comment="Ordering of messages within a conversation",
    )
    role: Mapped[MessageRoleEnum] = mapped_column(
        SQLEnum(
            MessageRoleEnum,
            name="messageroleenum",
            schema=SCHEMA,
            native_enum=True,
            values_callable=lambda e: [x.value for x in e],
        ),
        nullable=False,
    )
    content: Mapped[Optional[str]] = mapped_column(
        Text,
        comment="Raw text content of the message",
    )
    intent: Mapped[Optional[MessageIntentEnum]] = mapped_column(
        SQLEnum(
            MessageIntentEnum,
            name="messageintentenum",
            schema=SCHEMA,
            native_enum=True,
            values_callable=lambda e: [x.value for x in e],
        ),
        comment="Classified intent — only populated for user role messages",
    )
 
    # ── relationships ────────────────────────────────────────────────────────
    conversation: Mapped["Conversation"] = relationship(back_populates="messages")
    recommendation: Mapped[Optional["Recommendation"]] = relationship(
        back_populates="message",
        uselist=False,
        cascade="all, delete-orphan",
    )