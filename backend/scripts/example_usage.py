# Example usage script for the Weather Prediction API

import requests
import json
from datetime import datetime, timedelta

# API base URL
BASE_URL = "http://localhost:8000"

def test_health():
    """Test the health endpoint"""
    response = requests.get(f"{BASE_URL}/health")
    print("=== Health Check ===")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    print()

def test_prediction(date_str, lat, lon, parameters=None):
    """Test weather prediction for a specific date and location"""
    payload = {
        "date": date_str,
        "latitude": lat,
        "longitude": lon
    }
    if parameters:
        payload["parameters"] = parameters
        
    response = requests.post(f"{BASE_URL}/predict", json=payload)
    
    print(f"=== Prediction for {date_str} at ({lat}, {lon}) ===")
    if parameters:
        print(f"Parameters: {parameters}")
    else:
        print("Parameters: all (default)")
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        location = result['location']
        print(f"Location: {location['latitude']}, {location['longitude']}")
        print(f"Requested Parameters: {', '.join(result['requested_parameters'])}")
        
        for param_code, pred in result['predictions'].items():
            print(f"\n{pred['display_name']}:")
            print(f"  Value: {pred['value']} {pred['unit']}")
            print(f"  Sample Count: {pred['sample_count']}")
            if pred.get('statistics'):
                stats = pred['statistics']
                print(f"  Range: {stats['min_value']} - {stats['max_value']} {pred['unit']}")
                print(f"  Std Dev: {stats['std_value']} {pred['unit']}")
            if pred.get('error'):
                print(f"  Error: {pred['error']}")
    else:
        print(f"Error: {response.text}")
    print()


def main():
    """Main example function"""
    print("Weather Prediction API - Example Usage")
    print("=" * 50)
    
    # Test health
    try:
        test_health()
    except requests.RequestException as e:
        print(f"Failed to connect to API: {e}")
        print("Make sure the server is running: python main.py")
        return
    
    # Test various predictions for different locations
    test_locations_and_params = [
        # (date, lat, lon, params, description)
        ("2026-01-01", 23.8103, 90.4125, None, "Dhaka, Bangladesh - All parameters"),
        ("2026-07-04", 40.7128, -74.0060, "all", "New York City, USA - All parameters"),  
        ("2026-12-25", 51.5074, -0.1278, "T2M,RH2M", "London, UK - Temperature and humidity"),
        ("2026-10-20", 35.6762, 139.6503, "T2M", "Tokyo, Japan - Temperature only"),
        ("2026-06-15", -33.8688, 151.2093, "WS2M,PRECTOTCORR,CLOUD_AMT", "Sydney, Australia - Weather parameters"),
    ]
    
    for date, lat, lon, params, description in test_locations_and_params:
        print(f"--- {description} ---")
        try:
            test_prediction(date, lat, lon, params)
        except requests.RequestException as e:
            print(f"Failed to get prediction for {date} at ({lat}, {lon}): {e}")
    
    # Test invalid parameter
    print("=== Testing Invalid Parameter ===")
    try:
        test_prediction("2026-01-01", 23.8103, 90.4125, "T2M,INVALID_PARAM")
    except requests.RequestException as e:
        print(f"Request failed as expected: {e}")
    print()
    
    # Test invalid coordinates
    print("=== Testing Invalid Coordinates ===")
    try:
        test_prediction("2026-01-01", 95.0, 200.0, "T2M")  # Invalid lat/lon
    except requests.RequestException as e:
        print(f"Request failed as expected: {e}")
    print()

if __name__ == "__main__":
    main()