"""API v1 router aggregation"""

from fastapi import APIRouter, HTTPException
from .endpoints import weather, health, validate, disaster
from ..models.requests import DashboardRequest, ScoreCalculationRequest, PredictionRequest, DashboardOptionsRequest
from ..services.weather_mapper import WeatherMapper
from ..services.score_calculator import ScoreCalculator
from ..services.weather_service import WeatherService
from ..services.date_utils import DateUtils  # Add this import
import logging
import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(validate.router, tags=["validate"])
api_router.include_router(weather.router, prefix="/weather", tags=["weather"])
api_router.include_router(disaster.router, tags=["disaster"])

def format_user_preference(pref_data, param_type):
    """Format user preference data into readable string"""
    if param_type == "temperature":
        if isinstance(pref_data, list) and len(pref_data) == 2:
            return f"{pref_data[0]}-{pref_data[1]}°C"
        return "Any"
    else:
        if isinstance(pref_data, list) and len(pref_data) >= 3:
            min_val, max_val, label = pref_data[0], pref_data[1], pref_data[2]
            if max_val == float('inf'):
                return f"{label} ({min_val}+ range)"
            elif min_val == max_val == 0:
                return f"No {param_type}"
            else:
                return f"{label} ({min_val}-{max_val} range)"
        return "Any"

