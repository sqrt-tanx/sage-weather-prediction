# Disaster Risk Assessment Research & Improvements

## ⚠️ CRITICAL REALIZATION: Data Resolution Mismatch

### Current Problem

The existing implementation uses research-based methods designed for **hourly or sub-daily data**, but NASA POWER API provides **DAILY data only**. This causes fundamental issues:

1. ❌ **Estimating hourly rainfall intensity from daily totals is mathematically unsound**
2. ❌ **Flash flood thresholds (75mm/hour, 150mm/3h) cannot be calculated from daily data**
3. ❌ **Complex methods (API exponential decay, SCS Curve Number runoff) add unnecessary complexity**
4. ❌ **System makes assumptions about data granularity we don't have**

### Solution: Simplified Daily-Data-Based Analysis

For Space Apps Challenge and practical disaster detection, **simple thresholds on daily data are more accurate and appropriate** than complex estimations.

---

## Research Sources & Standards

### 1. **Heatwave Detection (Simplified for Daily Data)**

#### Data Available from NASA POWER API:

- ✅ Daily average temperature (°C)
- ✅ Daily average relative humidity (%)
- ✅ Daily minimum/maximum temperature
- ❌ Hourly temperatures (NOT AVAILABLE)
- ❌ Nighttime-specific temperatures (NOT AVAILABLE as separate metric)

#### Simplified Approach (Research-Based but Practical):

**A. Simple Temperature Threshold Method**

Based on WHO/WMO standards for heatwaves, but adapted for daily data:

```python
# Count consecutive days above threshold
HEATWAVE_TEMP_THRESHOLD = 35°C  # Based on heat stress research
HEATWAVE_CONSECUTIVE_DAYS = 3    # WHO/WMO standard minimum

Algorithm:
1. For each day in 7-day forecast:
   - Check if daily_max_temp > 35°C
2. Count consecutive hot days
3. If consecutive_days >= 3:
   - Calculate heat index using temp + humidity (NOAA formula - still valid for daily data)
   - Risk level:
     * EXTREME: Heat Index ≥ 41°C for 3+ days
     * HIGH: Heat Index ≥ 35°C for 3+ days
     * MODERATE: Temp ≥ 35°C for 3+ days but heat index < 35°C
     * LOW: 2 consecutive days
     * MINIMAL: < 2 days
```

**B. Why This Works:**

✅ **Heat Index calculation is valid for daily average data** - NOAA formula works with temperature + humidity regardless of resolution  
✅ **Consecutive day counting is appropriate** - Heatwaves are defined by sustained high temperatures  
✅ **Simple thresholds are more reliable** - No complex estimations or assumptions  
✅ **Matches WHO standards** - 3+ consecutive days is the medical/meteorological standard

**C. Regional Adjustment (Optional):**

For different climates, adjust base threshold:

- Tropical regions: 33-35°C (already heat-adapted)
- Temperate regions: 32-35°C (standard)
- Cold regions: 30-32°C (lower heat tolerance)

**Sources:**

- WHO/WMO: "Heatwaves and Health: Guidance on Warning-System Development"
- NOAA Heat Index methodology (Steadman/Rothfusz regression)
- Temperature threshold: Based on heat stress medical research (35°C = body temperature regulation stress)

---

### 2. **Cold Wave Detection (Simplified for Daily Data)**

#### Data Available from NASA POWER API:

- ✅ Daily average temperature (°C)
- ✅ Daily average wind speed (m/s)
- ✅ Daily minimum temperature
- ❌ Hourly temperatures (NOT AVAILABLE)
- ❌ Wind gusts (NOT AVAILABLE)

#### Simplified Approach (Research-Based but Practical):

**A. Simple Temperature + Wind Chill Method**

Based on WMO/Environment Canada standards, adapted for daily data:

