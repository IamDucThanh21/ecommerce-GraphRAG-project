"""Type enums and helpers for ecom_cart (placeholder)."""

from enum import Enum


class CartStatusEnum(str, Enum):
    ACTIVE = "active"
    ABANDONED = "abandoned"
    COMPLETED = "completed"
