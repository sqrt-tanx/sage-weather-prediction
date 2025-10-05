"""Health check endpoints"""

from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Weather Multi-Parameter Prediction API",
        "status": "active",
        "note": "This API fetches data dynamically for each location",
        "endpoints": {
            "predict": "POST /weather/predict - Predict weather for any location and date",
            "health": "GET /health - Check API health status"
        }
    }


@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "mode": "dynamic_location_based",
        "timestamp": datetime.now().isoformat()
    }