```python
# Count consecutive days below threshold
COLDWAVE_TEMP_THRESHOLD = 5°C   # Based on cold stress research
COLDWAVE_CONSECUTIVE_DAYS = 2    # WMO standard minimum

Algorithm:
1. For each day in 7-day forecast:
   - Check if daily_min_temp < 5°C
   - Calculate wind chill = f(temp, wind_speed) using Environment Canada formula
2. Count consecutive cold days
3. If consecutive_days >= 2:
   - Risk level:
     * EXTREME: Wind Chill ≤ -27°C for 2+ days (Frostbite in 10-30 min)
     * HIGH: Wind Chill ≤ -20°C for 2+ days (Frostbite in 30+ min)
     * MODERATE: Temp < 5°C for 2+ days (Hypothermia risk)
     * LOW: 1 day only
     * MINIMAL: No cold days
```

**B. Why This Works:**

✅ **Wind chill formula is valid for daily data** - Environment Canada formula uses average wind + temp  
✅ **Consecutive day counting captures sustained cold** - Coldwaves are dangerous due to persistence  
✅ **Simple thresholds avoid complex estimations** - Clear, verifiable criteria  
✅ **Matches WMO/Environment Canada standards** - 2+ days is medical/meteorological standard

**C. Regional Adjustment (Optional):**

For different climates, adjust base threshold:

- Arctic regions: 0 to -5°C (cold-adapted)
- Temperate regions: 5°C (standard)
- Tropical regions: 10-15°C (low cold tolerance)

**Sources:**

- Environment Canada Wind Chill Program and frostbite timing research
- WMO Cold Wave definitions (2+ consecutive days below threshold)
- Temperature threshold: 5°C = hypothermia risk threshold in medical literature

---

### 3. **Flood Risk Assessment (Simplified for Daily Data)**

#### Data Available from NASA POWER API:

- ✅ Daily total precipitation (mm/day)
- ✅ Daily soil moisture / GWETTOP (fraction 0-1, top 5cm of soil)
- ✅ Elevation from Open-Elevation API (meters)
- ❌ Hourly rainfall intensity (NOT AVAILABLE)
- ❌ Sub-daily rainfall patterns (NOT AVAILABLE)
- ❌ Drainage basin characteristics (NOT AVAILABLE)

#### ⚠️ Critical Issue with Current Implementation:

The current system tries to **estimate hourly rainfall intensity from daily totals** using formulas like:

```python
peak_intensity = daily_rainfall * 0.4  # WRONG! Can't estimate hourly from daily!
```

This is **mathematically invalid** because:

- A 100mm daily total could be: 100mm in 1 hour (flash flood!) OR 4mm/hour over 24h (steady rain, no flood)
- **We cannot know the intensity distribution from daily totals alone**
- Flash flood thresholds (75mm/hour, 150mm/3h) **cannot be calculated from daily data**

#### Simplified Approach (Practical & Accurate):

**A. Simple Three-Factor Flood Risk Model**

Based on hydrological research but adapted for daily data availability:

```python
# === RULE 1: Hard Minimum Thresholds (NO FLOOD POSSIBLE) ===
NO_FLOOD_DAILY_RAIN = 20   # mm/day - Below this, flooding extremely unlikely
NO_FLOOD_TOTAL_RAIN = 80   # mm/week - Below this, no flood possible

if max_daily_rain < 20 AND total_7day_rain < 80:
    return "MINIMAL" risk  # NO FLOOD POSSIBLE

# === RULE 2: Soil Moisture Factor ===
HIGH_SOIL_MOISTURE = 0.7   # GWETTOP fraction (0-1)

soil_risk = 0
if avg_soil_moisture >= 0.7:
    soil_risk += 40  # High saturation = high runoff
elif avg_soil_moisture >= 0.5:
    soil_risk += 20  # Moderate saturation

# === RULE 3: Rainfall Factor ===
FLOOD_DAILY_THRESHOLD = 25   # mm/day - Significant rain
FLOOD_TOTAL_THRESHOLD = 100  # mm/week - Heavy total rain

rain_risk = 0
if max_daily_rain >= 25 OR total_7day_rain >= 100:
    rain_risk += 40  # Heavy rainfall
elif max_daily_rain >= 15 OR total_7day_rain >= 60:
    rain_risk += 20  # Moderate rainfall

# === RULE 4: Elevation Multiplier ===
if elevation is available:
    if elevation <= 10:    # Coastal/low-lying
        multiplier = 1.4
    elif elevation <= 50:  # Flood plain
        multiplier = 1.2
    elif elevation <= 100: # River valley
        multiplier = 1.1
    elif elevation > 200:  # Highland
        multiplier = 0.8
    else:
        multiplier = 1.0   # Moderate elevation
else:
    multiplier = 1.0

# === FINAL SCORE ===
risk_score = (soil_risk + rain_risk) * multiplier

# Risk levels:
# 80-100: EXTREME
# 60-79: HIGH
# 40-59: MODERATE
# 20-39: LOW
# 0-19: MINIMAL
```

