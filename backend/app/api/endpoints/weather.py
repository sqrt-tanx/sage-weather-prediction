"""Weather prediction endpoints"""

from fastapi import APIRouter, HTTPException
import logging
from ...models import PredictionRequest, PredictionResponse
from ...services.weather_service import WeatherService

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

# Initialize weather service
weather_service = WeatherService()


@router.post("/predict", response_model=PredictionResponse)
async def predict_weather(request: PredictionRequest):
    """
    Predict weather parameters for a future date based on historical data for any location
    
    Args:
        request: PredictionRequest with target date, location, and optional parameters
        
    Returns:
        PredictionResponse with weather predictions for all requested parameters
    """
    logger.info(f"Predicting weather for {request.date} at ({request.latitude}, {request.longitude}) with parameters: {request.parameters}")
    try:
        return await weather_service.predict_weather(request)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error predicting weather for {request.date} at ({request.latitude}, {request.longitude}): {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )