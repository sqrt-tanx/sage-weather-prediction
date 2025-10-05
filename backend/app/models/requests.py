"""Request models for weather prediction API"""

from pydantic import BaseModel, field_validator
from datetime import datetime
from typing import Optional, Dict, Any

class ActivityRequest(BaseModel):
    activity: str

class PredictionRequest(BaseModel):
    """Request model for weather prediction"""
    date: str
    latitude: float
    longitude: float
    parameters: Optional[str] = None
    
    @field_validator('date')
    @classmethod
    def validate_date_format(cls, v):
        """Validate date format is YYYY-MM-DD"""
        try:
            datetime.strptime(v, "%Y-%m-%d")
            return v
        except ValueError:
            raise ValueError("Date must be in YYYY-MM-DD format")
    
    @field_validator('latitude')
    @classmethod
    def validate_latitude(cls, v):
        """Validate latitude is between -90 and 90"""
        if not -90 <= v <= 90:
            raise ValueError("Latitude must be between -90 and 90")
        return v
    
    @field_validator('longitude')
    @classmethod
    def validate_longitude(cls, v):
        """Validate longitude is between -180 and 180"""
        if not -180 <= v <= 180:
            raise ValueError("Longitude must be between -180 and 180")
        return v
    
    @field_validator('parameters')
    @classmethod
    def validate_parameters_format(cls, v):
        """Basic validation of parameters string format"""
        if v is None:
            return v
        
        # Allow 'all' or comma-separated parameter codes
        if v.lower().strip() == 'all':
            return v
        
        # Check for basic format (letters, numbers, commas, no special chars)
        import re
        if not re.match(r'^[A-Za-z0-9,_\s]+$', v):
            raise ValueError("Parameters must be comma-separated codes (e.g., 'T2M,RH2M')")
        
        return v

class DashboardRequest(BaseModel):
    activity: str
    location: Dict[str, float]
    weather_prediction: Dict[str, Any]
    user_preferences: Dict[str, Any]

class ScoreCalculationRequest(BaseModel):
    """Request model for calculating overall weather suitability score"""
    # Weather prediction parameters
    date: str  # YYYY-MM-DD format
    latitude: float
    longitude: float
    # User preferences and weights
    user_preferences: Dict[str, Any]  # e.g., {"temperature": [20, 28], "humidity": [31, 60, "Moderate"]}
    importance_weights: Dict[str, str]  # e.g., {"temperature": "Critical", "humidity": "Major"}
    
    @field_validator('date')
    @classmethod
    def validate_date_format(cls, v):
        """Validate date format is YYYY-MM-DD"""
        try:
            datetime.strptime(v, "%Y-%m-%d")
            return v
        except ValueError:
            raise ValueError("Date must be in YYYY-MM-DD format")
    
    @field_validator('latitude')
    @classmethod
    def validate_latitude(cls, v):
        """Validate latitude is between -90 and 90"""
        if not -90 <= v <= 90:
            raise ValueError("Latitude must be between -90 and 90")
        return v
    
    @field_validator('longitude')
    @classmethod
    def validate_longitude(cls, v):
        """Validate longitude is between -180 and 180"""
        if not -180 <= v <= 180:
            raise ValueError("Longitude must be between -180 and 180")
        return v

class DashboardOptionsRequest(BaseModel):
    """Request model for dashboard options analysis"""
    activity: str
    location: Dict[str, float]
    weather_prediction: Dict[str, Any]
    user_preferences: Dict[str, Any]
    
    class Config:
        json_schema_extra = {
            "example": {
                "activity": "Picnic Lunch",
                "location": {
                    "latitude": 23.8103,
                    "longitude": 90.4125
                },
                "weather_prediction": {
                    "target_date": "2025-12-15",
                    "location": {
                        "latitude": 23.8103,
                        "longitude": 90.4125
                    },
                    "requested_parameters": [
                        "T2M",
                        "RH2M", 
                        "WS2M",
                        "PRECTOTCORR",
                        "CLOUD_AMT"
                    ],
                    "predictions": {
                        "T2M": {
                            "parameter_code": "T2M",
                            "name": "temperature",
                            "display_name": "Temperature at 2 Meters",
                            "unit": "°C",
                            "value": 26.04,
                            "sample_count": 44,
                            "statistics": {
                                "min_value": 23.58,
                                "max_value": 29.0,
                                "std_value": 1.29
                            },
                            "year_range": "1981-2024"
                        },
                        "RH2M": {
                            "parameter_code": "RH2M",
                            "name": "humidity",
                            "display_name": "Relative Humidity at 2 Meters",
                            "unit": "%",
                            "value": 80.27,
                            "sample_count": 44,
                            "statistics": {
                                "min_value": 52.64,
                                "max_value": 95.46,
                                "std_value": 9.73
                            },
                            "year_range": "1981-2024"
                        },
                        "WS2M": {
                            "parameter_code": "WS2M",
                            "name": "wind_speed",
                            "display_name": "Wind Speed at 2 Meters",
                            "unit": "m/s",
                            "value": 1.49,
                            "sample_count": 44,
                            "statistics": {
                                "min_value": 0.76,
                                "max_value": 3.34,
                                "std_value": 0.62
                            },
                            "year_range": "1981-2024"
                        },
                        "PRECTOTCORR": {
                            "parameter_code": "PRECTOTCORR",
                            "name": "precipitation",
                            "display_name": "Precipitation Corrected",
                            "unit": "mm/day",
                            "value": 5.84,
                            "sample_count": 44,
                            "statistics": {
                                "min_value": 0.0,
                                "max_value": 113.22,
                                "std_value": 18.17
                            },
                            "year_range": "1981-2024"
                        },
                        "CLOUD_AMT": {
                            "parameter_code": "CLOUD_AMT",
                            "name": "cloud_cover",
                            "display_name": "Cloud Amount",
                            "unit": "%",
                            "value": 44.44,
                            "sample_count": 41,
                            "statistics": {
                                "min_value": 0.0,
                                "max_value": 99.9,
                                "std_value": 35.95
                            },
                            "year_range": "1984-2024"
                        }
                    },
                    "error": None
                },
                "user_preferences": {
                    "temperature": [18, 25],
                    "humidity": ["Low", 0, 40, "Low (0-40%)"],
                    "wind": ["Calm", 0, 5, "Calm / Light breeze (0-5 m/s)"],
                    "rainfall": ["None", 0, 0, "No rain (0 mm/day)"],
                    "cloud": ["Clear", 0, 25, "Clear skies (0-25%)"],
                    "snowfall": ["None", 0, 0, "No snow (0 mm/day)"],
                    "weights": {
                        "temperature": 4,
                        "humidity": 3,
                        "wind": 2,
                        "rainfall": 5,
                        "cloud": 2,
                        "snowfall": 1
                    }
                }
            }
        }