@api_router.post("/dashboard/overview")
async def dashboard_overview(request: DashboardRequest):
    try:
        print(f"Dashboard request received: {request.activity}", flush=True)
        
        # Extract weather prediction data
        predictions = request.weather_prediction.get('predictions', {})
        
        # DETERMINISTIC SCORING - Extract and process data
        weather_values = WeatherMapper.extract_weather_values(predictions)
        user_preferences = WeatherMapper.extract_user_preferences(request.user_preferences)
        importance_weights = WeatherMapper.extract_importance_weights(request.user_preferences)
        
        print(f"Weather values: {weather_values}", flush=True)
        print(f"User preferences: {user_preferences}", flush=True)
        print(f"Importance weights: {importance_weights}", flush=True)
        
        # Calculate deterministic overall score
        overall_score, individual_scores = ScoreCalculator.calculate_weather_suitability(
            weather_values, user_preferences, importance_weights
        )
        
        print(f"Calculated overall score: {overall_score}", flush=True)
        print(f"Individual scores: {individual_scores}", flush=True)
        
        # Format weather prediction for prompt
        weather_data = {}
        if 'T2M' in predictions:
            weather_data['temperature'] = {
                "value": predictions['T2M']['value'],
                "unit": predictions['T2M']['unit']
            }
        if 'RH2M' in predictions:
            weather_data['humidity'] = {
                "value": predictions['RH2M']['value'],
                "unit": predictions['RH2M']['unit']
            }
        if 'WS2M' in predictions:
            weather_data['wind_speed'] = {
                "value": predictions['WS2M']['value'],
                "unit": predictions['WS2M']['unit']
            }
        if 'PRECTOTCORR' in predictions:
            weather_data['precipitation'] = {
                "value": predictions['PRECTOTCORR']['value'],
                "unit": predictions['PRECTOTCORR']['unit']
            }
        if 'CLOUD_AMT' in predictions:
            weather_data['cloud_cover'] = {
                "value": predictions['CLOUD_AMT']['value'],
                "unit": predictions['CLOUD_AMT']['unit']
            }

        # Format user preferences for prompt
        user_prefs = {}
        if 'temperature' in request.user_preferences:
            user_prefs['temperature'] = format_user_preference(
                request.user_preferences['temperature'], 'temperature'
            )
        if 'humidity' in request.user_preferences:
            user_prefs['humidity'] = format_user_preference(
                request.user_preferences['humidity'], 'humidity'
            )
        if 'wind' in request.user_preferences:
            user_prefs['wind'] = format_user_preference(
                request.user_preferences['wind'], 'wind'
            )
        if 'rainfall' in request.user_preferences:
            user_prefs['rainfall'] = format_user_preference(
                request.user_preferences['rainfall'], 'rainfall'
            )
        if 'cloud' in request.user_preferences:
            user_prefs['cloud_cover'] = format_user_preference(
                request.user_preferences['cloud'], 'cloud'
            )

        print(f"Weather data: {weather_data}", flush=True)
        print(f"User preferences: {user_prefs}", flush=True)

        # Build analysis array with deterministic scoring data
        analysis_array = []
        for param_name, individual_score in individual_scores.items():
            if param_name in weather_values and param_name in user_preferences:
                predicted_value = weather_values[param_name]
                pref_range = user_preferences[param_name]
                
                # Determine impact based on individual score
                if individual_score >= 80:
                    impact = "Positive"
                elif individual_score >= 50:
                    impact = "Neutral"  
                else:
                    impact = "Negative"
                
                # Format predicted value with appropriate unit
                units = {"temperature": "°C", "humidity": "%", "wind": " km/h", "cloud": "%", "rainfall": " mm/day", "snowfall": " cm"}
                unit = units.get(param_name, "")
                predicted_str = f"{predicted_value}{unit}"
                
                # Format user preference
                if param_name == "temperature":
                    pref_str = f"{pref_range[0]}-{pref_range[1]}°C"
                else:
                    pref_str = f"{pref_range[0]}-{pref_range[1]} range"
                
                analysis_array.append({
                    "parameter": param_name.capitalize(),
                    "predicted_value": predicted_str,
                    "user_preference": pref_str,
                    "impact": impact,
                    "score": individual_score
                })
        
        # Enhanced Gemini prompt with individual scores and penalty information
        gemini_prompt = f"""Generate weather analysis summary and reasoning for outdoor activity.

Activity: {request.activity}
Overall Suitability Score: {overall_score}/100

Detailed Weather Analysis:
"""
        
        # Add individual scores and importance levels for each parameter
        for analysis_item in analysis_array:
            param_lower = analysis_item['parameter'].lower()
            importance = importance_weights.get(param_lower, 'Standard')
            individual_score = analysis_item['score']
            
            gemini_prompt += f"- {analysis_item['parameter']}: {analysis_item['predicted_value']} (User wants: {analysis_item['user_preference']}) - Individual Score: {individual_score:.1f}/100 ({importance} importance) - {analysis_item['impact']} impact\n"
        
        # Count critical failures for penalty explanation
        critical_failures = sum(1 for param, score in individual_scores.items() 
                              if importance_weights.get(param, "Standard") == "Critical" and score < 25.0)
        
        if critical_failures > 0:
            failed_critical_params = [param.capitalize() for param, score in individual_scores.items() 
                                    if importance_weights.get(param, "Standard") == "Critical" and score < 25.0]
            gemini_prompt += f"""
CRITICAL FAILURES DETECTED: {critical_failures} critical parameters scored below 25/100: {', '.join(failed_critical_params)}
This triggered a severe penalty system that reduced the final score significantly (each critical failure applies a 0.5x multiplier).
"""

        gemini_prompt += f"""
Important Instructions:
- The overall score is calculated mathematically using individual parameter scores and importance weights
- If critical failures were detected (score < 25), explain how this severely impacted the final score
- Focus on explaining WHY the score is what it is based on the individual parameter performance

Respond with a JSON object in this exact format:
{{
    "summary": "<Explain the overall suitability score and why it's high/low, mentioning critical failures if any>",
    "analysis": [
        {{
            "parameter": "{analysis_array[0]['parameter'] if analysis_array else 'Temperature'}",
            "predicted_value": "{analysis_array[0]['predicted_value'] if analysis_array else 'N/A'}",
            "user_preference": "{analysis_array[0]['user_preference'] if analysis_array else 'Any'}",
            "impact": "{analysis_array[0]['impact'] if analysis_array else 'Neutral'}",
            "reasoning": "<Explain why this parameter scored {analysis_array[0]['score'] if analysis_array else 'N/A'}/100 and its impact on the activity>"
        }}
    ]
}}

Provide analysis entries for all parameters with reasoning that explains their individual scores and impact on the overall suitability.
"""

        print(f"Sending prompt to Gemini (length: {len(gemini_prompt)})", flush=True)

        # Call Gemini API with retry logic
        try:
            model = genai.GenerativeModel("gemini-2.0-flash")  # Try different model
            response = model.generate_content(
                gemini_prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json",
                    temperature=0,
                    candidate_count=1,
                    # max_output_tokens=2000
                )
            )
            
            print(f"Gemini response received: {response.text[:200]}...", flush=True)
            
        except Exception as gemini_error:
            print(f"Gemini API error: {gemini_error}", flush=True)
            # Fallback response if Gemini fails - use deterministic score with basic reasoning
            return {
                "overall_score": int(overall_score),  # Still use our deterministic calculation
                "individual_scores": individual_scores,
                "summary": f"Weather analysis completed with score {overall_score}/100 for {request.activity}",
                "analysis": [
                    {
                        "parameter": item["parameter"],
                        "predicted_value": item["predicted_value"],
                        "user_preference": item["user_preference"], 
                        "impact": item["impact"],
                        "reasoning": f"Automated analysis based on {item['parameter'].lower()} preferences"
                    }
                    for item in analysis_array
                ]
            }
        
        # Parse Gemini response and combine with deterministic score
        try:
            gemini_result = json.loads(response.text)
            
            # Build final response with deterministic score + AI summary/reasoning
            final_result = {
                "overall_score": int(overall_score),  # Use our deterministic calculation
                "individual_scores": individual_scores,
                "summary": gemini_result.get("summary", f"Weather analysis completed for {request.activity}"),
                "analysis": []
            }
            
            # Combine our deterministic data with AI reasoning
            gemini_analysis = gemini_result.get("analysis", [])
            for i, analysis_item in enumerate(analysis_array):
                reasoning = "Standard analysis completed"
                if i < len(gemini_analysis) and "reasoning" in gemini_analysis[i]:
                    reasoning = gemini_analysis[i]["reasoning"]
                
                final_result["analysis"].append({
                    "parameter": analysis_item["parameter"],
                    "predicted_value": analysis_item["predicted_value"],
                    "user_preference": analysis_item["user_preference"],
                    "impact": analysis_item["impact"],
                    "reasoning": reasoning
                })
            
            return final_result
            
        except json.JSONDecodeError:
            # Clean the response if it has extra text
            text = response.text.strip()
            if text.startswith('```json'):
                text = text[7:]
            if text.endswith('```'):
                text = text[:-3]
            
            try:
                gemini_result = json.loads(text.strip())
                # Same logic as above but with cleaned text
                final_result = {
                    "overall_score": int(overall_score),
                    "individual_scores": individual_scores,
                    "summary": gemini_result.get("summary", f"Weather analysis completed for {request.activity}"),
                    "analysis": []
                }
                
                gemini_analysis = gemini_result.get("analysis", [])
                for i, analysis_item in enumerate(analysis_array):
                    reasoning = "Standard analysis completed"
                    if i < len(gemini_analysis) and "reasoning" in gemini_analysis[i]:
                        reasoning = gemini_analysis[i]["reasoning"]
                    
                    final_result["analysis"].append({
                        "parameter": analysis_item["parameter"],
                        "predicted_value": analysis_item["predicted_value"],
                        "user_preference": analysis_item["user_preference"],
                        "impact": analysis_item["impact"],
                        "reasoning": reasoning
                    })
                
                return final_result
            except json.JSONDecodeError:
                # Ultimate fallback with deterministic data only
                return {
                    "overall_score": int(overall_score),
                    "individual_scores": individual_scores,
                    "summary": f"Weather suitability score: {overall_score}/100 for {request.activity}",
                    "analysis": [
                        {
                            "parameter": item["parameter"],
                            "predicted_value": item["predicted_value"], 
                            "user_preference": item["user_preference"],
                            "impact": item["impact"],
                            "reasoning": f"Calculated based on {item['parameter'].lower()} preferences"
                        }
                        for item in analysis_array
                    ]
                }

    except Exception as e:
        logger.error(f"Error in dashboard overview: {e}", exc_info=True)
        # Return fallback response instead of HTTP error
        # Try to use calculated values if available, otherwise use defaults
        try:
            fallback_score = int(overall_score)
            fallback_analysis = analysis_array
        except (NameError, UnboundLocalError):
            fallback_score = 60
            fallback_analysis = [
                {
                    "parameter": "General",
                    "predicted_value": "Weather data available",
                    "user_preference": "Standard conditions", 
                    "impact": "Neutral",
                    "reasoning": "Standard weather analysis"
                }
            ]
        
        return {
            "overall_score": fallback_score,
            "individual_scores": individual_scores if 'individual_scores' in locals() else {},
            "summary": "Basic weather assessment completed",
            "analysis": fallback_analysis
        }

