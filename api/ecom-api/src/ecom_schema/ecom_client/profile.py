"""SQLAlchemy ORM for ecom_user profile domain."""

from __future__ import annotations

from datetime import datetime

import sqlalchemy as sa
from sqlalchemy import ARRAY, Boolean, DateTime, Enum as SQLEnum, ForeignKey, String, Index, text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from typing import List, Optional, TYPE_CHECKING
import uuid

from . import Base
from .types import UserStatusEnum, AddressType

if TYPE_CHECKING:
    from .user import User

SCHEMA = "ecom_client"

class Profile(Base):
    """User profile definition within an organization."""

    __tablename__ = "profile"

    access_tags: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))
    active: Mapped[Optional[bool]] = mapped_column(Boolean)

    address: Mapped[Optional[str]] = mapped_column(String(1024))

    picture_id: Mapped[Optional[uuid.UUID]] = mapped_column(UUID(as_uuid=True))
    birthdate: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    expiration_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    gender: Mapped[Optional[str]] = mapped_column(String(1024))

    language: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))
    last_login: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    name__family: Mapped[Optional[str]] = mapped_column(String(1024))
    name__given: Mapped[Optional[str]] = mapped_column(String(1024))
    name__middle: Mapped[Optional[str]] = mapped_column(String(1024))
    name__prefix: Mapped[Optional[str]] = mapped_column(String(1024))
    name__suffix: Mapped[Optional[str]] = mapped_column(String(1024))

    # realm: Mapped[Optional[str]] = mapped_column(
    #     String(255), ForeignKey(f"{SCHEMA}.realm.key")
    # )
    # svc_access: Mapped[Optional[str]] = mapped_column(String(1024))
    # svc_secret: Mapped[Optional[str]] = mapped_column(String(1024))
    # user_tag: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))

    telecom__email: Mapped[Optional[str]] = mapped_column(String(1024))
    # telecom__fax: Mapped[Optional[str]] = mapped_column(String(1024))
    telecom__phone: Mapped[Optional[str]] = mapped_column(String(1024))

    tfa_method: Mapped[Optional[str]] = mapped_column(String(1024))
    tfa_token: Mapped[Optional[str]] = mapped_column(String(1024))
    two_factor_authentication: Mapped[Optional[bool]] = mapped_column(Boolean)

    upstream_user_id: Mapped[Optional[uuid.UUID]] = mapped_column(UUID(as_uuid=True))
    user_type: Mapped[Optional[str]] = mapped_column(String(1024))
    username: Mapped[Optional[str]] = mapped_column(String(1024))

    verified_email: Mapped[Optional[str]] = mapped_column(String(1024))
    verified_phone: Mapped[Optional[str]] = mapped_column(String(1024))
    primary_language: Mapped[Optional[str]] = mapped_column(String(255))
    # npi: Mapped[Optional[str]] = mapped_column(String(255))
    # verified_npi: Mapped[Optional[str]] = mapped_column(String(255))

    last_sync: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    is_super_admin: Mapped[Optional[bool]] = mapped_column(Boolean)
    # system_tag: Mapped[Optional[List[str]]] = mapped_column(ARRAY(String))
    status: Mapped[UserStatusEnum] = mapped_column(
        SQLEnum(
            UserStatusEnum,
            name="userstatusenum",
            schema=SCHEMA,
        ),
        nullable=False,
    )
    preferred_name: Mapped[Optional[str]] = mapped_column(String(255))
    default_theme: Mapped[Optional[str]] = mapped_column(String(255))

    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey(f"{SCHEMA}.user._id"), nullable=True
    )
    current_profile: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("false")
    )
    # organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(
    #     UUID(as_uuid=True), ForeignKey(f"{SCHEMA}.organization._id"), nullable=True
    # )

    user: Mapped[Optional["User"]] = relationship(back_populates="profiles")
    supplier_profile: Mapped[Optional["SupplierProfile"]] = relationship(back_populates="profile")
    # organization: Mapped[Optional["Organization"]] = relationship(
    #     back_populates="profiles"
    # )
    # realm_entry: Mapped[Optional["Realm"]] = relationship(
    #     back_populates="profiles"
    # )
    status_history: Mapped[List["ProfileStatus"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan"
    )
    roles: Mapped[List["ProfileRole"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan"
    )
    # locations: Mapped[List["ProfileLocation"]] = relationship(
    #     back_populates="profile", cascade="all, delete-orphan"
    # )
    # invitations: Mapped[List["Invitation"]] = relationship(
    #     back_populates="profile", cascade="all"
    # )
    # group_links: Mapped[List["ProfileGroup"]] = relationship(back_populates="profile")

    addresses: Mapped[List["ProfileAddress"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan"
    )


# class ProfileLocation(Base):
#     """Stores device / geo information for a profile."""

#     __tablename__ = "profile_location"

#     _iid: Mapped[Optional[uuid.UUID]] = mapped_column(UUID(as_uuid=True))
#     profile_id: Mapped[uuid.UUID] = mapped_column(
#         UUID(as_uuid=True), ForeignKey(f"{SCHEMA}.profile._id"), nullable=False
#     )
#     app_name: Mapped[Optional[str]] = mapped_column(String(255))
#     app_version: Mapped[Optional[str]] = mapped_column(String(15))
#     device_id: Mapped[Optional[str]] = mapped_column(String(255))
#     device_type: Mapped[Optional[str]] = mapped_column(String(255))
#     ip_address: Mapped[Optional[str]] = mapped_column(String(15))
#     lat: Mapped[Optional[float]] = mapped_column()
#     lng: Mapped[Optional[float]] = mapped_column()

#     profile: Mapped["Profile"] = relationship(back_populates="locations")
class ProfileAddress(Base):
    """Delivery address definition for a profile."""

    __tablename__ = "profile_address"
    __table_args__ = (Index("ux_address_profile_default", "profile_id", unique=True, postgresql_where=text("is_default = true")),
                      {"schema": SCHEMA},)

    profile_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey(f"{SCHEMA}.profile._id"), nullable=False
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False)  # tên gợi nhớ: "Nhà riêng", "Công ty"
    city: Mapped[str] = mapped_column(String(255), nullable=False)
    ward: Mapped[str] = mapped_column(String(255), nullable=False)
    address_detail: Mapped[str] = mapped_column(String(2048), nullable=False)

    address_type: Mapped[AddressType] = mapped_column(
        SQLEnum(
            AddressType,
            name="address_type",
            schema=SCHEMA,
            values_callable=lambda obj: [e.value for e in obj],
        ),
        nullable=False,
        default=AddressType.HOME,
    )

    # --- recipient info: gắn liền với địa chỉ, không phải với profile ---
    recipient_name: Mapped[str] = mapped_column(String(255), nullable=False)
    recipient_phone: Mapped[str] = mapped_column(String(32), nullable=False)
    recipient_email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    is_default: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    profile: Mapped["Profile"] = relationship(back_populates="addresses")


class ProfileStatus(Base):
    """Audit log of profile status transitions."""

    __tablename__ = "profile_status"

    profile_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey(f"{SCHEMA}.profile._id"), nullable=False
    )
    src_state: Mapped[UserStatusEnum] = mapped_column(
        SQLEnum(
            UserStatusEnum,
            name="userstatusenum",
            schema=SCHEMA,
        ),
        nullable=False,
    )
    dst_state: Mapped[UserStatusEnum] = mapped_column(
        SQLEnum(
            UserStatusEnum,
            name="userstatusenum",
            schema=SCHEMA,
        ),
        nullable=False,
    )
    note: Mapped[Optional[str]] = mapped_column(String(1024))

    profile: Mapped["Profile"] = relationship(back_populates="status_history")


class ProfileRole(Base):
    """Role assignments for a profile."""

    __tablename__ = "profile_role"

    profile_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey(f"{SCHEMA}.profile._id")
    )
    role_key: Mapped[Optional[str]] = mapped_column(String(255))
    role_id: Mapped[Optional[uuid.UUID]] = mapped_column(UUID(as_uuid=True))
    role_source: Mapped[Optional[str]] = mapped_column(String(255))

    profile: Mapped[Optional["Profile"]] = relationship(back_populates="roles")

