import os
from ecom_schema._meta import logger
from . import SCHEMA


from alembic_utils.pg_view import PGView
from alembic_utils.replaceable_entity import register_entities

cart_summary_view = PGView(
    schema=SCHEMA,
    signature="_cart_summary",
    definition=f"""
    SELECT
        c._id,
        c._created,
        c._updated,
        c._creator,
        c._updater,
        c._deleted,
        c._etag,
        c._realm,
        c.user_id,
        c.status,
        c.version,
        -- total number of distinct line items in cart (not sum of quantity)
        (
            SELECT COUNT(*)
            FROM "{SCHEMA}".cart_item AS ci
            WHERE ci.cart_id  = c._id
              AND ci._deleted IS NULL
        )                                                           AS total_items,
        -- provisional payable total, only counting selected items
        (
            SELECT COALESCE(SUM(ci.final_price), 0)
            FROM "{SCHEMA}".cart_item AS ci
            WHERE ci.cart_id     = c._id
            AND ci.is_selected = true
            AND ci._deleted   IS NULL
        )                                                           AS selected_total_amount
    FROM "{SCHEMA}".cart AS c
    WHERE c._deleted IS NULL
    ORDER BY c._created DESC;
    """
)

cart_item_detail_view = PGView(
    schema=SCHEMA,  # ecom_cart
    signature="_cart_item_detail",
    definition=f"""
    SELECT
        ci._id,
        ci._created,
        ci._updated,
        ci.cart_id,
        c.user_id                                                   AS user_id,
        ci.product_variant_id,
        ci.quantity,
        ci.unit_price,
        ci.final_price,
        ci.is_selected,

        -- product info
        p._id                                                       AS product_id,
        p.name                                                      AS product_name,
        p.status                                                    AS product_status,

        -- variant info
        pv.sku                                                      AS variant_sku,
        pv.base_price                                               AS base_price,
        pv.price                                                    AS current_price,
        pv.stock_quantity                                           AS stock_quantity,
        pv.status                                                   AS variant_status,
        pv.attributes                                                AS attributes,

        -- primary image for this variant
        (
            SELECT pi.image_url
            FROM "ecom_product".product_image AS pi
            WHERE pi.variant_id  = pv._id
              AND pi._deleted   IS NULL
            LIMIT 1
        )                                                            AS image_url
    FROM "ecom_cart".cart_item                AS ci
    JOIN "ecom_cart".cart                     AS c                                -- thêm JOIN này
        ON c._id = ci.cart_id
        AND c._deleted IS NULL
    JOIN "ecom_product".product_variant       AS pv
        ON pv._id = ci.product_variant_id
       AND pv._deleted IS NULL
    JOIN "ecom_product".product               AS p
        ON p._id = pv.product_id
       AND p._deleted IS NULL
    WHERE ci._deleted IS NULL
    ORDER BY ci._created DESC;
    """
)

def register_pg_entities(allow_flag):
    if not allow_flag:
        logger.info('REGISTER_PG_ENTITIES is disabled or not set.')
        return
    logger.info('Registering PG entities for ecom_cart')
    register_entities([
        cart_summary_view,
        cart_item_detail_view,
    ])


register_pg_entities(os.environ.get('REGISTER_PG_ENTITIES'))