from typing import List, Optional
from pydantic import BaseModel
from fluvius.data import UUID_TYPE
from fluvius.query import DomainQueryManager, DomainQueryResource, endpoint
from .state import ECOMCartStateManager
from .domain import ECOMCartServiceDomain
from fluvius.query.field import (
    StringField,
    UUIDField,
    IntegerField,
    DictField,
    BooleanField,
    JSONField,
    EnumField,
    FloatField
)
from . import scope


class ECOMCartQueryManager(DomainQueryManager):
    """Query manager for ECOM Cart domain (scaffold).

    Add resources/endpoints in this module as needed.
    """

    __data_manager__ = ECOMCartStateManager

    class Meta(DomainQueryManager.Meta):
        prefix = ECOMCartServiceDomain.Meta.namespace
        tags = ECOMCartServiceDomain.Meta.tags


resource = ECOMCartQueryManager.register_resource
endpoint = ECOMCartQueryManager.register_endpoint

@resource("cart-item-list")
class CartItemListQuery(DomainQueryResource):
    @classmethod
    def base_query(cls, context, scope):
        profile_id = context.profile._id
        return {"user_id": profile_id}

    class Meta(DomainQueryResource.Meta):
        include_all = True
        allow_meta_view = True
        allow_item_view = True
        allow_list_view = True
        auth_required = True

        excluded_fields = ('_creator', '_deleted', '_etag', '_updater')

        backend_model = "cart_item"

    cart_id: Optional[str] = StringField("Resource ID", source="cart_id")
    product_variant_id: Optional[str] = StringField("Product Variant ID", source="product_variant_id")
    quantity: Optional[int] = IntegerField("Star Rating", source="quantity")
    unit_price: Optional[float] = FloatField("Unit Price", source="unit_price")
    final_price: Optional[float] = FloatField("Final Price", source="final_price")
    is_selected: Optional[bool] = BooleanField("Is Selected", source="is_selected")

@resource("cart-summary")
class CartSummaryQuery(DomainQueryResource):
    @classmethod
    def base_query(cls, context, scope):
        profile_id = context.profile._id
        return {"user_id": profile_id}

    class Meta(DomainQueryResource.Meta):
        include_all = True
        allow_meta_view = True
        allow_item_view = True
        allow_list_view = True
        auth_required = True

        excluded_fields = ("_creator", "_deleted", "_etag", "_updater")

        backend_model = "_cart_summary"

    user_id: Optional[str] = StringField("User ID", source="user_id")
    status: Optional[str] = StringField("Cart Status", source="status")
    version: Optional[int] = IntegerField("Version", source="version")
    total_items: Optional[int] = IntegerField("Total Items", source="total_items")
    selected_total_amount: Optional[float] = FloatField(
        "Selected Total Amount",
        source="selected_total_amount",
    )

@resource("cart-item-detail")
class CartItemDetailQuery(DomainQueryResource):
    @classmethod
    def base_query(cls, context, scope):
        profile_id = context.profile._id
        return {"user_id": profile_id}

    class Meta(DomainQueryResource.Meta):
        include_all = True
        allow_meta_view = True
        allow_item_view = True
        allow_list_view = True
        auth_required = True

        excluded_fields = ("_creator", "_deleted", "_etag", "_updater", "user_id")

        backend_model = "_cart_item_detail"

    cart_id: Optional[str] = StringField("Cart ID", source="cart_id")
    product_variant_id: Optional[str] = StringField(
        "Product Variant ID", source="product_variant_id"
    )
    user_id: Optional[str] = StringField("User ID", source="user_id")
    quantity: Optional[int] = IntegerField("Quantity", source="quantity")
    unit_price: Optional[float] = FloatField("Unit Price", source="unit_price")
    final_price: Optional[float] = FloatField("Final Price", source="final_price")
    is_selected: Optional[bool] = BooleanField("Is Selected", source="is_selected")

    product_id: Optional[str] = StringField("Product ID", source="product_id")
    product_name: Optional[str] = StringField("Product Name", source="product_name")
    product_status: Optional[str] = StringField("Product Status", source="product_status")

    variant_sku: Optional[str] = StringField("Variant SKU", source="variant_sku")
    base_price: Optional[float] = FloatField("Base Price", source="base_price")
    current_price: Optional[float] = FloatField("Current Price", source="current_price")
    stock_quantity: Optional[int] = IntegerField("Stock Quantity", source="stock_quantity")
    variant_status: Optional[str] = StringField("Variant Status", source="variant_status")
    attributes: Optional[dict] = DictField("Attributes", source="attributes")

    image_url: Optional[str] = StringField("Image URL", source="image_url")