"""Deterministic weather suitability score calculator"""

import logging
from typing import Dict, Tuple
from .scoring_config import MAX_DEVIATIONS, IMPORTANCE_WEIGHTS, CRITICAL_FAILURE_THRESHOLD, CRITICAL_FAILURE_PENALTY

logger = logging.getLogger(__name__)


class ScoreCalculator:
    """Calculates weather suitability scores using deterministic mathematical formulas"""
    
    @staticmethod
    def calculate_individual_score(
        predicted_value: float,
        preference_range: Tuple[float, float],
        parameter_name: str
    ) -> float:
        """
        Calculate individual parameter score (0-100).
        
        Args:
            predicted_value: The forecasted value for the parameter
            preference_range: (min_value, max_value) user preference range
            parameter_name: Name of the weather parameter for max_deviation lookup
            
        Returns:
            Score from 0-100 where 100 is perfect match
        """
        min_pref, max_pref = preference_range
        
        # Check if prediction falls within preferred range
        if min_pref <= predicted_value <= max_pref:
            return 100.0
        
        # Calculate deviation from preferred range
        if predicted_value < min_pref:
            deviation = min_pref - predicted_value
        else:  # predicted_value > max_pref
            deviation = predicted_value - max_pref
        
        # Get max deviation for this parameter
        max_deviation = MAX_DEVIATIONS.get(parameter_name, 10.0)  # Default fallback
        
        # Calculate score with penalty based on deviation
        # Formula: 100 - (deviation / max_deviation) * 100
        score = 100.0 - (deviation / max_deviation) * 100.0
        
        # Ensure score doesn't go below 0
        return max(0.0, score)
    
    @staticmethod
    def calculate_overall_score(
        individual_scores: Dict[str, float],
        importance_weights: Dict[str, str]
    ) -> float:
        """
        Calculate weighted overall score (0-100).
        
        Args:
            individual_scores: Dictionary of parameter names to their individual scores
            importance_weights: Dictionary of parameter names to importance levels
            
        Returns:
            Weighted average score from 0-100
        """
        if not individual_scores:
            return 0.0
        
        weighted_score_sum = 0.0
        total_weight_sum = 0.0
        
        for parameter, individual_score in individual_scores.items():
            # Get importance level and convert to numerical weight
            importance_level = importance_weights.get(parameter, "Standard")
            weight = IMPORTANCE_WEIGHTS.get(importance_level, 4.0)  # Default to Standard
            
            weighted_score_sum += individual_score * weight
            total_weight_sum += weight
        
        # Calculate weighted average
        if total_weight_sum > 0:
            overall_score = weighted_score_sum / total_weight_sum
            return round(overall_score, 1)  # Round to 1 decimal place
        
        return 0.0
    
    @staticmethod
    def apply_critical_failure_penalty(
        overall_score: float,
        individual_scores: Dict[str, float],
        importance_weights: Dict[str, str]
    ) -> float:
        """
        Apply penalty for critical parameters that scored below threshold.
        
        Args:
            overall_score: The calculated weighted average score
            individual_scores: Dictionary of parameter names to their individual scores
            importance_weights: Dictionary of parameter names to importance levels
            
        Returns:
            Final score after applying critical failure penalties
        """
        critical_failures = 0
        failed_parameters = []
        
        # Count critical parameters that failed the threshold
        for parameter, score in individual_scores.items():
            importance = importance_weights.get(parameter, "Standard")
            if importance == "Critical" and score < CRITICAL_FAILURE_THRESHOLD:
                critical_failures += 1
                failed_parameters.append(f"{parameter}({score:.1f})")
        
        # Log critical failures if any detected
        if critical_failures > 0:
            logger.info(f"Critical failures detected: {critical_failures} parameters below {CRITICAL_FAILURE_THRESHOLD} - {failed_parameters}")
            logger.info(f"Original score: {overall_score:.1f}, applying {critical_failures} penalties of {CRITICAL_FAILURE_PENALTY}x each")
        
        # Apply penalty: (penalty_multiplier ^ failure_count)
        penalty_multiplier = CRITICAL_FAILURE_PENALTY ** critical_failures
        final_score = overall_score * penalty_multiplier
        
        if critical_failures > 0:
            logger.info(f"Final score after penalty: {final_score:.1f} (penalty multiplier: {penalty_multiplier:.3f})")
        
        return round(final_score, 1)
    
    @staticmethod
    def calculate_weather_suitability(
        weather_values: Dict[str, float],
        user_preferences: Dict[str, Tuple[float, float]],
        importance_weights: Dict[str, str]
    ) -> Tuple[float, Dict[str, float]]:
        """
        Calculate complete weather suitability analysis.
        
        Args:
            weather_values: Dictionary of parameter names to predicted values
            user_preferences: Dictionary of parameter names to (min, max) preference ranges
            importance_weights: Dictionary of parameter names to importance levels
            
        Returns:
            Tuple of (overall_score, individual_scores_dict)
        """
        individual_scores = {}
        
        # Calculate individual scores for each parameter
        for parameter in user_preferences.keys():
            if parameter in weather_values:
                predicted_value = weather_values[parameter]
                preference_range = user_preferences[parameter]
                
                individual_score = ScoreCalculator.calculate_individual_score(
                    predicted_value, preference_range, parameter
                )
                individual_scores[parameter] = individual_score
        
        # Calculate overall weighted score
        overall_score = ScoreCalculator.calculate_overall_score(
            individual_scores, importance_weights
        )
        
        # Apply critical failure penalty
        final_score = ScoreCalculator.apply_critical_failure_penalty(
            overall_score, individual_scores, importance_weights
        )
        
        return final_score, individual_scores