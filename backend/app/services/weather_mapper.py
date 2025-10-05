"""Weather parameter mapping and validation utilities"""

from typing import Dict, Any, Tuple, Optional
from .scoring_config import WEATHER_PARAMETER_MAPPING, BACKEND_TO_FRONTEND_MAPPING


class WeatherMapper:
    """Handles mapping between frontend/backend parameter names and user preference parsing"""
    
    @staticmethod
    def extract_weather_values(predictions: Dict[str, Any]) -> Dict[str, float]:
        """
        Extract weather values from backend prediction data.
        
        Args:
            predictions: Weather prediction data with backend parameter keys
            
        Returns:
            Dictionary mapping frontend parameter names to their predicted values
        """
        weather_values = {}
        
        for frontend_param, backend_key in WEATHER_PARAMETER_MAPPING.items():
            if backend_key in predictions:
                prediction_data = predictions[backend_key]
                if isinstance(prediction_data, dict) and 'value' in prediction_data:
                    weather_values[frontend_param] = float(prediction_data['value'])
                elif isinstance(prediction_data, (int, float, str)):
                    # Handle case where value is directly stored
                    weather_values[frontend_param] = float(prediction_data)
                    
        return weather_values
    
    @staticmethod
    def parse_user_preference(preference_data: Any) -> Optional[Tuple[float, float]]:
        """
        Parse user preference data into min/max range.
        
        Args:
            preference_data: Can be [min, max] for temperature or [min, max, label] for others
            
        Returns:
            Tuple of (min_value, max_value) or None if invalid
        """
        if not isinstance(preference_data, list):
            return None
            
        try:
            if len(preference_data) >= 2:
                min_val = float(preference_data[0])
                max_val = float(preference_data[1])
                return (min_val, max_val)
        except (ValueError, TypeError):
            pass
            
        return None
    
    @staticmethod
    def extract_user_preferences(user_preferences: Dict[str, Any]) -> Dict[str, Tuple[float, float]]:
        """
        Extract and validate user preferences for all weather parameters.
        
        Args:
            user_preferences: Raw user preferences from frontend
            
        Returns:
            Dictionary mapping parameter names to (min, max) tuples
        """
        parsed_preferences = {}
        
        for param_name in WEATHER_PARAMETER_MAPPING.keys():
            if param_name in user_preferences:
                preference_range = WeatherMapper.parse_user_preference(
                    user_preferences[param_name]
                )
                if preference_range is not None:
                    parsed_preferences[param_name] = preference_range
                    
        return parsed_preferences
    
    @staticmethod
    def extract_importance_weights(user_preferences: Dict[str, Any]) -> Dict[str, str]:
        """
        Extract importance weights from user preferences.
        
        Args:
            user_preferences: Raw user preferences containing weights dict
            
        Returns:
            Dictionary mapping parameter names to importance levels
        """
        weights = {}
        
        if 'weights' in user_preferences:
            weight_data = user_preferences['weights']
            for param_name in WEATHER_PARAMETER_MAPPING.keys():
                if param_name in weight_data:
                    # Convert numeric weight (1-5) back to importance level
                    weight_value = weight_data[param_name]
                    importance_level = WeatherMapper._convert_numeric_to_importance(weight_value)
                    weights[param_name] = importance_level
                    
        return weights
    
    @staticmethod
    def _convert_numeric_to_importance(weight_value: int) -> str:
        """Convert numeric weight (1-5) back to importance level string"""
        weight_mapping = {
            1: "Optional",
            2: "Minor", 
            3: "Standard",
            4: "Major",
            5: "Critical"
        }
        return weight_mapping.get(weight_value, "Standard")