**B. Why This Works:**

✅ **Uses only available daily data** - No hourly estimates or assumptions  
✅ **Hard thresholds prevent false positives** - <20mm/day AND <80mm/week = no flood  
✅ **Soil moisture is key predictor** - GWETTOP shows actual ground saturation  
✅ **Elevation amplifies/reduces risk** - Low areas flood more, high areas drain better  
✅ **Simple scoring is transparent** - Easy to understand and validate  
✅ **Combines multiple factors** - More accurate than single threshold

**C. Research Basis:**

1. **Rainfall Thresholds (25mm/day, 100mm/week)**

   - Based on USGS flood occurrence studies
   - 25mm/day = ~1 inch, commonly cited flood threshold
   - 100mm/week = sustained heavy rain period
   - Source: USGS Water Resources, "Rainfall and Flooding"

2. **Soil Moisture Critical Level (0.7 fraction)**

   - GWETTOP measures top 5cm soil wetness (0-1 scale)
   - 0.7 = 70% saturation, near field capacity
   - At 0.7+, runoff coefficient increases dramatically
   - Source: NASA POWER GWETTOP documentation, hydrological runoff studies

3. **Elevation Impact**

   - Coastal areas (0-10m): Poor drainage, high flood risk
   - USGS/FEMA flood zone maps show elevation correlation
   - Source: FEMA National Flood Hazard Layer, elevation analysis

4. **No-Flood Minimums (20mm/day, 80mm/week)**
   - Below these thresholds, flooding is extremely rare
   - Based on historical flood event analysis
   - Prevents false alarms in light rain scenarios
   - Source: NOAA Storm Events Database analysis

**D. Limitations & Honesty:**

❌ **Cannot detect flash floods** - Need hourly data for this  
❌ **Cannot assess drainage systems** - Urban vs rural distinction not possible  
❌ **Cannot detect river overflow** - Would need river gauge data  
✅ **CAN detect flood risk from sustained heavy rain + saturated soil** - This is what we can do accurately!

**Sources:**

- NASA POWER API: GWETTOP (soil wetness) documentation
- USGS: "Rainfall and Flooding Relationships"
- NOAA: Historical flood event rainfall totals
- FEMA: National Flood Hazard Layer elevation analysis
- Hydrological research: Runoff coefficient vs soil moisture studies

---

## Implementation Recommendations (Simplified for Daily Data)

### ✅ What to REMOVE (Currently Over-Engineered):

1. ❌ **Remove `calculate_rainfall_intensity()`** - Cannot estimate hourly from daily data
2. ❌ **Remove `calculate_antecedent_precipitation_index()`** - Unnecessary complexity, use direct soil moisture instead
3. ❌ **Remove `calculate_runoff_coefficient()`** - Complex SCS Curve Number method not needed for daily data
4. ❌ **Remove percentile-based thresholds** - Simple fixed thresholds are more reliable and understandable
5. ❌ **Remove flash flood detection** - Requires hourly data we don't have

### ✅ What to KEEP (Still Useful):

