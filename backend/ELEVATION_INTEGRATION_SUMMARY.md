# Disaster Analysis - Backend Elevation Integration

## Summary of Changes

Successfully moved ALL elevation fetching and flood risk calculation to the backend, simplifying the frontend to only display data.

---

## Backend Changes

### 1. **disaster_analysis.py** - Added Elevation Integration

#### New Dependencies:

```python
import requests  # For Open-Elevation API calls
```

#### New Method: `fetch_elevation()`

```python
def fetch_elevation(self, latitude: float, longitude: float) -> Optional[float]:
    """
    Fetch elevation data from Open-Elevation API.
    Returns elevation in meters, or None if fetch fails.
    """
```

- Fetches elevation from `https://api.open-elevation.com/api/v1/lookup`
- 10-second timeout
- Robust error handling
- Logs all operations

#### Updated Method: `analyze_flood_risk()`

**New Parameters:**

- `latitude: Optional[float] = None`
- `longitude: Optional[float] = None`

**Enhanced Logic:**

1. **Fetches elevation** if coordinates provided
2. **Calculates elevation risk bonus:**

   - ≤10m (coastal): +30 points → "Very High" terrain risk
   - 10-50m (flood plain): +20 points → "High" terrain risk
   - 50-100m (moderate): +10 points → "Moderate" terrain risk
   - 100-200m (elevated): +5 points → "Low" terrain risk
   - > 200m (highland): +0 points → "Very Low" terrain risk

3. **Enhances base flood risk** with elevation factor
4. **Recalculates risk level** based on enhanced score
5. **Adds elevation-specific recommendations**

**New Return Fields:**

```python
{
    'elevation_data': {
        'elevation': int,           # meters above sea level
        'terrain_type': str,        # classification
        'terrain_risk': str,        # risk level
        'elevation_impact': int     # bonus points added
    },
    'max_rainfall_24h': float,      # for frontend display
    'total_rainfall': float,        # for frontend display
    # ... existing fields
}
```

#### Updated Method: `analyze_all_disasters()`

**New Parameters:**

- `latitude: Optional[float] = None`
- `longitude: Optional[float] = None`

Passes coordinates to flood analysis.

#### Updated Method: `_calculate_overall_risk()`

**New Parameters:**

- `latitude: Optional[float] = None`
- `longitude: Optional[float] = None`

Passes coordinates to flood analysis for overall risk calculation.

---

### 2. **disaster.py** (API Endpoint) - Simplified

**Updated Call:**

```python
analysis_result = disaster_analyzer.analyze_all_disasters(
    forecast_data=forecast_data,
    current_date=analysis_date,
    historical_rainfall=historical_rainfall,
    latitude=latitude,      # NEW: Pass coordinates
    longitude=longitude     # NEW: Pass coordinates
)
```

**Result:**

- Backend now returns complete flood analysis with elevation data
- No additional processing needed

---

## Frontend Changes

### **Disaster.jsx** - Massively Simplified

#### Removed (~150 lines):

1. ❌ `fetchElevation()` function
2. ❌ `calculateFloodRisk()` function (entire elevation calculation logic)
3. ❌ `elevation` state variable
4. ❌ All elevation fetching logic in `useEffect`
5. ❌ All flood risk enhancement logic

#### Simplified Logic:

```javascript
// Before: 2 API calls + client-side calculation
// 1. Fetch elevation from Open-Elevation
// 2. Fetch disaster data from backend
// 3. Calculate enhanced flood risk on frontend

// After: 1 API call, backend does everything
const response = await axios.post(`${backendUrl}/disaster/analyze`, null, {
  params: { latitude, longitude, start_date, forecast_days },
});
setDisasterData(response.data); // Done! ✅
```

#### What Frontend Now Does:

1. ✅ Fetches complete disaster analysis from backend
2. ✅ Caches data in sessionStorage
3. ✅ Displays data (no calculations)

