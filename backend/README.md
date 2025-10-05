# Weather Multi-Parameter Prediction API

A FastAPI-based service that predicts future weather conditions (temperature, humidity, wind speed, precipitation, and cloud cover) based on historical NASA POWER meteorological data.

## Features

- 🌡️ **Multi-Parameter Predictions**: Predict temperature, humidity, wind speed, precipitation, and cloud cover
- 📊 **Historical Analysis**: Analyze weather patterns for any month/day combination  
- 🚀 **FastAPI**: Modern, fast web framework with automatic API documentation
- 🔗 **NASA POWER Integration**: Fetches real meteorological data from NASA's POWER API
- 📈 **Statistical Analysis**: Provides detailed statistics including mean, min, max, and standard deviation
- 🔧 **Flexible Parameters**: Request specific parameters or all available data
- ⚡ **Smart Caching**: Dynamically loads only requested parameters to optimize performance

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run the Application
```bash
python main.py
```

The API will be available at `http://localhost:8000`

### 3. View API Documentation
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### POST /predict
Predict weather parameters for any location and future date.

**Request (all parameters - default):**
```json
{
  "date": "2026-10-20",
  "latitude": 23.8103,
  "longitude": 90.4125
}
```

**Request (specific parameters):**
```json
{
  "date": "2026-10-20",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "parameters": "T2M,RH2M,WS2M"
}
```

**Request (single parameter):**
```json
{
  "date": "2026-10-20",
  "latitude": 51.5074,
  "longitude": -0.1278,
  "parameters": "T2M"
}
```

**Response:**
```json
{
  "target_date": "2026-10-20",
  "location": {
    "latitude": 23.8103,
    "longitude": 90.4125
  },
  "requested_parameters": ["T2M", "RH2M", "WS2M", "PRECTOTCORR", "CLOUD_AMT"],
  "predictions": {
    "T2M": {
      "parameter_code": "T2M",
      "name": "temperature",
      "display_name": "Temperature at 2 Meters",
      "unit": "°C",
      "value": 24.85,
      "sample_count": 42,
      "statistics": {
        "min_value": 19.2,
        "max_value": 29.1,
        "std_value": 2.45
      },
      "year_range": "1981-2025"
    }
  }
}
```

### GET /health
Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "mode": "dynamic_location_based",
  "timestamp": "2025-09-26T10:30:00"
}
```

## How It Works

1. **Location-Based Fetching**: For each request, retrieves historical weather data from NASA POWER API for the specified coordinates and parameters
2. **Data Processing**: Cleans data by removing missing values (-999.0) per parameter  
3. **Pattern Matching**: For a target date like "2026-10-20", finds all historical October 20th records for that location
4. **Multi-Parameter Analysis**: Calculates mean and statistics for each requested parameter independently
5. **Prediction**: Returns location-specific predictions with confidence metrics for all requested parameters

## Available Parameters

| Code | Name | Unit | Description |
|------|------|------|-------------|
| `T2M` | temperature | °C | Temperature at 2 Meters |
| `RH2M` | humidity | % | Relative Humidity at 2 Meters |
| `WS2M` | wind_speed | m/s | Wind Speed at 2 Meters |
| `PRECTOTCORR` | precipitation | mm/day | Precipitation Corrected |
| `CLOUD_AMT` | cloud_cover | % | Cloud Amount |

## Parameter Options

- **All parameters (default)**: Omit `parameters` field or use `"parameters": "all"`
- **Specific parameters**: Use comma-separated codes like `"parameters": "T2M,RH2M"`  
- **Single parameter**: Use single code like `"parameters": "T2M"`

## Architecture

The application follows a modular design:

- `data_fetcher.py` - NASA API integration
- `data_processor.py` - CSV parsing and data cleaning  
- `date_analyzer.py` - Historical analysis and prediction logic
- `main.py` - FastAPI application and endpoints

## Example Usage

```bash
# Start the server
python main.py

# Predict all parameters for Dhaka, Bangladesh
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{"date": "2026-12-25", "latitude": 23.8103, "longitude": 90.4125}'

# Predict specific parameters for New York City
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{"date": "2026-12-25", "latitude": 40.7128, "longitude": -74.0060, "parameters": "T2M,RH2M"}'

# Predict temperature only for London
curl -X POST "http://localhost:8000/predict" \
     -H "Content-Type: application/json" \
     -d '{"date": "2026-12-25", "latitude": 51.5074, "longitude": -0.1278, "parameters": "T2M"}'
```

## Data Source

This application uses the NASA POWER (Prediction Of Worldwide Energy Resources) API, which provides:
- Daily meteorological data from 1981 to present
- Global coverage with 0.5° x 0.625° spatial resolution  
- Multiple weather parameters: temperature, humidity, wind speed, precipitation, cloud cover
- High-quality, satellite-derived data

## Configuration

The API works dynamically for any global location:
- **Coordinates**: Any valid latitude (-90 to 90) and longitude (-180 to 180)
- **Parameters**: All available (T2M, RH2M, WS2M, PRECTOTCORR, CLOUD_AMT) or user-specified
- **Time Range**: 1981-present (based on NASA POWER data availability)
- **Server**: localhost:8000 (configurable)

No hardcoded locations - the API fetches data dynamically for each request location.

## Error Handling

The API includes comprehensive error handling for:
- Invalid date formats
- Invalid parameter codes
- Missing historical data for specific parameters
- NASA API connectivity and validation errors
- Data processing errors

## Development

To extend functionality:
1. Add new analysis methods to `date_analyzer.py`
2. Create additional endpoints in `main.py`
3. Extend data processing capabilities in `data_processor.py`
