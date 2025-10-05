"""Response models for weather prediction API"""

from pydantic import BaseModel
from typing import Optional, Dict, List, Any


class PredictionResponse(BaseModel):
    """Response model for weather prediction"""
    target_date: str
    location: Dict[str, float]  # {"latitude": 23.8, "longitude": 90.4}
    requested_parameters: List[str]
    predictions: Dict
    nasa_data: Optional[Dict[str, Any]] = None  # Processed NASA API response data
    error: Optional[str] = None