---

## Data Flow

### Before (Complex):

```
Frontend:
  1. Get location from sessionStorage
  2. Fetch elevation from Open-Elevation API ⏳
  3. Fetch disaster data from backend ⏳
  4. Calculate elevation risk bonus 🧮
  5. Determine terrain type 🧮
  6. Recalculate risk level 🧮
  7. Add elevation-specific recommendations 🧮
  8. Display results
```

### After (Simple):

```
Backend:
  1. Receive request with lat/lon
  2. Fetch weather predictions
  3. Fetch elevation from Open-Elevation API ⏳
  4. Calculate complete flood risk (with elevation) 🧮
  5. Return comprehensive analysis

Frontend:
  1. Get location from sessionStorage
  2. Fetch complete analysis from backend ⏳
  3. Display results ✅
```

---

## Benefits

### ✅ **Cleaner Architecture**

- **Separation of concerns**: Business logic in backend, display in frontend
- **Single source of truth**: All calculations happen server-side

### ✅ **Better Performance**

- **Reduced frontend bundle size**: ~150 lines removed
- **Faster rendering**: No client-side calculations
- **Better caching**: Complete data cached, not partial

### ✅ **Improved Reliability**

- **Backend error handling**: Robust timeout and fallback logic
- **Consistent calculations**: Same algorithm for all clients
- **Easier debugging**: All logic in one place

### ✅ **Better Scalability**

- **API rate limiting**: Backend can implement caching/rate limiting for Open-Elevation
- **Load distribution**: Heavy calculations on server, not user's device
- **Easy updates**: Change algorithm once in backend, all clients benefit

---

## Testing Steps

1. **Restart backend server:**

   ```bash
   cd backend
   uv run uvicorn app.main:app --reload
   ```

2. **Test endpoint:**

   ```bash
   python test_disaster_endpoint.py
   ```

3. **Check frontend:**

   - Navigate to Dashboard → Disaster Analysis
   - Verify all three disaster types display
   - Check that flood analysis shows elevation data
   - Confirm recommendations include elevation-specific advice

4. **Verify elevation data:**
   - Look for "Elevation: XXXm" in footer
   - Check flood card shows "Terrain: [type]" and "Terrain Risk: [level]"
   - Ensure elevation-specific recommendations appear

---

## API Response Example

```json
{
  "analysis_date": "2025-10-10",
  "location": {"latitude": 23.8103, "longitude": 90.4125},
  "forecast_days": 7,
  "disasters": {
    "heatwave": { ... },
    "coldwave": { ... },
    "flood": {
      "disaster_type": "flood",
      "risk_level": "HIGH",
      "risk_score": 75,
      "max_rainfall_24h": 60.5,
      "total_rainfall": 120.3,
      "elevation_data": {
        "elevation": 8,
        "terrain_type": "coastal/low-lying",
        "terrain_risk": "Very High",
        "elevation_impact": 30
      },
      "recommendations": [
        "Location is in a high-risk flood zone (coastal/low-lying area)",
        "Consider evacuation plans for coastal flooding scenarios",
        "Monitor tide levels and storm surge warnings",
        "Avoid travel during heavy rainfall periods",
        "Monitor local flood warnings and emergency alerts"
      ]
    }
  },
  "overall_risk": { ... }
}
```

---

## Files Modified

### Backend:

1. `backend/app/services/disaster_analysis.py` (+80 lines)

   - Added `fetch_elevation()` method
   - Enhanced `analyze_flood_risk()` with elevation
   - Updated method signatures

2. `backend/app/api/endpoints/disaster.py` (+2 lines)
   - Pass lat/lon to analyzer

### Frontend:

1. `frontend/src/components/Dashboard/Disaster.jsx` (-150 lines)
   - Removed elevation fetching
   - Removed flood calculation
   - Simplified data fetching

**Net Change:** -68 lines, much cleaner architecture! 🎉
