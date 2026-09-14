"""Command definitions for ecom_cart domain (scaffold).

Add command classes here. Methods are left as pass for now.
"""
from fluvius.data import serialize_mapping, UUID_GENR
from .domain import ECOMCartServiceDomain
from . import datadef

Command = ECOMCartServiceDomain.Command

class CreateCartCommand(Command):
    """Create (or return existing) active cart for the current user."""

    Data = datadef.CreateCartData

    class Meta:
        key = "create-cart"
        description = "Create a new cart, or return the existing active cart."
        resources = ("cart",)
        resource_init = True
        tags = ["cart"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        user_id = agg.get_context().user_id

        result = await agg.get_or_create_cart(user_id=user_id)

        yield agg.create_response(
            serialize_mapping(result),
            _type="cart-service-response",
        )

class AddCartItemCommand(Command):
    """Add an item to the user's cart."""

    Data = datadef.AddCartItemData

    class Meta:
        key = "add-cart-item"
        description = "Add a product variant to the user's cart."
        resources = ("cart",)
        resource_init = False
        tags = ["cart", "cart-item"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        data = serialize_mapping(payload)
        user_id = agg.get_context().user_id
        cart_id = agg.get_aggroot().identifier

        result = await agg.add_cart_item(cart_id=cart_id, user_id=user_id, data=data)

        yield agg.create_response(
            serialize_mapping(result),
            _type="cart-item-service-response",
        )

class UpdateCartItemQuantityCommand(Command):
    """Update quantity of an item in the user's cart."""

    Data = datadef.UpdateCartItemQuantityData

    class Meta:
        key = "update-cart-item-quantity"
        description = "Update quantity of a cart item."
        resources = ("cart",)
        resource_init = False
        tags = ["cart", "cart-item"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        data = serialize_mapping(payload)
        user_id = agg.get_context().user_id
        cart_id = agg.get_aggroot().identifier

        print(user_id)

        result = await agg.update_cart_item_quantity(
            cart_id=cart_id, user_id=user_id, data=data
        )

        yield agg.create_response(
            serialize_mapping(result),
            _type="cart-item-service-response",
        )

class RemoveCartItemCommand(Command):
    """Remove an item from the user's cart."""

    Data = datadef.RemoveCartItemData

    class Meta:
        key = "remove-cart-item"
        description = "Remove an item from the user's cart."
        resources = ("cart",)
        resource_init = False
        tags = ["cart", "cart-item"]
        auth_required = True
        policy_required = False

    async def _process(self, agg, stm, payload):
        data = serialize_mapping(payload)
        user_id = agg.get_context().user_id
        cart_id = agg.get_aggroot().identifier

        result = await agg.remove_cart_item(cart_id=cart_id, user_id=user_id, data=data)

        yield agg.create_response(
            serialize_mapping(result),
            _type="cart-item-service-response",
        )