@api_router.post("/calculate-score")
async def calculate_score(request: ScoreCalculationRequest):
    """
    Calculate overall weather suitability score by first getting weather prediction,
    then calculating the score based on user preferences and importance weights.
    
    Pipeline: Weather Prediction -> Score Calculation -> Response
    """
    try:
        print(f"Score calculation request received for {request.date} at ({request.latitude}, {request.longitude})", flush=True)
        print(f"User preferences: {request.user_preferences}", flush=True)
        print(f"Importance weights: {request.importance_weights}", flush=True)
        
        # Initialize weather service
        weather_service = WeatherService()
        
        # Step 1: Get weather prediction
        prediction_request = PredictionRequest(
            date=request.date,
            latitude=request.latitude,
            longitude=request.longitude,
            parameters="all"  # Get all available parameters
        )
        
        print("Getting weather prediction...", flush=True)
        prediction_response = await weather_service.predict_weather(prediction_request)
        
        if prediction_response.error:
            raise HTTPException(
                status_code=400,
                detail=f"Weather prediction failed: {prediction_response.error}"
            )
        
        print(f"Weather prediction received: {prediction_response.predictions}", flush=True)
        
        # Step 2: Extract weather values from prediction
        weather_values = WeatherMapper.extract_weather_values(prediction_response.predictions)
        print(f"Extracted weather values: {weather_values}", flush=True)
        
        # Step 3: Parse user preferences
        parsed_preferences = WeatherMapper.extract_user_preferences(request.user_preferences)
        print(f"Parsed preferences: {parsed_preferences}", flush=True)
        
        # Step 4: Calculate overall score and individual scores
        overall_score, individual_scores = ScoreCalculator.calculate_weather_suitability(
            weather_values,
            parsed_preferences,
            request.importance_weights
        )
        
        print(f"Calculated overall score: {overall_score}", flush=True)
        print(f"Individual scores: {individual_scores}", flush=True)
        
        # Step 5: Build comprehensive response
        response = {
            "overall_score": overall_score,
            "individual_scores": individual_scores,
            "weather_prediction": {
                "target_date": prediction_response.target_date,
                "location": prediction_response.location,
                "predictions": prediction_response.predictions
            },
            "calculation_details": {
                "weather_values": weather_values,
                "parsed_preferences": {k: {"min": v[0], "max": v[1]} for k, v in parsed_preferences.items()},
                "importance_weights": request.importance_weights,
                "critical_failures": [
                    param for param, score in individual_scores.items()
                    if request.importance_weights.get(param, "Standard") == "Critical" and score < 25.0
                ]
            }
        }
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in score calculation: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Score calculation failed: {str(e)}"
        )

