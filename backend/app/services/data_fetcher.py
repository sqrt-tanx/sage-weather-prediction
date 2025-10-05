"""
Data fetcher module for NASA POWER API
Handles API calls to retrieve meteorological data
"""

import requests
from typing import Optional
from datetime import datetime


class WeatherDataFetcher:
    """Handles fetching weather data from NASA POWER API"""
    
    def __init__(self):
        self.base_url = "https://power.larc.nasa.gov/api/temporal/daily/point"
        self.default_params = {
            "community": "RE",
            "format": "CSV"
        }
        self.default_parameters = ['T2M', 'RH2M', 'WS2M', 'PRECTOTCORR', 'CLOUD_AMT', 'SNODP', 'T2M_MAX', 'T2M_MIN']
    
    def fetch_data(
        self, 
        latitude: float = 23.8103, 
        longitude: float = 90.4125,
        start_date: str = "19810101",
        end_date: Optional[str] = None,
        parameters: Optional[list] = None
    ) -> str:
        """
        Fetch weather data from NASA POWER API
        
        Args:
            latitude: Latitude coordinate
            longitude: Longitude coordinate  
            start_date: Start date in YYYYMMDD format
            end_date: End date in YYYYMMDD format (defaults to current date)
            parameters: List of parameters to fetch (defaults to all supported params)
            
        Returns:
            Raw CSV data as string
            
        Raises:
            requests.RequestException: If API call fails
            ValueError: If response is invalid or parameters are invalid
        """
        if end_date is None:
            end_date = datetime.now().strftime("%Y%m%d")
        
        if parameters is None:
            parameters = self.default_parameters
        
        # Convert parameters list to comma-separated string
        parameters_str = ",".join(parameters)
        
        params = {
            **self.default_params,
            "parameters": parameters_str,
            "latitude": latitude,
            "longitude": longitude,
            "start": start_date,
            "end": end_date
        }
        
        try:
            response = requests.get(self.base_url, params=params, timeout=30)
            
            # Handle NASA API validation errors
            if response.status_code == 422:
                try:
                    error_data = response.json()
                    error_message = error_data.get("messages", ["Unknown parameter error"])[0]
                    raise ValueError(f"NASA API parameter error: {error_message}")
                except (ValueError, KeyError):
                    # If JSON parsing fails, use raw response
                    raise ValueError(f"NASA API parameter validation failed: {response.text}")
            
            response.raise_for_status()
            
            if not response.text:
                raise ValueError("Empty response from NASA API")
                
            # Basic validation - check if at least one parameter is in response
            if not any(param in response.text for param in parameters):
                raise ValueError("Invalid response from NASA API - no requested parameters found")
                
            return response.text
            
        except requests.RequestException as e:
            raise requests.RequestException(f"Failed to fetch data from NASA API: {e}")
        except Exception as e:
            raise ValueError(f"Error processing API response: {e}")

    def fetch_elevation(self, latitude: float, longitude: float) -> Optional[float]:
        """
        Fetches elevation for a given coordinate using the Open-Elevation API's GET endpoint.
        See: https://github.com/Jorl17/open-elevation/blob/master/docs/api.md
        """
        elevation_url = "https://api.open-elevation.com/api/v1/lookup"
        params = {
            "locations": f"{latitude},{longitude}"
        }
        try:
            response = requests.get(elevation_url, params=params, timeout=15)
            response.raise_for_status()
            data = response.json()
            
            # The API returns a list of results, we only need the first one
            if "results" in data and isinstance(data["results"], list) and data["results"]:
                elevation = data["results"][0].get("elevation")
                if elevation is not None:
                    return float(elevation)
            
            print(f"Warning: Elevation not found in API response for {latitude}, {longitude}")
            return None
        except requests.RequestException as e:
            print(f"Could not fetch elevation data from Open-Elevation: {e}")
            return None
        except (ValueError, KeyError) as e:
            print(f"Error parsing elevation data from Open-Elevation: {e}")
            return None


# Convenience function for simple usage
def fetch_weather_data(latitude: float = 23.8103, longitude: float = 90.4125, parameters: Optional[list] = None) -> str:
    """
    Simple function to fetch weather data with default parameters
    
    Args:
        latitude: Latitude coordinate
        longitude: Longitude coordinate  
        parameters: List of parameters to fetch (defaults to all supported)
    
    Returns:
        Raw CSV data as string
    """
    fetcher = WeatherDataFetcher()
    return fetcher.fetch_data(latitude, longitude, parameters=parameters)