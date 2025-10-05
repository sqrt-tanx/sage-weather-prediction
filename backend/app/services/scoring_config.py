"""Scoring configuration for weather suitability calculations"""

# Maximum deviations for each weather parameter
# These define at what point a parameter becomes completely "unacceptable" (score = 0)
MAX_DEVIATIONS = {
    "temperature": 10,  # °C
    "humidity": 25,     # %
    "wind": 10,         # m/s
    "cloud": 50,        # %
    "rainfall": 10,     # mm/day
    "snowfall": 10      # cm
}

# Importance weight mapping (non-linear scale for disproportionate effect)
IMPORTANCE_WEIGHTS = {
    "Optional": 0.1,   # Tiny weight to keep in calculations without real influence
    "Minor": 1,        # Base weight
    "Standard": 4,     # 4x more important than Minor
    "Major": 8,        # 8x more important than Minor
    "Critical": 16     # 16x more important than Minor
}

# Critical failure penalty system
CRITICAL_FAILURE_THRESHOLD = 25.0    # Score below which critical params are "failures"
CRITICAL_FAILURE_PENALTY = 0.5       # Multiplier applied per critical failure (0.5 = 50% penalty)

# Mapping from frontend parameter names to backend weather data keys
WEATHER_PARAMETER_MAPPING = {
    "temperature": "T2M",
    "humidity": "RH2M", 
    "wind": "WS2M",
    "cloud": "CLOUD_AMT",
    "rainfall": "PRECTOTCORR",
    "snowfall": "SNODP"
}

# Reverse mapping for convenience
BACKEND_TO_FRONTEND_MAPPING = {v: k for k, v in WEATHER_PARAMETER_MAPPING.items()}