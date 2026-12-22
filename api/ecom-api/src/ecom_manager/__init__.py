# """
# TECOMTP Manager Module

# Provides management functionality for the ECOM module.
# """

# from .entrypoint import ecom_manager

# __all__ = ["ecom_manager"]


from fluvius.fastapi import (
    create_app,
    configure_authentication,
    configure_domain_manager,
    configure_query_manager)

from fluvius.navis.domain import WorkflowDomain, WorkflowQueryManager
from fluvius.fastapi.auth_mock import FluviusMockProfileProvider
from fluvius.mcp import configure_mcp_server
# from fluvius_beam import configure_beam_client
# Import the loan application process workflow
# from . import process
from ecom_domain import ecom_client, ecom_product, ecom_message, ecom_ai, ecom_discuss, ecom_cart
from .jwt_provider import JWTAuthProvider
# from ecom_domain.ecom_ai.neo4j_client import setup as neo4j_setup
# from ecom_domain.ecom_ai.ai_client import init_client as init_ai_client
# import logging
# from fastapi import APIRouter
# from fastapi.responses import JSONResponse



domains = (
    'ecom_domain.ecom_client.ECOMClientServiceDomain',
    'ecom_domain.ecom_product.ECOMProductServiceDomain',
    'ecom_domain.ecom_message.ECOMMessageServiceDomain',
    'ecom_domain.ecom_ai.ECOMAIServiceDomain',
    'ecom_domain.ecom_discuss.ECOMDiscussServiceDomain',
    'ecom_domain.ecom_cart.ECOMCartServiceDomain'
    # WorkflowDomain,
    # 'rfx_idm.IDMDomain',
    # 'rfx_user.UserProfileDomain',
    # 'rfx_message.RFXMessageServiceDomain',
    # 'kitchen_task.KitchenTaskDomain',
    # 'fluvius_beam.FluviusBeamDomain',
)

queries = (
    'ecom_domain.ecom_client.ECOMClientQueryManager',
    'ecom_domain.ecom_product.ECOMProductQueryManager',
    'ecom_domain.ecom_message.ECOMMessageQueryManager',
    'ecom_domain.ecom_discuss.ECOMDiscussQueryManager',
    'ecom_domain.ecom_cart.ECOMCartQueryManager',
    # WorkflowQueryManager,
    # 'rfx_idm.IDMQueryManager',
    # 'rfx_user.UserProfileQueryManager',
    # 'rfx_message.RFXMessageServiceQueryManager',
    # 'kitchen_task.KitchenTaskQueryManager',
    # 'fluvius_beam.FluviusBeamQueryManager',
)

app = create_app(root_path='/api/v1') \
    | configure_authentication(auth_profile_provider=JWTAuthProvider) \
    | configure_domain_manager(*domains) \
    | configure_query_manager(*queries) \
    | configure_mcp_server()


import asyncio
from contextlib import asynccontextmanager

from ecom_domain.ecom_ai import startup as ai_startup

_fluvius_lifespan = app.router.lifespan_context


@asynccontextmanager
async def lifespan(app_):
    async with _fluvius_lifespan(app_) as state:
        await asyncio.to_thread(ai_startup.warmup)  # doesn't block the event loop
        try:
            yield state
        finally:
            ai_startup.teardown()


app.router.lifespan_context = lifespan