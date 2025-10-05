"""
FastAPI application for weather prediction
Provides REST API endpoint for weather predictions based on historical data
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

from .api import api_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)



# Initialize FastAPI app
app = FastAPI(
    title="Weather Multi-Parameter Prediction API",
    description="Predict future weather conditions for any location based on historical meteorological data from NASA POWER",
    version="2.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],         # List of allowed origins
    allow_credentials=True,        # Allow cookies to be included in requests
    allow_methods=["*"],           # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],           # Allow all headers
)

# Include API router
app.include_router(api_router)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)