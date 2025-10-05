import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

// API Service Class
class ApiService {
  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 60000, // 60 second timeout
    });

    // Response interceptor to handle common response format
    this.axiosInstance.interceptors.response.use(
      (response) => {
        return {
          data: response.data,
          status: response.status,
          success: true,
        };
      },
      (error) => {
        if (error.response) {
          // Server responded with error status
          return {
            data: error.response.data,
            status: error.response.status,
            success: false,
            error: error.response.data?.message || error.response.data?.error || 'Server error',
          };
        } else if (error.request) {
          // Request was made but no response received
          return {
            data: null,
            status: 0,
            success: false,
            error: 'Network error - unable to reach server',
          };
        } else {
          // Something else happened
          return {
            data: null,
            status: 0,
            success: false,
            error: error.message || 'Unknown error occurred',
          };
        }
      }
    );
  }

  /**
   * Validate activity with backend LLM
   * @param {string} activity - User's activity description
   * @returns {Promise} Validation response
   */
  async validateActivity(activity) {
    return this.axiosInstance.post('/validate', { activity });
  }

  /**
   * Start weather analysis
   * @param {object} analysisData - Complete user query data
   * @returns {Promise} Analysis response
   */
  async WeatherAnalysis(analysisData) {
    return this.axiosInstance.post('/weather/predict', analysisData);
  }

  /**
   * Check analysis status
   * @param {string} analysisId - Analysis ID from initial request
   * @returns {Promise} Status response
   */
  async checkAnalysisStatus(analysisId) {
    return this.axiosInstance.get(`/weather/status/${analysisId}`);
  }

  /**
   * Get analysis results
   * @param {string} analysisId - Analysis ID
   * @returns {Promise} Results response
   */
  async getAnalysisResults(analysisId) {
    return this.axiosInstance.get(`/weather/result/${analysisId}`);
  }

  /**
   * Get dashboard data for overview with weather prediction and user preferences
   * @param {object} dashboardData - Weather prediction and user preferences data
   * @returns {Promise} Dashboard data response with overall_score, summary, and analysis
   */
  async getDashboardData(dashboardData) {
    return this.axiosInstance.post('/dashboard/overview', dashboardData);
  }

  /**
   * Get dashboard options analysis for 7 consecutive days
   * @param {object} optionsData - Contains activity, location, weather_prediction, and user_preferences
   * @returns {Promise} Dashboard options response with 7-day analysis and AI recommendation
   */
  async getDashboardOptions(optionsData) {
    try {
      console.log('Calling dashboard options API with:', optionsData);
      
      const response = await this.axiosInstance.post('/dashboard/options', {
        activity: optionsData.activity,
        location: optionsData.location,
        weather_prediction: optionsData.weather_prediction,
        user_preferences: optionsData.user_preferences,
        timestamp: Date.now() // Add timestamp to prevent caching
      });
      
      console.log('Dashboard options response received:', response.data);
      return response;
      
    } catch (error) {
      console.error('Error in getDashboardOptions API call:', error);
      
      // Enhanced error handling
      if (error.response) {
        // Server responded with error status
        console.error('Response error:', error.response.data);
        console.error('Status code:', error.response.status);
      } else if (error.request) {
        // Request was made but no response received
        console.error('No response received:', error.request);
      } else {
        // Something else happened
        console.error('Request setup error:', error.message);
      }
      
      throw error;
    }
  }
}

// Create and export singleton instance
const apiService = new ApiService();

export default apiService;