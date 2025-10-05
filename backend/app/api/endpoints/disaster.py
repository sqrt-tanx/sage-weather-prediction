"""
Disaster Analysis API Endpoint
Provides disaster risk assessment for heatwaves, cold waves, and floods
"""

from fastapi import APIRouter, HTTPException, Query
from datetime import datetime, timedelta
from typing import Dict, Any
import logging

from ...models import PredictionRequest
from ...services.disaster_analysis import DisasterAnalysisService
from ...services.weather_service import WeatherService
from ...services.date_analyzer import WeatherDateAnalyzer
from ...services.data_fetcher import WeatherDataFetcher
from ...services.data_processor import WeatherDataProcessor


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/disaster", tags=["Disaster Analysis"])

# Initialize services
weather_service = WeatherService()
date_analyzer = WeatherDateAnalyzer()
data_fetcher = WeatherDataFetcher()
data_processor = WeatherDataProcessor()
# Pass the date_analyzer to the disaster service
disaster_analyzer = DisasterAnalysisService(date_analyzer=date_analyzer)


@router.post("/analyze")
async def analyze_disasters(
    latitude: float = Query(..., description="Latitude of location", ge=-90, le=90),
    longitude: float = Query(..., description="Longitude of location", ge=-180, le=180),
    start_date: str = Query(..., description="Start date (YYYY-MM-DD)"),
    forecast_days: int = Query(default=7, ge=1, le=14, description="Number of forecast days")
):
    """
    Analyze disaster risks (heatwave, cold wave, flood) for a location.
    
    Returns comprehensive risk assessment including:
    - Heatwave risk with heat index calculations
    - Cold wave risk with wind chill calculations
    - Flood risk based on rainfall and soil conditions
    """
    logger.info(f"Analyzing disasters for ({latitude}, {longitude}) from {start_date} for {forecast_days} days")
    
    try:
        logger.debug("Step 1: Validating date format")
        # Validate date format
        try:
            analysis_date = datetime.strptime(start_date, '%Y-%m-%d')
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

        # --- Refactored Data Fetching ---
        logger.debug("Step 2: Fetching full historical data for analysis")
        raw_data = data_fetcher.fetch_data(latitude, longitude)
        historical_data_df = data_processor.process_raw_data(raw_data)
        logger.info(f"Fetched and processed {len(historical_data_df)} historical records.")
        # ---

        logger.debug("Step 3: Building date list for forecast API call")
        # Build list of dates for which we need forecast data
        forecast_dates = []
        for day_offset in range(forecast_days):
            forecast_date = analysis_date + timedelta(days=day_offset)
            forecast_dates.append(forecast_date.strftime('%Y-%m-%d'))
        
        logger.info(f"🎯 Fetching forecast data for {len(forecast_dates)} dates.")
        
        logger.debug("Step 4: Calling weather_service.predict_multiple_dates_efficiently for forecast")
        parameters = "T2M,RH2M,WS2M,PRECTOTCORR,GWETTOP,T2M_MAX,T2M_MIN"
        predictions_dict = await weather_service.predict_multiple_dates_efficiently(
            latitude=latitude,
            longitude=longitude,
            target_dates=forecast_dates, # Only fetch forecast dates now
            parameters=parameters
        )
        
        if not predictions_dict:
            logger.warning("Weather service returned no predictions for the forecast period.")
            raise HTTPException(status_code=404, detail="Unable to fetch forecast data")
        
        logger.debug(f"Step 5: Extracting forecast data from {len(predictions_dict)} predictions")
        
        forecast_data = []
        for date_str in forecast_dates:
            if date_str in predictions_dict:
                prediction = predictions_dict[date_str]
                preds = prediction.predictions
                
                forecast_data.append({
                    'date': date_str,
                    'temperature': preds.get('T2M', {}).get('value', 25),
                    'humidity': preds.get('RH2M', {}).get('value', 60),
                    'wind_speed': preds.get('WS2M', {}).get('value', 2),
                    'precipitation': preds.get('PRECTOTCORR', {}).get('value', 0),
                    'soil_wetness': preds.get('GWETTOP', {}).get('value', 0.4),
                    'max_temperature': preds.get('T2M_MAX', {}).get('value', 25),
                    'min_temperature': preds.get('T2M_MIN', {}).get('value', 25)
                })
        
        if not forecast_data:
            logger.warning("Could not extract any forecast data points from predictions.")
            raise HTTPException(status_code=404, detail="Unable to process forecast data")
        
        logger.info(f"✅ Successfully extracted {len(forecast_data)} forecast records")
        
        logger.debug("Step 6: Fetching elevation data")
        elevation = data_fetcher.fetch_elevation(latitude, longitude)
        logger.info(f"Elevation for ({latitude}, {longitude}): {elevation} meters")

        logger.debug("Step 7: Calling disaster_analyzer.analyze_all_disasters")
        # Perform disaster analysis, now passing the full historical dataset
        analysis_result = disaster_analyzer.analyze_all_disasters(
            forecast_data=forecast_data,
            current_date=analysis_date,
            elevation=elevation,
            historical_data=historical_data_df # Pass the full dataframe
        )
        
        logger.debug("Step 8: Formatting final response")
        # Add location info
        analysis_result['location'] = {
            'latitude': latitude,
            'longitude': longitude
        }
        analysis_result['forecast_days'] = forecast_days
        
        logger.info("Disaster analysis completed successfully.")
        return analysis_result
    
    except HTTPException:
        # Re-raise HTTPException to return proper error responses
        raise
    except Exception as e:
        logger.error(f"An unexpected error occurred in disaster analysis: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"An unexpected internal server error occurred: {str(e)}")
