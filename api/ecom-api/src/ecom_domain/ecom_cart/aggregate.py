from fluvius.domain.aggregate import Aggregate, action
from fluvius.data import serialize_mapping, UUID_GENR
from .types import CartStatusEnum


class ECOMCartAggregate(Aggregate):
    """Aggregate root for ecom_cart domain.

    Implement cart-related actions here. Left as pass for scaffold.
    """

    async def _resolve_variant_price(self, *, product_variant_id):
        """Fetch current sale price for a variant from ecom_product context.
        Falls back to base_price if no active sale price is set.

        Cross-bounded-context read — goes through product's query layer,
        not a direct FK join, per DDD boundary rules.
        """
        variant = await self.statemgr.find_one("product_variant", where={"_id": str(product_variant_id)})
        if variant is None:
            raise ValueError(f"Product variant {product_variant_id} not found in ecom_product schema.")
        
        # Use sale price if set, otherwise fall back to base price
        unit_price = variant.price if variant.price is not None else variant.base_price
        return unit_price

    @action("cart-created", resources="cart")
    async def get_or_create_cart(self, *, user_id):
        """Return the user's active cart, creating one if none exists.
        Enforces one active cart per user."""

        existing = await self.statemgr.exist(
            "cart",
            where=dict(user_id=user_id, status=CartStatusEnum.ACTIVE.value),
        )
        if existing is not None:
            return existing

        cart_id = UUID_GENR()

        cart = self.init_resource(
            "cart",
            dict(status=CartStatusEnum.ACTIVE.value, version=1),
            _id=cart_id,
            user_id=user_id,
        )
        await self.statemgr.insert(cart)
        return cart

    @action("cart-item-added", resources="cart")
    async def add_cart_item(self, *, cart_id, user_id, data):
        """Add a product variant to cart, merging quantity if it already
        exists. Price resolved server-side, never from client payload."""

        cart = await self.statemgr.find_one("cart", where={"_id": str(cart_id)})
        if cart is None or cart.user_id != user_id:
            raise PermissionError("Cart not found or does not belong to current user.")

        product_variant_id = data.get("product_variant_id")
        quantity = data.get("quantity")

        unit_price = await self._resolve_variant_price(
            product_variant_id=product_variant_id
        )

        existing_item = await self.statemgr.exist(
            "cart_item",
            where=dict(cart_id=cart_id, product_variant_id=product_variant_id),
        )

        if existing_item is not None:
            new_quantity = existing_item.quantity + quantity
            existing_item = await self.statemgr.update(
                existing_item,
                quantity=new_quantity,
                unit_price=unit_price,  # refresh in case price changed since first add
                final_price=unit_price * new_quantity,
            )
            return existing_item

        item_id = UUID_GENR()
        item = self.init_resource(
            "cart_item",
            dict(product_variant_id=product_variant_id, quantity=quantity),
            _id=item_id,
            cart_id=cart_id,
            unit_price=unit_price,
            final_price=unit_price * quantity,
            is_selected=True,
        )
        await self.statemgr.insert(item)
        return item
    
    @action("cart-item-quantity-updated", resources="cart")
    async def update_cart_item_quantity(self, *, cart_id, user_id, data):
        cart = await self.statemgr.find_one("cart", where={"_id": str(cart_id)})
        if cart is None or cart.user_id != user_id:
            raise PermissionError("Cart not found or does not belong to current user.")

        cart_item_id = data.get("cart_item_id")
        item = await self.statemgr.find_one("cart_item", where={"_id": str(cart_item_id)})
        if item is None or item.cart_id != cart_id:
            raise ValueError("Cart item not found in this cart.")

        new_quantity = data.get("quantity")
        new_item = await self.statemgr.update(
            item,
            quantity=new_quantity,
            final_price=item.unit_price * new_quantity,
        )
        return new_item

    @action("cart-item-removed", resources="cart")
    async def remove_cart_item(self, *, cart_id, user_id, data):
        """Remove a cart item. Validates cart ownership before mutation."""

        cart = await self.statemgr.find_one("cart", where={"_id": str(cart_id)})
        if cart is None or cart.user_id != user_id:
            raise PermissionError("Cart not found or does not belong to current user.")

        cart_item_id = data.get("cart_item_id")
        item = await self.statemgr.exist("cart_item", where={"_id": str(cart_item_id)})
        if item is None or item.cart_id != cart_id:
            raise ValueError("Cart item not found in this cart.")

        await self.statemgr.remove(item)
        return dict(cart_item_id=cart_item_id, removed=True)

    