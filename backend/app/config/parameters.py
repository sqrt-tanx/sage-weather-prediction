"""
Configuration and parameter mapping for weather prediction API
Contains parameter definitions, units, and human-readable names
"""

from typing import Dict, List, Optional

# Parameter mapping: code -> human-readable info
PARAMETER_CONFIG: Dict[str, Dict] = {
    'T2M': {
        'name': 'temperature',
        'display_name': 'Temperature at 2 Meters',
        'unit': '°C',
        'description': 'MERRA-2 Temperature at 2 Meters (C)'
    },
    'RH2M': {
        'name': 'humidity',
        'display_name': 'Relative Humidity at 2 Meters',
        'unit': '%',
        'description': 'MERRA-2 Relative Humidity at 2 Meters (%)'
    },
    'WS2M': {
        'name': 'wind_speed',
        'display_name': 'Wind Speed at 2 Meters',
        'unit': 'km/h',
        'description': 'MERRA-2 Wind Speed at 2 Meters (converted from m/s to km/h)'
    },
    'PRECTOTCORR': {
        'name': 'precipitation',
        'display_name': 'Precipitation Corrected',
        'unit': 'mm/day',
        'description': 'MERRA-2 Precipitation Corrected (mm/day)'
    },
    'CLOUD_AMT': {
        'name': 'cloud_cover',
        'display_name': 'Cloud Amount',
        'unit': '%',
        'description': 'CERES SYN1deg Cloud Amount (%)'
    },
    'SNODP' : {
        'name': 'snow_depth',
        'display_name': 'Snow Depth',
        'unit': 'cm',
        'description': 'MERRA-2 Snow Depth (cm)'
    },
    'T2M_MAX':{
        'name': 'max_temp',
        'display_name': 'Max Temperature at 2 meters',
        'unit': '°C',
        'description': 'MERRA-2 Temperature (°C)'
    },
    'T2M_MIN':{
        'name': 'min_temp',
        'display_name': 'Minimum Temperature at 2 meters',
        'unit': '°C',
        'description': 'MERRA-2 Temperature (°C)'
    },
    'GWETTOP':{
        'name': 'soil_wetness',
        'display_name': 'Wetness in upper 5 cm of soil',
        'unit': 'fraction',
        'description': 'MERRA-2 wetness in upper 5 cm of soil'
    }
}

# Default parameters to use when none specified
DEFAULT_PARAMETERS: List[str] = ['T2M', 'RH2M', 'WS2M', 'PRECTOTCORR', 'CLOUD_AMT', 'SNODP', 'T2M_MAX', 'T2M_MIN', 'GWETTOP']

# Valid parameter codes for validation
VALID_PARAMETERS: List[str] = list(PARAMETER_CONFIG.keys())

# Weighted averaging configuration
WEIGHTED_AVERAGING_CONFIG = {
    'enabled': True,
    'method': 'exponential_decay',  # Future: 'linear_decay', 'gaussian', etc.
    'decay_rate': 0.15,  # Controls how quickly weights decrease for older years
    'min_weight_threshold': 0.01,  # Minimum weight to consider (filters very old data)
    'current_year': 2025  # Reference year for weight calculations (can be dynamic)
}


def get_parameter_info(param_code: str) -> Optional[Dict]:
    """
    Get information for a parameter code
    
    Args:
        param_code: Parameter code (e.g., 'T2M')
        
    Returns:
        Dictionary with parameter information or None if not found
    """
    return PARAMETER_CONFIG.get(param_code)


def get_parameter_name(param_code: str) -> str:
    """
    Get human-readable name for a parameter code
    
    Args:
        param_code: Parameter code (e.g., 'T2M')
        
    Returns:
        Human-readable name (e.g., 'temperature')
    """
    info = get_parameter_info(param_code)
    return info['name'] if info else param_code.lower()


def get_parameter_unit(param_code: str) -> str:
    """
    Get unit for a parameter code
    
    Args:
        param_code: Parameter code (e.g., 'T2M')
        
    Returns:
        Unit string (e.g., '°C')
    """
    info = get_parameter_info(param_code)
    return info['unit'] if info else ''


def parse_parameters_string(parameters_str: Optional[str]) -> List[str]:
    """
    Parse comma-separated parameters string
    
    Args:
        parameters_str: Comma-separated parameter string (e.g., "T2M,RH2M" or "all" or None)
        
    Returns:
        List of parameter codes
    """
    if not parameters_str or parameters_str.lower().strip() == 'all':
        return DEFAULT_PARAMETERS.copy()
    
    # Split by comma and clean up
    params = [param.strip().upper() for param in parameters_str.split(',') if param.strip()]
    
    # Remove duplicates while preserving order
    unique_params = []
    for param in params:
        if param not in unique_params:
            unique_params.append(param)
    
    return unique_params


def validate_parameters(parameters: List[str]) -> List[str]:
    """
    Validate parameter codes and return any invalid ones
    
    Args:
        parameters: List of parameter codes to validate
        
    Returns:
        List of invalid parameter codes (empty if all are valid)
    """
    return [param for param in parameters if param not in VALID_PARAMETERS]


def format_prediction_response(param_code: str, prediction_data: Dict) -> Dict:
    """
    Format a single parameter prediction for API response
    
    Args:
        param_code: Parameter code (e.g., 'T2M')
        prediction_data: Raw prediction data from analyzer
        
    Returns:
        Formatted prediction dictionary
    """
    param_info = get_parameter_info(param_code)
    
    if prediction_data.get('error'):
        return {
            'parameter_code': param_code,
            'name': param_info['name'] if param_info else param_code.lower(),
            'display_name': param_info['display_name'] if param_info else param_code,
            'unit': param_info['unit'] if param_info else '',
            'value': None,
            'sample_count': prediction_data.get('sample_count', 0),
            'error': prediction_data['error']
        }
    
    response = {
        'parameter_code': param_code,
        'name': param_info['name'] if param_info else param_code.lower(),
        'display_name': param_info['display_name'] if param_info else param_code,
        'unit': param_info['unit'] if param_info else '',
        'value': prediction_data.get('predicted_value'),
        'sample_count': prediction_data.get('sample_count', 0),
        'statistics': prediction_data.get('statistics'),
        'year_range': prediction_data.get('year_range')
    }
    
    # Include weighting information if available
    weighting_info = prediction_data.get('weighting_info')
    if weighting_info:
        response['weighting_info'] = weighting_info
        
    weight_distribution = prediction_data.get('weight_distribution')  
    if weight_distribution:
        response['weight_distribution'] = weight_distribution
    
    return response