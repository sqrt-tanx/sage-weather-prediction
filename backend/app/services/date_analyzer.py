"""
Date analyzer module for weather prediction
Handles analysis of historical data to predict future temperatures
"""

import pandas as pd
import numpy as np
from datetime import datetime
from typing import Dict, Optional, Tuple, List

from ..config.parameters import WEIGHTED_AVERAGING_CONFIG


class WeatherDateAnalyzer:
    """Analyzes historical weather data to predict future temperatures"""
    
    def __init__(self):
        self.config = WEIGHTED_AVERAGING_CONFIG
    
    def calculate_exponential_weights(self, years: List[int], current_year: Optional[int] = None) -> np.ndarray:
        """
        Calculate exponential decay weights based on years
        
        Args:
            years: List of years from historical data
            current_year: Reference year for weight calculation (defaults to config value)
            
        Returns:
            numpy array of weights corresponding to each year
        """
        if current_year is None:
            current_year = self.config['current_year']
        
        # Convert to numpy array for efficient computation
        years_array = np.array(years)
        
        # Calculate years ago (distance from current year)
        years_ago = current_year - years_array
        
        # Apply exponential decay: weight = exp(-decay_rate * years_ago)
        decay_rate = self.config['decay_rate']
        weights = np.exp(-decay_rate * years_ago)
        
        # Apply minimum threshold filter (optional)
        min_threshold = self.config.get('min_weight_threshold', 0.01)
        weights = np.where(weights >= min_threshold, weights, 0.0)
        
        return weights
    
    def calculate_weighted_average(self, values: pd.Series, years: List[int]) -> Dict:
        """
        Calculate weighted average using exponential decay weighting
        
        Args:
            values: Series of parameter values (may contain NaN)
            years: Corresponding years for each value
            
        Returns:
            Dictionary with weighted statistics
        """
        # Filter out NaN values and get corresponding years
        mask = ~values.isna()
        clean_values = values[mask].values
        clean_years = [years[i] for i in range(len(years)) if mask.iloc[i]]
        
        if len(clean_values) == 0:
            return {
                'weighted_average': None,
                'total_weight': 0.0,
                'effective_sample_size': 0.0,
                'raw_sample_count': 0
            }
        
        # Calculate weights for clean data
        weights = self.calculate_exponential_weights(clean_years)
        
        # Calculate weighted average
        total_weight = np.sum(weights)
        if total_weight == 0:
            return {
                'weighted_average': None,
                'total_weight': 0.0,
                'effective_sample_size': 0.0,
                'raw_sample_count': len(clean_values)
            }
        
        weighted_avg = np.sum(clean_values * weights) / total_weight
        
        # Calculate effective sample size (sum of squared weights / sum of weights)
        # This gives a measure of how many "effective" samples we have
        effective_sample_size = (np.sum(weights) ** 2) / np.sum(weights ** 2) if total_weight > 0 else 0
        
        return {
            'weighted_average': float(weighted_avg),
            'total_weight': float(total_weight),
            'effective_sample_size': float(effective_sample_size),
            'raw_sample_count': len(clean_values),
            'weight_distribution': {
                'max_weight': float(np.max(weights)) if len(weights) > 0 else 0.0,
                'min_weight': float(np.min(weights[weights > 0])) if np.any(weights > 0) else 0.0,
                'recent_years_weight_sum': float(np.sum(weights[np.array(clean_years) >= self.config['current_year'] - 5]))
            }
        }
    
    def parse_date_string(self, date_string: str) -> Tuple[int, int]:
        """
        Parse date string and extract month and day
        
        Args:
            date_string: Date in format YYYY-MM-DD
            
        Returns:
            Tuple of (month, day)
            
        Raises:
            ValueError: If date format is invalid
        """
        try:
            date_obj = datetime.strptime(date_string, "%Y-%m-%d")
            return date_obj.month, date_obj.day
        except ValueError as e:
            raise ValueError(f"Invalid date format. Expected YYYY-MM-DD, got: {date_string}")
    
    def filter_matching_dates(self, df: pd.DataFrame, month: int, day: int) -> pd.DataFrame:
        """
        Filter historical data for matching month and day
        
        Args:
            df: Historical weather DataFrame
            month: Target month (1-12)
            day: Target day (1-31)
            
        Returns:
            Filtered DataFrame with matching dates
        """
        # Filter for matching month and day
        matching_data = df[(df['MO'] == month) & (df['DY'] == day)].copy()
        
        # Sort by year for better organization
        matching_data = matching_data.sort_values('YEAR')
        
        return matching_data
    
    def calculate_temperature_prediction(self, matching_data: pd.DataFrame, parameters: list) -> Dict:
        """
        Calculate predictions for all specified parameters from historical matching data
        
        Args:
            matching_data: DataFrame with historical data for the target date
            parameters: List of parameter codes to predict
            
        Returns:
            Dictionary with prediction results for all parameters
        """
        if len(matching_data) == 0:
            return {
                "predictions": {},
                "error": "No historical data found for this date"
            }

        predictions = {}
        years_list = matching_data['YEAR'].tolist()
        
        for param_code in parameters:
            if param_code not in matching_data.columns:
                predictions[param_code] = {
                    "predicted_value": None,
                    "sample_count": 0,
                    "error": f"Parameter {param_code} not found in data"
                }
                continue
            
            param_series = matching_data[param_code]
            
            if param_series.isna().all():
                predictions[param_code] = {
                    "predicted_value": None,
                    "sample_count": 0,
                    "error": f"No valid historical data for parameter {param_code}"
                }
                continue
            
            # Use weighted averaging if enabled, otherwise fall back to simple mean
            if self.config.get('enabled', True):
                weighted_stats = self.calculate_weighted_average(param_series, years_list)
                
                if weighted_stats['weighted_average'] is None:
                    predictions[param_code] = {
                        "predicted_value": None,
                        "sample_count": weighted_stats['raw_sample_count'],
                        "error": f"Insufficient weighted data for parameter {param_code}"
                    }
                    continue
                
                predicted_value = weighted_stats['weighted_average']
                sample_info = {
                    "raw_sample_count": weighted_stats['raw_sample_count'],
                    "effective_sample_size": round(weighted_stats['effective_sample_size'], 2),
                    "total_weight": round(weighted_stats['total_weight'], 4),
                    "weighting_method": self.config.get('method', 'exponential_decay'),
                    "decay_rate": self.config.get('decay_rate', 0.15)
                }
                weight_distribution = weighted_stats['weight_distribution']
                
            else:
                # Fall back to simple mean calculation
                valid_values = param_series.dropna()
                predicted_value = float(valid_values.mean())
                sample_info = {
                    "raw_sample_count": len(valid_values),
                    "effective_sample_size": len(valid_values),
                    "weighting_method": "simple_mean"
                }
                weight_distribution = None
            
            # Calculate additional statistics for both methods
            valid_values = param_series.dropna()
            min_value = float(valid_values.min())
            max_value = float(valid_values.max())
            std_value = float(valid_values.std()) if len(valid_values) > 1 else 0.0
            
            # Get years with valid data for this parameter
            years_with_data = matching_data[matching_data[param_code].notna()]['YEAR'].tolist()
            year_range = f"{min(years_with_data)}-{max(years_with_data)}" if years_with_data else "N/A"
            
            prediction_result = {
                "predicted_value": round(predicted_value, 2),
                "sample_count": sample_info["raw_sample_count"],
                "statistics": {
                    "min_value": round(min_value, 2),
                    "max_value": round(max_value, 2),
                    "std_value": round(std_value, 2)
                },
                "year_range": year_range,
                "weighting_info": sample_info
            }
            
            if weight_distribution:
                prediction_result["weight_distribution"] = {
                    "max_weight": round(weight_distribution['max_weight'], 4),
                    "min_weight": round(weight_distribution['min_weight'], 4),
                    "recent_years_contribution": round(weight_distribution['recent_years_weight_sum'] / sample_info["total_weight"] * 100, 1) if sample_info["total_weight"] > 0 else 0
                }
            
            predictions[param_code] = prediction_result

        return {"predictions": predictions}
    
    def predict_temperature(self, df: pd.DataFrame, target_date: str, parameters: list) -> Dict:
        """
        Main prediction function: analyze historical data for a future date
        
        Args:
            df: Historical weather DataFrame
            target_date: Future date in YYYY-MM-DD format
            parameters: List of parameter codes to predict
            
        Returns:
            Dictionary with prediction results
        """
        try:
            # Parse the target date
            month, day = self.parse_date_string(target_date)
            
            # Filter for matching historical dates
            matching_data = self.filter_matching_dates(df, month, day)
            
            # Calculate predictions for all parameters
            result = self.calculate_temperature_prediction(matching_data, parameters)
            
            # Add metadata
            result["target_date"] = target_date
            result["month"] = month
            result["day"] = day
            result["requested_parameters"] = parameters
            
            return result
            
        except Exception as e:
            return {
                "target_date": target_date,
                "predictions": {},
                "requested_parameters": parameters,
                "error": str(e)
            }
    
    def get_monthly_patterns(self, df: pd.DataFrame, month: int) -> Dict:
        """
        Get temperature patterns for a specific month
        
        Args:
            df: Historical weather DataFrame
            month: Target month (1-12)
            
        Returns:
            Dictionary with monthly temperature patterns
        """
        monthly_data = df[df['MO'] == month]
        
        if len(monthly_data) == 0:
            return {"error": f"No data found for month {month}"}
        
        # Group by day and calculate statistics
        daily_stats = monthly_data.groupby('DY')['T2M'].agg([
            'mean', 'min', 'max', 'count'
        ]).round(2)
        
        return {
            "month": month,
            "daily_averages": daily_stats.to_dict('index'),
            "monthly_average": round(monthly_data['T2M'].mean(), 2),
            "total_records": len(monthly_data)
        }


# Convenience function for simple usage
def predict_temperature_for_date(df: pd.DataFrame, target_date: str, parameters: list) -> Dict:
    """
    Simple function to predict temperature for a given date
    
    Args:
        df: Historical weather DataFrame
        target_date: Target date in YYYY-MM-DD format
        parameters: List of parameter codes to predict
        
    Returns:
        Prediction results dictionary
    """
    analyzer = WeatherDateAnalyzer()
    return analyzer.predict_temperature(df, target_date, parameters)