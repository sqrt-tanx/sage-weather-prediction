"""
Data processor module for weather data
Handles parsing and cleaning of CSV data from NASA API
"""

import pandas as pd
import io
from typing import Optional


class WeatherDataProcessor:
    """Processes and cleans weather data from NASA POWER API"""
    
    def __init__(self):
        self.missing_value_marker = -999.0
        self.required_base_cols = ['YEAR', 'MO', 'DY']
    
    def parse_csv_data(self, csv_data: str, expected_parameters: Optional[list] = None) -> pd.DataFrame:
        """
        Parse CSV data from NASA API response
        
        Args:
            csv_data: Raw CSV data string from API
            expected_parameters: List of expected parameter columns (optional)
            
        Returns:
            pandas DataFrame with parsed data
            
        Raises:
            ValueError: If CSV parsing fails
        """
        try:
            # Find where the actual CSV data starts (after header)
            lines = csv_data.strip().split('\n')
            csv_start_idx = None
            
            for i, line in enumerate(lines):
                # Look for the header line that starts with YEAR,MO,DY
                if line.startswith('YEAR,MO,DY'):
                    csv_start_idx = i
                    break
            
            if csv_start_idx is None:
                raise ValueError("Could not find CSV header in data")
            
            # Extract only the CSV portion
            csv_portion = '\n'.join(lines[csv_start_idx:])
            
            # Parse with pandas
            df = pd.read_csv(io.StringIO(csv_portion))
            
            # Validate base columns are present
            if not all(col in df.columns for col in self.required_base_cols):
                raise ValueError(f"Missing required base columns. Found: {df.columns.tolist()}")
            
            # If specific parameters were expected, validate they exist
            if expected_parameters:
                missing_params = [param for param in expected_parameters if param not in df.columns]
                if missing_params:
                    raise ValueError(f"Missing expected parameters: {missing_params}")
            
            return df
            
        except Exception as e:
            raise ValueError(f"Failed to parse CSV data: {e}")
    
    def clean_data(self, df: pd.DataFrame, parameters: Optional[list] = None) -> pd.DataFrame:
        """
        Clean the weather data by removing invalid values per parameter
        
        Args:
            df: Raw DataFrame from CSV parsing
            parameters: List of parameter columns to clean (if None, cleans all non-base columns)
            
        Returns:
            Cleaned DataFrame with base columns always preserved
        """
        # Create a copy to avoid modifying original
        cleaned_df = df.copy()
        
        # Get parameter columns to clean
        if parameters is None:
            # Clean all columns except base columns
            param_columns = [col for col in cleaned_df.columns if col not in self.required_base_cols]
        else:
            param_columns = parameters
        
        # For each parameter column, replace -999 with NaN (but keep the row)
        for param_col in param_columns:
            if param_col in cleaned_df.columns:
                cleaned_df.loc[cleaned_df[param_col] == self.missing_value_marker, param_col] = pd.NA
        
        # Convert WS2M from m/s to km/h (multiply by 3.6)
        if 'WS2M' in cleaned_df.columns:
            cleaned_df['WS2M'] = cleaned_df['WS2M'] * 3.6
        
        # Ensure data types are correct for base columns
        cleaned_df['YEAR'] = cleaned_df['YEAR'].astype(int)
        cleaned_df['MO'] = cleaned_df['MO'].astype(int)
        cleaned_df['DY'] = cleaned_df['DY'].astype(int)
        
        # Convert parameter columns to float, allowing for NaN values
        for param_col in param_columns:
            if param_col in cleaned_df.columns:
                cleaned_df[param_col] = pd.to_numeric(cleaned_df[param_col], errors='coerce')
        
        return cleaned_df
    
    def process_raw_data(self, csv_data: str, expected_parameters: Optional[list] = None) -> pd.DataFrame:
        """
        Complete processing pipeline: parse and clean data
        
        Args:
            csv_data: Raw CSV string from API
            expected_parameters: List of expected parameter columns
            
        Returns:
            Processed and cleaned DataFrame ready for analysis
        """
        df = self.parse_csv_data(csv_data, expected_parameters)
        cleaned_df = self.clean_data(df, expected_parameters)
        return cleaned_df
    
    def get_data_summary(self, df: pd.DataFrame, parameters: Optional[list] = None) -> dict:
        """
        Get summary statistics of the processed data
        
        Args:
            df: Processed DataFrame
            parameters: List of parameter columns to summarize (if None, all non-base columns)
            
        Returns:
            Dictionary with data summary
        """
        # Get parameter columns to summarize
        if parameters is None:
            param_columns = [col for col in df.columns if col not in self.required_base_cols]
        else:
            param_columns = [param for param in parameters if param in df.columns]
        
        summary = {
            "total_records": len(df),
            "date_range": {
                "start": f"{df['YEAR'].min()}-{df['MO'].min():02d}-{df['DY'].min():02d}",
                "end": f"{df['YEAR'].max()}-{df['MO'].max():02d}-{df['DY'].max():02d}"
            },
            "parameters": {}
        }
        
        # Add statistics for each parameter
        for param in param_columns:
            valid_data = df[param].dropna()
            if len(valid_data) > 0:
                summary["parameters"][param] = {
                    "valid_records": len(valid_data),
                    "missing_records": len(df) - len(valid_data),
                    "mean": round(valid_data.mean(), 2),
                    "min": round(valid_data.min(), 2),
                    "max": round(valid_data.max(), 2),
                    "std": round(valid_data.std(), 2)
                }
            else:
                summary["parameters"][param] = {
                    "valid_records": 0,
                    "missing_records": len(df),
                    "mean": None,
                    "min": None,
                    "max": None,
                    "std": None
                }
        
        return summary
    
    def dataframe_to_dict(self, df: pd.DataFrame, include_summary: bool = True) -> dict:
        """
        Convert DataFrame to JSON-serializable dictionary format
        
        Args:
            df: Processed DataFrame
            include_summary: Whether to include data summary statistics
            
        Returns:
            Dictionary containing the data in JSON-serializable format
        """
        # Convert DataFrame to records format (list of dictionaries)
        records = df.to_dict('records')
        
        # Handle NaN values by converting to None for JSON serialization
        for record in records:
            for key, value in record.items():
                if pd.isna(value):
                    record[key] = None
        
        result = {
            "records": records,
            "columns": df.columns.tolist(),
            "record_count": len(df)
        }
        
        # Optionally include summary statistics
        if include_summary:
            param_columns = [col for col in df.columns if col not in self.required_base_cols]
            result["summary"] = self.get_data_summary(df, param_columns)
        
        return result


# Convenience function for simple usage
def process_weather_data(csv_data: str, expected_parameters: Optional[list] = None) -> pd.DataFrame:
    """
    Simple function to process weather data
    
    Args:
        csv_data: Raw CSV data string
        expected_parameters: List of expected parameter columns
        
    Returns:
        Processed DataFrame
    """
    processor = WeatherDataProcessor()
    return processor.process_raw_data(csv_data, expected_parameters)