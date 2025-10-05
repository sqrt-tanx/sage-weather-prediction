Methodology for Calculating the Weather Suitability Score
1. Overview
This document outlines the methodology used to calculate a personalized Weather Suitability Score. The score, on a scale of 0 to 100, represents how suitable the predicted weather is for a given activity, based on a user's specific preferences and the importance they assign to each weather condition.

The core of the system is a weighted average calculation. It first scores each individual weather parameter against the user's preference and then combines these scores, giving more weight to the parameters the user deems most important.

2. Core Components
The calculation relies on three key pieces of input data:

User Preferences: The user's ideal range for each weather parameter (e.g., Temperature between 20°C and 28°C).

Weather Predictions: The forecasted value for each weather parameter (e.g., Temperature is 23°C).

Importance Weights: A user-selected level of importance for each parameter (e.g., Temperature is "Major").

3. The Calculation Process
The final score is generated in a two-step process: first scoring each parameter individually, and then combining them using the importance weights.

Step 1: Calculate the individual_score (0-100)
For each weather parameter, we calculate a normalized score that represents how well the prediction matches the user's preference.

Perfect Match: If the predicted_value falls within the user's preference_range, the individual_score for that parameter is 100.

Outside the Range: If the prediction is outside the range, the score is penalized based on its distance from the ideal range. This penalty is determined by a pre-configured max_deviation value, which defines at what point the condition becomes completely "unacceptable" (a score of 0).

The formula used is: individual_score = 100 - (deviation / max_deviation) * 100

For example, if a user's max preferred temperature is 28°C, the prediction is 30°C, and the max_deviation for temperature is 10°C, the score would be 100 - (2 / 10) * 100 = 80.

Step 2: Apply Importance Weights and Calculate the overall_score
We convert the user's qualitative importance selection (e.g., "Major") into a numerical weight. To ensure that high-importance items have a disproportionately large effect, we use a non-linear scale.

Importance-to-Weight Mapping:

Optional: 0.1 (A tiny weight to keep it in calculations without real influence)

Minor: 1

Standard: 4

Major: 8

Critical: 16

The overall_score is the weighted average of all the individual scores.

Formula:
overall_score = Σ(individual_score * weight) / Σ(weights)

This formula ensures the final score is always normalized back to the 0-100 scale, providing a consistent and easy-to-understand result.

4. Example Walkthrough
Let's assume the following inputs:

Parameter	User Preference	Prediction	Importance
Temperature	[20, 28]	25	Major
Rainfall	[0, 0]	1	Critical

Export to Sheets
Calculation:

Individual Scores:

Temperature: The prediction 25 is within the [20, 28] range.

individual_score = 100

Rainfall: The prediction 1 is outside the [0, 0] range. The deviation is 1. Assume max_deviation for rainfall is 5.

individual_score = 100 - (1 / 5) * 100 = 80

Numerical Weights:

Temperature ("Major"): weight = 8

Rainfall ("Critical"): weight = 16

Final Score Calculation:

weighted_score_sum = (100 * 8) + (80 * 16) = 800 + 1280 = 2080

total_weight_sum = 8 + 16 = 24

overall_score = 2080 / 24 = 86.7

The final suitability score for the activity is 86.7 / 100.