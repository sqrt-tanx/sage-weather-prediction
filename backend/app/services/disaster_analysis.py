import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import logging

from .date_analyzer import WeatherDateAnalyzer

logger = logging.getLogger(__name__)

class DisasterAnalysisService:
    """
    Simplified disaster analysis based on daily weather data.
    Follows research and maintains original output structure.
    """
    # Research-based thresholds
    HEATWAVE_CONSECUTIVE_DAYS = 3
    COLDWAVE_CONSECUTIVE_DAYS = 2
    FLOOD_DAILY_THRESHOLD = 30  # Stricter: 30mm/day
    FLOOD_TOTAL_THRESHOLD = 120 # Stricter: 120mm over forecast period
    ELEVATION_LOW_THRESHOLD = 50 # meters

    def __init__(self, date_analyzer: WeatherDateAnalyzer, historical_data: Optional[pd.DataFrame] = None):
        self.date_analyzer = date_analyzer
        self.historical_data = historical_data
        self.percentiles = {}
        if historical_data is not None and not historical_data.empty:
            self._calculate_historical_percentiles()

    def _calculate_historical_percentiles(self):
        """Calculates historical temperature percentiles for each day of the year."""
        try:
            # Ensure 'date' column is datetime
            self.historical_data['date'] = pd.to_datetime(self.historical_data['date'])
            self.historical_data['doy'] = self.historical_data['date'].dt.dayofyear
            # Group by day of the year and calculate percentiles
            percentiles_df = self.historical_data.groupby('doy')['temperature'].agg(
                p5=lambda x: np.percentile(x, 5),
                p95=lambda x: np.percentile(x, 95)
            ).reset_index()
            self.percentiles = percentiles_df.set_index('doy').to_dict('index')
            logger.info(f"Successfully calculated percentiles for {len(self.percentiles)} days.")
        except Exception as e:
            logger.error(f"Error calculating historical percentiles: {e}")
            self.percentiles = {}

    def analyze_heatwave(self, forecast_data: List[Dict], current_date: datetime) -> Dict:
        """Analyzes heatwave risk with simplified logic."""
        if not forecast_data:
            return self._get_empty_response("heatwave")

        doy = current_date.timetuple().tm_yday
        threshold_temp = self.percentiles.get(doy, {}).get('p95', 35.0) # Default to 35°C

        max_consecutive_days = 0
        
        temperatures = [d.get('temperature', 0) for d in forecast_data]
        max_temp = max(temperatures) if temperatures else 0

        # Find the longest streak of hot days
        current_streak = 0
        longest_streak = 0
        streak_end_index = -1

        for i, day_data in enumerate(forecast_data):
            temp = day_data.get('temperature', 0)
            if temp > threshold_temp:
                current_streak += 1
            else:
                if current_streak > longest_streak:
                    longest_streak = current_streak
                    streak_end_index = i
                current_streak = 0
        
        if current_streak > longest_streak:
            longest_streak = current_streak
            streak_end_index = len(forecast_data)

        max_consecutive_days = longest_streak
        
        hot_days_details = []
        if max_consecutive_days > 0:
            start_index = streak_end_index - max_consecutive_days
            for i in range(start_index, streak_end_index):
                temp = forecast_data[i].get('temperature', 0)
                hot_days_details.append({
                    "date": (current_date + timedelta(days=i)).strftime("%Y-%m-%d"),
                    "temperature": temp,
                    "threshold": threshold_temp
                })

        risk_score = 0
        if max_consecutive_days >= self.HEATWAVE_CONSECUTIVE_DAYS:
            risk_score = 60 + (max_consecutive_days - self.HEATWAVE_CONSECUTIVE_DAYS) * 10 + (max_temp - threshold_temp) * 2
        elif max_consecutive_days > 0:
            risk_score = 20 + max_consecutive_days * 10

        risk_score = min(100, int(risk_score))
        risk_level = self._get_risk_level(risk_score)

        return {
            "disaster_type": "heatwave",
            "risk_level": risk_level,
            "risk_score": risk_score,
            "probability": risk_score,
            "consecutive_days": max_consecutive_days,
            "max_temperature": max_temp,
            "threshold_temperature": threshold_temp,
            "hot_days": hot_days_details,
            "recommendations": self._get_recommendations("heatwave", risk_level),
            # --- Legacy Fields ---
            "max_heat_index": max_temp + 2, # Simplified approximation
            "indicators": {
                "meets_temperature_threshold": bool(max_consecutive_days >= self.HEATWAVE_CONSECUTIVE_DAYS),
                "high_heat_index": bool(max_temp > 38),
                "extreme_heat_index": bool(max_temp > 41),
            }
        }

    def analyze_coldwave(self, forecast_data: List[Dict], current_date: datetime) -> Dict:
        """Analyzes coldwave risk with simplified logic."""
        if not forecast_data:
            return self._get_empty_response("coldwave")

        doy = current_date.timetuple().tm_yday
        threshold_temp = self.percentiles.get(doy, {}).get('p5', 5.0) # Default to 5°C

        temperatures = [d.get('temperature', 100) for d in forecast_data]
        min_temp = min(temperatures) if temperatures else 100

        # Find the longest streak of cold days
        current_streak = 0
        longest_streak = 0
        streak_end_index = -1

        for i, day_data in enumerate(forecast_data):
            temp = day_data.get('temperature', 100)
            if temp < threshold_temp:
                current_streak += 1
            else:
                if current_streak > longest_streak:
                    longest_streak = current_streak
                    streak_end_index = i
                current_streak = 0
        
        if current_streak > longest_streak:
            longest_streak = current_streak
            streak_end_index = len(forecast_data)
            
        max_consecutive_days = longest_streak

        cold_days_details = []
        if max_consecutive_days > 0:
            start_index = streak_end_index - max_consecutive_days
            for i in range(start_index, streak_end_index):
                temp = forecast_data[i].get('temperature', 100)
                cold_days_details.append({
                    "date": (current_date + timedelta(days=i)).strftime("%Y-%m-%d"),
                    "temperature": temp,
                    "threshold": threshold_temp
                })

        risk_score = 0
        if max_consecutive_days >= self.COLDWAVE_CONSECUTIVE_DAYS:
            risk_score = 60 + (max_consecutive_days - self.COLDWAVE_CONSECUTIVE_DAYS) * 10 + (threshold_temp - min_temp) * 2
        elif max_consecutive_days > 0:
            risk_score = 20 + max_consecutive_days * 10
            
        risk_score = min(100, int(risk_score))
        risk_level = self._get_risk_level(risk_score)

        return {
            "disaster_type": "coldwave",
            "risk_level": risk_level,
            "risk_score": risk_score,
            "probability": risk_score,
            "consecutive_days": max_consecutive_days,
            "min_temperature": min_temp,
            "threshold_temperature": threshold_temp,
            "cold_days": cold_days_details,
            "recommendations": self._get_recommendations("coldwave", risk_level),
            # --- Legacy Fields ---
            "min_wind_chill": min_temp - 2, # Simplified approximation
            "indicators": {
                "meets_temperature_threshold": bool(max_consecutive_days >= self.COLDWAVE_CONSECUTIVE_DAYS),
                "dangerous_wind_chill": bool(min_temp < -10),
                "extreme_wind_chill": bool(min_temp < -20),
            }
        }

    def analyze_flood_risk(self, forecast_data: List[Dict], elevation: Optional[float], current_date: datetime) -> Dict:
        """
        Analyzes flood risk with a simplified 3-factor model:
        1. Soil Moisture (fraction)
        2. Rainfall (daily and total) - Calculated using historical weighted average
        3. Elevation (low elevation amplifies risk)
        """
        if not forecast_data:
            return self._get_empty_response("flood")

        # --- Extract Rainfall Data Directly from Forecast ---
        # The forecast_data already contains rainfall predictions from weather_service.
        # We use these values directly to ensure consistency with the overview page.
        rainfall_values = [d.get('precipitation', 0) for d in forecast_data]
        
        # Calculate rainfall metrics
        rainfall_24h = rainfall_values[0] if rainfall_values else 0  # Current day (first in forecast)
        total_rain = sum(rainfall_values)  # Total over the forecast period
        max_daily_rain = max(rainfall_values) if rainfall_values else 0
        # ---

        soil_wetness_forecast = [d.get('soil_wetness', 0) for d in forecast_data]
        avg_soil_wetness = np.mean(soil_wetness_forecast) if soil_wetness_forecast else 0

        # 1. Soil Score (0-100)
        soil_score = min(100, int(avg_soil_wetness * 125)) # Scale to 100, with >0.8 being max

        # 2. Rain Score (0-100)
        rain_score = 0
        if max_daily_rain > self.FLOOD_DAILY_THRESHOLD:
            rain_score += 40
        if total_rain > self.FLOOD_TOTAL_THRESHOLD:
            rain_score += 40
        # Bonus for extreme rain
        rain_score += min(20, max(0, (max_daily_rain - 50) / 5))
        rain_score = min(100, int(rain_score))

        # Combine scores (weighted average)
        base_risk_score = (soil_score * 0.4) + (rain_score * 0.6)

        # 3. Elevation Multiplier
        elevation_multiplier = 1.0
        if elevation is not None and elevation < self.ELEVATION_LOW_THRESHOLD:
            # Only apply multiplier if there's significant rain
            if max_daily_rain > 20 or total_rain > 50:
                 elevation_multiplier = 1.5 # Low elevation significantly increases risk

        # Final Score
        risk_score = min(100, int(base_risk_score * elevation_multiplier))
        
        # High bar for flood: require significant rain AND soil moisture
        if rain_score < 30 or soil_score < 30:
            risk_score = min(risk_score, 25) # Cap at LOW if one factor is missing

        risk_level = self._get_risk_level(risk_score)
        flood_type = "none"
        if risk_score > 75:
            flood_type = "flash_flood"
        elif risk_score > 40:
            flood_type = "flood"

        return {
            "disaster_type": "flood",
            "risk_level": risk_level,
            "risk_score": risk_score,
            "probability": risk_score,
            "flood_type": flood_type,
            "max_rainfall_24h": max_daily_rain,
            "total_rainfall": total_rain,
            "soil_wetness_avg": avg_soil_wetness,
            "elevation": elevation,
            "recommendations": self._get_recommendations("flood", risk_level),
            # --- Legacy Fields ---
            "consecutive_days": 7, # Now always a 7-day window
            "total_rainfall_description": f"Sum of {len(rainfall_values)} days of predicted rainfall",
            "rainfall_24h": rainfall_24h,
            "rainfall_48h": sum(rainfall_values[:2]) if len(rainfall_values) >= 2 else rainfall_24h,
            "rainfall_72h": sum(rainfall_values[:3]) if len(rainfall_values) >= 3 else total_rain,
            "peak_intensity": max_daily_rain * 0.4, # Dummy value
            "antecedent_precipitation_index": 0, # Not applicable with direct forecast data
            "api_description": "Rainfall data from weather service predictions",
            "antecedent_rainfall_simple": 0, # Not applicable with direct forecast data
            "antecedent_rainfall_description": "Using forecast data directly from weather service",
            "consecutive_rainy_days": sum(1 for r in rainfall_values if r > 10),
            "runoff_coefficient": avg_soil_wetness * 0.8, # Dummy value
            "effective_rainfall": rainfall_24h * (avg_soil_wetness * 0.8), # Dummy value
            "elevation_data": {
                "elevation": elevation,
                "terrain_type": "low-lying" if elevation and elevation < self.ELEVATION_LOW_THRESHOLD else "varied",
                "terrain_risk": "High" if elevation and elevation < self.ELEVATION_LOW_THRESHOLD else "Normal",
                "elevation_impact": 20 if elevation and elevation < self.ELEVATION_LOW_THRESHOLD else 0,
            },
            "high_risk_days": [],
            "indicators": {
                "flash_flood_threshold": bool(max_daily_rain > 50),
                "heavy_rain_threshold": bool(max_daily_rain > self.FLOOD_DAILY_THRESHOLD),
                "ground_saturated": bool(avg_soil_wetness > 0.75),
                "soil_saturated": bool(avg_soil_wetness > 0.75),
                "soil_wet": bool(avg_soil_wetness > 0.6),
                "persistent_rain": bool(sum(1 for r in rainfall_values if r > 10) >= 3),
                "high_runoff": bool(avg_soil_wetness > 0.7),
            },
            "calculation_method": {
                "api_method": "Not used. Simplified model.",
                "runoff_method": "Not used. Simplified model.",
                "intensity_method": "Not used. Simplified model.",
                "standards": "Simplified 3-factor model (Soil, Rain, Elevation)"
            }
        }

    def analyze_all_disasters(self, forecast_data: List[Dict], current_date: datetime, elevation: Optional[float], historical_data: pd.DataFrame) -> Dict:
        """Analyzes all disaster types and returns a comprehensive assessment."""
        # Update historical data for this analysis run
        self.historical_data = historical_data

        # --- Data Integrity Fix ---
        # The historical_data DataFrame from the processor lacks date components.
        # We add them here to ensure all downstream functions work correctly.
        # This prevents KeyErrors for 'date', 'year', 'month', 'day'.
        if 'date' not in self.historical_data.columns:
            try:
                df_index = pd.to_datetime(self.historical_data.index)
                self.historical_data['date'] = df_index.date.astype(str)
                self.historical_data['year'] = df_index.year
                self.historical_data['month'] = df_index.month
                self.historical_data['day'] = df_index.day
            except Exception as e:
                logger.error(f"Failed to add date components to historical_data: {e}")
                # Return a response indicating an internal data processing error
                return { "error": "Internal server error processing historical data." }
        # ---

        self._calculate_historical_percentiles()

        heatwave_analysis = self.analyze_heatwave(forecast_data, current_date)
        coldwave_analysis = self.analyze_coldwave(forecast_data, current_date)
        flood_analysis = self.analyze_flood_risk(forecast_data, elevation, current_date)

        overall_risk = self._calculate_overall_risk(
            heatwave_analysis, coldwave_analysis, flood_analysis
        )

        return {
            "analysis_date": current_date.strftime("%Y-%m-%d"),
            "forecast_days": len(forecast_data),
            "disasters": {
                "heatwave": heatwave_analysis,
                "coldwave": coldwave_analysis,
                "flood": flood_analysis,
            },
            "overall_risk": overall_risk,
        }

    def _calculate_overall_risk(self, heatwave: Dict, coldwave: Dict, flood: Dict) -> Dict:
        """Calculates the overall risk summary from individual disaster analyses."""
        scores = {
            "heatwave": heatwave["risk_score"],
            "coldwave": coldwave["risk_score"],
            "flood": flood["risk_score"],
        }
        
        max_score = 0
        primary_threat = "none"
        if scores:
            max_score = max(scores.values())
            if max_score >= 40: # Only assign a primary threat if risk is moderate or higher
                primary_threat = max(scores, key=scores.get)


        overall_level = self._get_risk_level(max_score)
        
        # If all risks are low, there is no primary threat
        if overall_level in ["MINIMAL", "LOW"]:
            primary_threat = "none"

        return {
            "overall_risk_level": overall_level,
            "overall_risk_score": max_score,
            "primary_threat": primary_threat,
            "active_warnings": self._get_active_warnings(heatwave, coldwave, flood),
        }

    def _get_risk_level(self, score: int) -> str:
        """Converts a numeric risk score to a qualitative level."""
        if score >= 85:
            return "EXTREME"
        if score >= 65:
            return "HIGH"
        if score >= 40:
            return "MODERATE"
        if score >= 20:
            return "LOW"
        return "MINIMAL"

    def _get_active_warnings(self, heatwave: Dict, coldwave: Dict, flood: Dict) -> List[str]:
        """Generates a list of active warnings for high-risk events."""
        warnings = []
        if heatwave["risk_level"] in ["HIGH", "EXTREME"]:
            warnings.append(f"Heatwave Warning: {heatwave['risk_level']}")
        if coldwave["risk_level"] in ["HIGH", "EXTREME"]:
            warnings.append(f"Coldwave Warning: {coldwave['risk_level']}")
        if flood["risk_level"] in ["HIGH", "EXTREME"]:
            warnings.append(f"Flood Warning: {flood['risk_level']}")
        return warnings

    def _get_empty_response(self, disaster_type: str) -> Dict:
        """Returns a default empty response for a given disaster type."""
        return {
            "disaster_type": disaster_type,
            "risk_level": "MINIMAL",
            "risk_score": 0,
            "probability": 0,
            "recommendations": ["No data available for analysis."],
        }

    def _get_recommendations(self, disaster_type: str, risk_level: str) -> List[str]:
        """Provides recommendations based on the disaster type and risk level."""
        # This can be expanded with more specific advice
        if risk_level == "EXTREME":
            return [f"Extreme {disaster_type} risk. Take immediate precautions. Follow guidance from local authorities."]
        if risk_level == "HIGH":
            return [f"High {disaster_type} risk. Be prepared. Monitor conditions closely."]
        if risk_level == "MODERATE":
            return [f"Moderate {disaster_type} risk. Stay aware and review your safety plans."]
        if risk_level == "LOW":
            return [f"Low {disaster_type} risk. General awareness is advised."]
        return ["Minimal risk detected. Normal precautions are sufficient."]
