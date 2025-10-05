"""Weather service orchestration layer"""

from fastapi import HTTPException
import logging
from typing import Dict, Any, List

from ..models import PredictionRequest, PredictionResponse
from ..config.parameters import (
    parse_parameters_string, 
    validate_parameters, 
    format_prediction_response
)
from .data_fetcher import WeatherDataFetcher
from .data_processor import WeatherDataProcessor
from .date_analyzer import WeatherDateAnalyzer

logger = logging.getLogger(__name__)


class WeatherService:
    """Service class for weather prediction business logic"""
    
    def __init__(self):
        self.data_fetcher = WeatherDataFetcher()
        self.data_processor = WeatherDataProcessor()
        self.date_analyzer = WeatherDateAnalyzer()
    
    async def predict_weather(self, request: PredictionRequest) -> PredictionResponse:
        """
        Orchestrate weather prediction process
        
        Args:
            request: PredictionRequest with target date, location, and optional parameters
            
        Returns:
            PredictionResponse with weather predictions for all requested parameters
        """
        # Parse and validate requested parameters
        requested_params = parse_parameters_string(request.parameters)

        # Validate parameter codes
        invalid_params = validate_parameters(requested_params)
        if invalid_params:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid parameter codes: {', '.join(invalid_params)}. Valid codes: T2M, RH2M, WS2M, PRECTOTCORR, CLOUD_AMT, SNODP, T2M_MAX, T2M_MIN"
            )
        
        # Fetch and process historical data
        historical_data = await self._fetch_and_process_data(request, requested_params)
        
        # Generate predictions
        prediction_result = self.date_analyzer.predict_temperature(
            historical_data, request.date, requested_params
        )
        
        # Check if prediction was successful
        if prediction_result.get("error"):
            raise HTTPException(
                status_code=404,
                detail=prediction_result["error"]
            )
        
        # Format the predictions with human-readable names and units
        formatted_predictions = {}
        for param_code, pred_data in prediction_result["predictions"].items():
            formatted_predictions[param_code] = format_prediction_response(param_code, pred_data)
        
        # Convert processed data to JSON-serializable format for API response
        nasa_api_data = self.data_processor.dataframe_to_dict(historical_data, include_summary=True)
        
        return PredictionResponse(
            target_date=prediction_result["target_date"],
            location={"latitude": request.latitude, "longitude": request.longitude},
            requested_parameters=requested_params,
            predictions=formatted_predictions,
            nasa_data=nasa_api_data
        )

    # ADD THIS NEW METHOD WITHOUT CHANGING ANYTHING ELSE
    async def predict_multiple_dates_efficiently(
        self, 
        latitude: float,
        longitude: float,
        target_dates: List[str],
        parameters: str = "T2M,RH2M,WS2M,PRECTOTCORR,CLOUD_AMT"
    ) -> Dict[str, PredictionResponse]:
        """
        Efficiently predict weather for multiple dates using single data fetch
        
        Args:
            latitude: Latitude coordinate
            longitude: Longitude coordinate  
            target_dates: List of target dates in YYYY-MM-DD format
            parameters: Comma-separated parameter string
            
        Returns:
            Dictionary mapping date -> PredictionResponse
        """
        try:
            print(f"Efficient multi-date prediction for {len(target_dates)} dates", flush=True)
            print(f"Target dates: {target_dates}", flush=True)
            
            # Parse and validate parameters
            requested_params = parse_parameters_string(parameters)
            invalid_params = validate_parameters(requested_params)
            
            if invalid_params:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid parameter codes: {', '.join(invalid_params)}. Valid codes: T2M, RH2M, WS2M, PRECTOTCORR, CLOUD_AMT, SNODP, T2M_MAX, T2M_MIN"
                )
            
            # SINGLE FETCH: Get the historical weather data once
            print("Fetching historical weather data once for all dates...", flush=True)
            
            # Create a temporary request object for data fetching
            temp_request = PredictionRequest(
                date=target_dates[0],  # Use first date as placeholder
                latitude=latitude,
                longitude=longitude,
                parameters=parameters
            )
            
            # Use existing method to fetch and process data
            historical_data = await self._fetch_and_process_data(temp_request, requested_params)
            print(f"Historical weather data fetched. Shape: {historical_data.shape}", flush=True)
            
            # MULTIPLE ANALYSIS: Analyze the same data for different target dates
            predictions = {}
            
            for target_date in target_dates:
                try:
                    print(f"Analyzing data for target date: {target_date}", flush=True)
                    
                    # Use the same historical data but analyze for different target date
                    prediction_result = self.date_analyzer.predict_temperature(
                        historical_data, target_date, requested_params
                    )
                    
                    if prediction_result.get("error"):
                        print(f"Error in prediction for {target_date}: {prediction_result['error']}", flush=True)
                        continue
                    
                    # Format the predictions using existing method
                    formatted_predictions = {}
                    for param_code, pred_data in prediction_result["predictions"].items():
                        formatted_predictions[param_code] = format_prediction_response(param_code, pred_data)
                    
                    # Convert processed data to JSON-serializable format
                    nasa_api_data = self.data_processor.dataframe_to_dict(historical_data, include_summary=True)
                    
                    # Create PredictionResponse using existing structure
                    prediction_response = PredictionResponse(
                        target_date=prediction_result["target_date"],
                        location={"latitude": latitude, "longitude": longitude},
                        requested_parameters=requested_params,
                        predictions=formatted_predictions,
                        nasa_data=nasa_api_data
                    )
                    
                    predictions[target_date] = prediction_response
                    print(f"✓ Prediction completed for {target_date}", flush=True)
                    
                except Exception as e:
                    print(f"✗ Error processing {target_date}: {e}", flush=True)
                    continue
            
            print(f"Completed predictions for {len(predictions)} out of {len(target_dates)} dates", flush=True)
            return predictions
            
        except Exception as e:
            logger.error(f"Error in multi-date prediction: {e}")
            raise HTTPException(
                status_code=500,
                detail=f"Failed to predict multiple dates: {str(e)}"
            )
    
    async def _fetch_and_process_data(self, request: PredictionRequest, requested_params: list) -> Any:
        """Fetch and process historical weather data"""
        logger.info(f"Fetching data for location ({request.latitude}, {request.longitude}) with parameters: {requested_params}")
        
        try:
            raw_data = self.data_fetcher.fetch_data(
                latitude=request.latitude,
                longitude=request.longitude,
                parameters=requested_params
            )
            
            # Process the data
            historical_data = self.data_processor.process_raw_data(raw_data, requested_params)
            
            logger.info(f"Successfully loaded {len(historical_data)} records for location ({request.latitude}, {request.longitude})")
            return historical_data
            
        except ValueError as e:
            # Handle NASA API parameter validation errors
            if "NASA API parameter error" in str(e):
                raise HTTPException(status_code=422, detail=str(e))
            else:
                raise HTTPException(status_code=400, detail=str(e))
        except Exception as e:
            logger.error(f"Error fetching data for location ({request.latitude}, {request.longitude}): {e}")
            raise HTTPException(status_code=500, detail=f"Failed to fetch data: {str(e)}")