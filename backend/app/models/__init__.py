"""Weather prediction models package"""

from .requests import PredictionRequest, ActivityRequest, DashboardOptionsRequest
from .responses import PredictionResponse

__all__ = ["PredictionRequest", "PredictionResponse", "ActivityRequest", "DashboardOptionsRequest"]