@api_router.post("/dashboard/options")
async def dashboard_options(request: DashboardOptionsRequest):
    """
    Analyze weather options for 7 consecutive days (3 before + target + 3 after) 
    and recommend the best day for the activity using AI analysis.
    
    Pipeline: Target Date -> 7-Day Predictions -> Score Calculation -> AI Recommendation
    """
    try:
        print(f"=== DASHBOARD OPTIONS REQUEST START ===", flush=True)
        print(f"Activity: {request.activity}", flush=True)
        
        # Extract target date from weather prediction
        target_date = request.weather_prediction.get('target_date')
        if not target_date:
            raise HTTPException(
                status_code=400,
                detail="target_date not found in weather_prediction data"
            )
        
        print(f"Target date: {target_date}", flush=True)
        print(f"Location: {request.location}", flush=True)
        
        # Generate 7 consecutive dates (3 before + target + 3 after)
        consecutive_dates = DateUtils.get_consecutive_dates(target_date, 3, 3)
        print(f"Analyzing dates: {consecutive_dates}", flush=True)
        
        # Initialize weather service
        weather_service = WeatherService()
        
        # Extract parameters from existing prediction
        original_params = request.weather_prediction.get('requested_parameters', ['T2M', 'RH2M', 'WS2M', 'PRECTOTCORR', 'CLOUD_AMT'])
        parameters_string = ",".join(original_params)
        
        print(f"Using parameters: {parameters_string}", flush=True)
        
        # EFFICIENT APPROACH: Single data fetch, multiple date analysis
        print("Using efficient multi-date prediction approach...", flush=True)
        
        # Get predictions for all 7 dates efficiently
        daily_predictions = await weather_service.predict_multiple_dates_efficiently(
            latitude=request.location['latitude'],
            longitude=request.location['longitude'],
            target_dates=consecutive_dates,
            parameters=parameters_string
        )
        
        print(f"✓ Efficient prediction completed for {len(daily_predictions)} dates", flush=True)
        
        # Calculate scores for each date
        daily_scores = {}
        
        for date in consecutive_dates:
            if date in daily_predictions:
                try:
                    prediction_response = daily_predictions[date]
                    
                    # Calculate score for this date
                    weather_values = WeatherMapper.extract_weather_values(prediction_response.predictions)
                    user_preferences = WeatherMapper.extract_user_preferences(request.user_preferences)
                    importance_weights = WeatherMapper.extract_importance_weights(request.user_preferences)
                    
                    overall_score, individual_scores = ScoreCalculator.calculate_weather_suitability(
                        weather_values, user_preferences, importance_weights
                    )
                    
                    daily_scores[date] = {
                        "overall_score": overall_score,
                        "individual_scores": individual_scores,
                        "weather_values": weather_values
                    }
                    
                    print(f"✓ Score calculated for {date}: {overall_score}/100", flush=True)
                    
                except Exception as e:
                    print(f"✗ Error calculating score for {date}: {e}", flush=True)
                    daily_scores[date] = {
                        "overall_score": 0,
                        "individual_scores": {},
                        "weather_values": {},
                        "error": str(e)
                    }
            else:
                print(f"✗ No prediction available for {date}", flush=True)
                daily_scores[date] = {
                    "overall_score": 0,
                    "individual_scores": {},
                    "weather_values": {},
                    "error": "Prediction failed"
                }
        
        # Prepare data for Gemini analysis
        scores_summary = []
        for date in consecutive_dates:
            score_data = daily_scores[date]
            display_date = DateUtils.format_date_for_display(date)
            
            # Determine day type (before, target, after)
            if date == target_date:
                day_type = "Target Day"
            elif date < target_date:
                day_type = "Before Target"
            else:
                day_type = "After Target"
            
            scores_summary.append({
                "date": date,
                "display_date": display_date,
                "day_type": day_type,
                "overall_score": score_data["overall_score"],
                "individual_scores": score_data.get("individual_scores", {}),
                "weather_values": score_data.get("weather_values", {}),
                "has_error": "error" in score_data
            })
        
        # Sort by score for easier analysis
        scores_summary.sort(key=lambda x: x["overall_score"], reverse=True)
        
        print(f"Best scoring day: {scores_summary[0]['date']} with {scores_summary[0]['overall_score']}/100", flush=True)
        
        # Generate Gemini prompt for recommendation
        gemini_prompt = f"""You are an expert activity planner. Analyze weather suitability scores for 7 consecutive days and recommend the best day for the given activity.

Activity: {request.activity}
Target Date Originally Requested: {DateUtils.format_date_for_display(target_date)}

Weather Suitability Analysis (7 consecutive days):

"""
        
        # Add detailed analysis for each day
        for i, day_data in enumerate(consecutive_dates):
            score_info = daily_scores[day_data]
            display_date = DateUtils.format_date_for_display(day_data)
            
            if day_data == target_date:
                day_marker = "🎯 TARGET DAY"
            elif day_data < target_date:
                day_marker = "📅 BEFORE"
            else:
                day_marker = "📅 AFTER"
            
            gemini_prompt += f"{day_marker} - {display_date}:\n"
            gemini_prompt += f"  Overall Suitability Score: {score_info['overall_score']}/100\n"
            
            if score_info.get('individual_scores'):
                gemini_prompt += f"  Individual Parameter Scores:\n"
                for param, score in score_info['individual_scores'].items():
                    gemini_prompt += f"    - {param.capitalize()}: {score:.1f}/100\n"
            
            if score_info.get('weather_values'):
                gemini_prompt += f"  Weather Conditions:\n"
                weather = score_info['weather_values']
                units = {"temperature": "°C", "humidity": "%", "wind": " km/h", "cloud": "%", "rainfall": " mm/day", "snowfall": " cm"}
                for param, value in weather.items():
                    unit = units.get(param, "")
                    gemini_prompt += f"    - {param.capitalize()}: {value}{unit}\n"
            
            if score_info.get('error'):
                gemini_prompt += f"  ⚠️ Data Error: {score_info['error']}\n"
            
            gemini_prompt += "\n"
        
        # Add recommendation request
        gemini_prompt += f"""Based on this analysis, provide a recommendation in JSON format:

Important considerations:
- Higher scores indicate better weather suitability for {request.activity}
- The user originally wanted {DateUtils.format_date_for_display(target_date)} but may be flexible
- Consider both the absolute score and the weather conditions
- If no suitable date (e.g., all scores are too low or weather is unfavorable), set "recommended_date" to null
- Explain why the recommended day is better than alternatives

Respond with this exact JSON structure:
{{
    "recommended_date": "YYYY-MM-DD or null",
    "recommendation_reason": "Detailed explanation of why this day is best",
    "target_date_analysis": "Analysis of the originally requested date",
    "alternative_options": [
        {{
            "date": "YYYY-MM-DD",
            "score": 85,
            "reason": "Brief reason why this is a good alternative"
        }}
    ],
    "weather_summary": "Brief summary of the weather patterns across the 7 days"
}}"""

        print(f"Sending Gemini prompt (length: {len(gemini_prompt)})", flush=True)
        
        # Call Gemini API for recommendation
        try:
            model = genai.GenerativeModel("gemini-2.0-flash")
            response = model.generate_content(
                gemini_prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json",
                    temperature=0.1,
                    candidate_count=1
                )
            )
            
            print(f"Gemini response received: {response.text[:200]}...", flush=True)
            
            # Parse Gemini response
            try:
                gemini_result = json.loads(response.text)
            except json.JSONDecodeError:
                # Clean response if needed
                text = response.text.strip()
                if text.startswith('```json'):
                    text = text[7:]
                if text.endswith('```'):
                    text = text[:-3]
                gemini_result = json.loads(text.strip())
            
        except Exception as gemini_error:
            print(f"Gemini API error: {gemini_error}", flush=True)
            # Fallback recommendation based on highest score
            best_day = max(scores_summary, key=lambda x: x["overall_score"])
            gemini_result = {
                "recommended_date": best_day["date"],
                "recommendation_reason": f"This day has the highest suitability score ({best_day['overall_score']}/100) for {request.activity}",
                "target_date_analysis": f"Original target date scored {daily_scores[target_date]['overall_score']}/100",
                "alternative_options": [
                    {
                        "date": day["date"],
                        "score": day["overall_score"],
                        "reason": f"Score: {day['overall_score']}/100"
                    }
                    for day in scores_summary[1:4]  # Top 3 alternatives
                ],
                "weather_summary": "Weather analysis completed with mathematical scoring"
            }
        
        # Build final response
        final_response = {
            "activity": request.activity,
            "target_date": target_date,
            "analyzed_dates": consecutive_dates,
            "daily_scores": {
                date: {
                    "date": date,
                    "display_date": DateUtils.format_date_for_display(date),
                    "overall_score": score_data["overall_score"],
                    "individual_scores": score_data.get("individual_scores", {}),
                    "weather_summary": {
                        param: f"{value}{units.get(param, '')}"
                        for param, value in score_data.get("weather_values", {}).items()
                        for units in [{'temperature': '°C', 'humidity': '%', 'wind': ' km/h', 'cloud': '%', 'rainfall': ' mm/day', 'snowfall': ' cm'}]
                    },
                    "is_target_date": date == target_date,
                    "has_error": "error" in score_data
                }
                for date, score_data in daily_scores.items()
            },
            "ai_recommendation": gemini_result,
            "best_scoring_date": max(scores_summary, key=lambda x: x["overall_score"])["date"],
            "worst_scoring_date": min(scores_summary, key=lambda x: x["overall_score"])["date"]
        }
        
        print(f"=== DASHBOARD OPTIONS REQUEST END ===", flush=True)
        return final_response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in dashboard options: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Failed to analyze dashboard options: {str(e)}"
        )