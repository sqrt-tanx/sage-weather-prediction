/**
 * Weather ranges configuration
 * Single source of truth for weather preference ranges
 */
export const weatherRanges = {
  humidity: [
    [0, 0, "None"],
    [1, 30, "Low"],
    [31, 60, "Moderate"],
    [61, 80, "High"],
    [81, 100, "Saturated"],
  ],
  wind: [
    [0, 5, "Breeze"],
    [6, 15, "Moderate"],
    [16, 30, "Strong"],
    [31, 50, "Very strong"],
    [51, Infinity, "Stormy"],
  ],
  cloud: [
    [0, 10, "Clear"],
    [11, 40, "Mostly clear"],
    [41, 70, "Partly cloudy"],
    [71, 90, "Mostly cloudy"],
    [91, 100, "Overcast"],
  ],
  rainfall: [
    [0, 0, "None"],
    [0.1, 6, "Drizzle / Light"],
    [6.1, 24, "Moderate"],
    [24.1, 96, "Heavy"],
    [96.1, Infinity, "Very heavy"],
  ],
  snowfall: [  // Actually "snow depth" in cm
    [0, 0, "No snow"],
    [0.1, 24, "Flurries"],
    [24.1, 60, "Steady snow"],
    [60.1, 120, "Snowstorm"],
    [120.1, Infinity, "Blizzard"],
  ],
};

/**
 * Converts weather state indices to actual range values
 * @param {Object} weatherState - State object with temperatureRange and selectedOptions
 * @returns {Object} - Converted preferences with actual range values
 */
export const convertWeatherStatesToRanges = (weatherState) => {
  return {
    temperature: weatherState.temperatureRange,
    humidity: weatherRanges.humidity[weatherState.selectedOptions.humidity],
    wind: weatherRanges.wind[weatherState.selectedOptions.wind],
    cloud: weatherRanges.cloud[weatherState.selectedOptions.cloud],
    rainfall: weatherRanges.rainfall[weatherState.selectedOptions.rainfall],
    snowfall: weatherRanges.snowfall[weatherState.selectedOptions.snowfall],
  };
};