from fluvius.domain import Domain, SQLDomainLogStore

from .state import ECOMCartStateManager
from .aggregate import ECOMCartAggregate

from ._meta import config


class ECOMCartServiceDomain(Domain):
    __namespace__ = config.NAMESPACE
    __statemgr__ = ECOMCartStateManager
    __aggregate__ = ECOMCartAggregate
    __log_store__ = SQLDomainLogStore


class EcomCartResponse(ECOMCartServiceDomain.Response):
    pass

class EcomCartMessage(ECOMCartServiceDomain.Message):
    pass

class CartServiceResponse(ECOMCartServiceDomain.Response):
    pass

class CartServiceMessage(ECOMCartServiceDomain.Message):
    pass

class CartItemServiceResponse(ECOMCartServiceDomain.Response):
    pass

class CartItemServiceMessage(ECOMCartServiceDomain.Message):
    pass