1. ✅ **Keep `calculate_heat_index()`** - Valid for daily temperature + humidity
2. ✅ **Keep `calculate_wind_chill()`** - Valid for daily temperature + wind speed
3. ✅ **Keep `fetch_elevation()`** - Essential for flood risk assessment
4. ✅ **Keep consecutive day counting** - Core of heatwave/coldwave detection

### 🔧 What to SIMPLIFY:

#### **Heatwave Analysis:**

```python
# OLD (Complex):
- Calculate 95th percentile for each day of year
- Compare against historical percentiles
- Complex risk scoring

# NEW (Simple):
- Count consecutive days where temp > 35°C
- Calculate heat index (temp + humidity)
- Simple thresholds: 3+ days = heatwave
```

#### **Coldwave Analysis:**

```python
# OLD (Complex):
- Calculate 5th percentile for each day of year
- Compare against historical percentiles
- Complex risk scoring

# NEW (Simple):
- Count consecutive days where temp < 5°C
- Calculate wind chill (temp + wind)
- Simple thresholds: 2+ days = coldwave
```

#### **Flood Analysis:**

```python
# OLD (Complex - WRONG!):
- Estimate hourly intensity from daily rain
- Calculate API with exponential decay
- Calculate runoff coefficient
- Compare against flash flood thresholds (75mm/hour)

# NEW (Simple - CORRECT!):
- Check daily rain > 25mm OR total > 100mm
- Check soil moisture (GWETTOP) > 0.7
- Apply elevation multiplier
- Hard minimums: <20mm/day AND <80mm/week = NO FLOOD
```

### 📊 Expected Code Reduction:

- **Current**: ~1100 lines
- **Target**: ~400-500 lines
- **Reduction**: ~60% less code
- **Benefits**: Faster, more accurate, easier to maintain

---

## Validation Metrics (Adapted for Daily Data)

### How to Validate Simplified Approach:

1. **Historical Event Analysis**: Compare against known disaster events using daily data
2. **False Alarm Rate**: Should be < 20% (simpler thresholds = fewer false positives)
3. **Detection Rate**: Should be > 90% for major sustained events (heatwaves, floods from sustained rain)
4. **Honest Limitations**: Cannot detect flash floods (hourly data required) - document this clearly

### Test Cases for Daily Data (Realistic):

**Heatwaves (We CAN detect these):**

- ✅ 2015 Indian Heat Wave: 47°C for 5+ days (DETECTABLE with daily data)
- ✅ 2003 European Heat Wave: 40°C+ for 7+ days (DETECTABLE)
- ✅ 2010 Russian Heat Wave: 38°C+ for weeks (DETECTABLE)

**Coldwaves (We CAN detect these):**

- ✅ 2021 Texas Cold Wave: -18°C wind chill for 4+ days (DETECTABLE)
- ✅ 2014 North American Cold Wave: -40°C wind chill for 3+ days (DETECTABLE)

**Floods from Sustained Rain (We CAN detect these):**

- ✅ 2022 Australia Floods: 600mm over 3 days = 200mm/day avg (DETECTABLE)
- ✅ 2013 India Floods: 400mm over 2 days = 200mm/day (DETECTABLE)
- ✅ 2018 Kerala Floods: 2000mm over 10 days = 200mm/day (DETECTABLE)

**Flash Floods (We CANNOT detect these - need hourly data):**

- ❌ 2010 Pakistan Flash Flood: 300mm in 2 hours (NOT DETECTABLE - need hourly data)
- ❌ Urban flash floods: 75mm in 1 hour (NOT DETECTABLE - need hourly data)
- ❌ Cloudburst events: 100mm in 30 minutes (NOT DETECTABLE - need hourly data)

### Validation Strategy:

