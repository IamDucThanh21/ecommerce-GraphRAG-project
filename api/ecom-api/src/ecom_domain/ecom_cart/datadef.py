"""Data definitions for ecom_cart.

Define DTOs, events, and state schemas here. Left minimal for scaffold.
"""

from typing import Optional
from fluvius.data import DataModel, UUID_TYPE
from pydantic import Field


class CreateCartData(DataModel):
    """Create a new active cart for the current user. If an active cart
    already exists, it is returned instead of creating a duplicate."""

    pass  # no input fields — cart is derived entirely from user_id in context

class AddCartItemData(DataModel):
    """Add a product variant to the current user's active cart. Price is
    resolved server-side from the variant's current sale price — never
    trusted from client input."""

    product_variant_id: UUID_TYPE = Field(
        ..., description="ID of the product variant to add."
    )
    quantity: int = Field(..., description="Quantity to add.", gt=0)

class UpdateCartItemQuantityData(DataModel):
    """Update the quantity of an existing cart item."""

    cart_item_id: UUID_TYPE = Field(..., description="ID of the cart item to update.")
    quantity: int = Field(..., description="New quantity.", gt=0)

class RemoveCartItemData(DataModel):
    """Remove an item from the user's cart."""

    cart_item_id: UUID_TYPE = Field(..., description="ID of the cart item to remove.")