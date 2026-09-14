from fluvius.domain.state import DataAccessManager
from ecom_schema import EcomConnector


class ECOMCartStateManager(DataAccessManager):
    __connector__ = EcomConnector
    __automodel__ = True