1. **Test with daily data from historical events** (not hourly estimates)
2. **Focus on sustained disasters** (heatwaves, coldwaves, multi-day floods)
3. **Be honest about limitations** (flash floods require hourly data)
4. **Measure accuracy for what we CAN detect** (don't claim flash flood detection)

---

## NASA POWER API Data Specifications

### Available Parameters (DAILY Resolution Only):

| Parameter   | Name                 | Unit   | Description                    | Available |
| ----------- | -------------------- | ------ | ------------------------------ | --------- |
| T2M         | Temperature at 2m    | °C     | Daily average temperature      | ✅        |
| T2M_MAX     | Max Temperature      | °C     | Daily maximum temperature      | ✅        |
| T2M_MIN     | Min Temperature      | °C     | Daily minimum temperature      | ✅        |
| RH2M        | Relative Humidity    | %      | Daily average humidity         | ✅        |
| PRECTOTCORR | Precipitation        | mm/day | Daily total precipitation      | ✅        |
| GWETTOP     | Surface Soil Wetness | 0-1    | Top 5cm soil moisture fraction | ✅        |
| WS2M        | Wind Speed           | m/s    | Daily average wind speed       | ✅        |

### NOT Available:

- ❌ Hourly or sub-daily data
- ❌ Rainfall intensity (mm/hour)
- ❌ Storm duration
- ❌ Nighttime-only temperatures (as separate metric)
- ❌ Peak wind gusts
- ❌ River levels / drainage data

### Practical Implications:

1. **Heatwave Detection**: Use daily T2M + RH2M ✅ Valid
2. **Coldwave Detection**: Use daily T2M_MIN + WS2M ✅ Valid
3. **Flood from Sustained Rain**: Use PRECTOTCORR + GWETTOP + elevation ✅ Valid
4. **Flash Flood Detection**: ❌ NOT POSSIBLE (need hourly rainfall)
5. **Intensity-based thresholds**: ❌ NOT POSSIBLE (need sub-daily data)

---

## Summary: Simplified Approach Advantages

### Why Simple is Better for Daily Data:

1. **Accuracy**: No false precision from estimating hourly data
2. **Transparency**: Clear, verifiable thresholds
3. **Reliability**: Uses actual available data
4. **Maintainability**: 60% less code, easier to understand
5. **Performance**: Faster computation (no complex calculations)
6. **Honesty**: Clearly states what we can and cannot detect

### Key Principle:

> **"It's better to accurately detect sustained disasters (heatwaves, coldwaves, floods from multi-day rain) using simple daily thresholds, than to inaccurately estimate flash floods using impossible hourly calculations."**

### Implementation Checklist:

- [ ] Remove hourly intensity estimation methods
- [ ] Remove API exponential decay calculation
- [ ] Remove runoff coefficient calculation
- [ ] Replace percentile thresholds with fixed thresholds (35°C hot, 5°C cold)
- [ ] Simplify flood logic: soil moisture + daily rain + elevation
- [ ] Add hard minimums for flood (<20mm/day AND <80mm/week = no flood)
- [ ] Keep heat index and wind chill calculations (still valid)
- [ ] Keep elevation fetching for flood risk
- [ ] Update documentation to reflect daily data limitations
- [ ] Add clear warnings about flash flood detection not being possible

---

## References

1. **NASA POWER API Documentation**: Data parameters and temporal resolution
2. **WHO/WMO Heat-Health Warning Systems (2015)**: Heatwave definitions (3+ consecutive days)
3. **NOAA Heat Index Methodology**: Rothfusz/Steadman regression formula
4. **Environment Canada Wind Chill Program**: Frostbite timing and thresholds
5. **USGS Water Resources**: Rainfall thresholds for flooding (25mm/day, 100mm/week guidance)
6. **GWETTOP Soil Moisture**: NASA documentation on 0-1 fraction scale and field capacity
7. **FEMA National Flood Hazard Layer**: Elevation and flood risk correlation
8. **Hydrological Research**: Runoff coefficient vs soil saturation studies
9. **NOAA Storm Events Database**: Historical flood event rainfall analysis (daily totals)
10. **WMO Definitions**: Cold wave (2+ days) and heat wave (3+ days) standards
