from fastapi import APIRouter, HTTPException
from ...models import ActivityRequest
import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter()

@router.post("/validate")
async def check_activity(req: ActivityRequest):
    # This prompt is structured for clarity and better model performance.
    # 1. It defines a clear role for the AI.
    # 2. It provides detailed data schemas with units.
    # 3. It requests a specific JSON structure with indices that match the frontend state.
    prompt = f"""
    You are an expert outdoor activity planner. Your task is to analyze an activity and determine its validity as an outdoor activity.
    If it is valid, you must suggest the ideal weather conditions for it.

    Activity Name: "{req.activity}"

    First, determine if this is a valid outdoor activity.
    - If it is NOT a valid outdoor activity (e.g., "watching movies", "sleeping"), respond with the 'invalid' JSON format.
    - If it IS a valid outdoor activity (e.g., "hiking", "picnic", "skiing"), respond with the 'valid' JSON format.

    --- DATA SCHEMAS ---
    Temperature:
    - A range in Celsius. Suggest a reasonable min and max value. Example: [18, 25]. No need for an index.

    Humidity (index):
    - 0: [0, 0, "None"]
    - 1: [1, 30, "Low"]
    - 2: [31, 60, "Moderate"]
    - 3: [61, 80, "High"]
    - 4: [81, 100, "Saturated"]

    Wind Speed (km/h) (index):
    - 0: [0, 5, "Breeze"]
    - 1: [6, 15, "Moderate"]
    - 2: [16, 30, "Strong"]
    - 3: [31, 50, "Very strong"]
    - 4: [51, Infinity, "Stormy"]

    Cloud Cover (%) (index):
    - 0: [0, 10, "Clear"]
    - 1: [11, 40, "Mostly clear"]
    - 2: [41, 70, "Partly cloudy"]
    - 3: [71, 90, "Mostly cloudy"]
    - 4: [91, 100, "Overcast"]

    Rainfall (mm/day) (index):
    - 0: [0, 0, "None"]
    - 1: [0.1, 6, "Drizzle"]
    - 2: [6.1, 24, "Moderate"]
    - 3: [24.1, 96, "Heavy"]
    - 4: [96.1, Infinity, "Very heavy"]

    Snowdepth (cm) (index): // mapped to snowfall in response
    - 0: [0, 0, "No snow"]
    - 1: [0.1, 24, "Flurries"]
    - 2: [24.1, 60, "Steady snow"]
    - 3: [60.1, 120, "Snowstorm"]
    - 4: [120.1, Infinity, "Blizzard"]
    --- END OF SCHEMAS ---
    
    Suggest a numeric value and the index the numeric value falls under for the specified activity.
    Respond ONLY with a single, valid JSON object. Do not include markdown formatting or any other text.

    If the activity is NOT valid, use this exact format:
    {{
      "validActivity": false,
      "error": "A brief explanation of why it's not a valid outdoor activity."
    }}

    If the activity IS valid, use this exact format, providing your suggestions:
    {{
      "validActivity": true,
      "suggestions": {{
        "temperature": [min_temp, max_temp],
        "humidity": [index, value], ## example [1, 5.8]
        "wind": [index, value], ## example [3, 46]
        "cloud": [index, value],
        "rainfall": [index, value],
        "snowfall": [index, value]
      }}
    }}
    """

    try:
        model = genai.GenerativeModel("gemini-2.0-flash") # Using a slightly more capable model for better JSON adherence
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        # The model is now configured to return only JSON, making parsing more reliable.
        result = json.loads(response.text)
        return result

    except Exception as e:
        # This will catch JSON parsing errors or other API issues.
        raise HTTPException(status_code=500, detail=f"An error occurred with the generative model: {str(e)}")