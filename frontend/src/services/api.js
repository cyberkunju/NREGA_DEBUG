import axios from 'axios';

// API base URL - can be configured via environment variable
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Request timeout in milliseconds
const REQUEST_TIMEOUT = 10000;

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry configuration
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // 1 second

/**
 * Delay helper for retry logic
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Retry wrapper for API calls
 */
const retryRequest = async (requestFn, retries = MAX_RETRIES) => {
  try {
    return await requestFn();
  } catch (error) {
    if (retries > 0 && isRetryableError(error)) {
      await delay(RETRY_DELAY);
      return retryRequest(requestFn, retries - 1);
    }
    throw error;
  }
};

/**
 * Check if error is retryable
 */
const isRetryableError = (error) => {
  // Retry on network errors or 5xx server errors
  return (
    !error.response ||
    (error.response.status >= 500 && error.response.status < 600) ||
    error.code === 'ECONNABORTED' ||
    error.code === 'ETIMEDOUT'
  );
};

/**
 * Error handler to format error messages
 */
const handleError = (error) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    
    if (data && data.error) {
      return {
        message: data.error.message || 'An error occurred',
        code: data.error.code,
        suggestions: data.error.suggestions,
        status,
      };
    }
    
    return {
      message: `Server error: ${status}`,
      status,
    };
  } else if (error.request) {
    // Request made but no response received
    return {
      message: 'Unable to connect. Please check your internet connection.',
      code: 'NETWORK_ERROR',
    };
  } else {
    // Error in request setup
    return {
      message: error.message || 'An unexpected error occurred',
      code: 'REQUEST_ERROR',
    };
  }
};

/**
 * Fetch list of all districts
 * Implements localStorage caching with 24-hour TTL
 * @returns {Promise<Array<string>>} Array of district names
 */
export const getDistricts = async () => {
  const CACHE_KEY = 'mgnrega_districts_v2'; // Changed key to invalidate old cache
  const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  try {
    // Check localStorage cache first
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      const { districts, timestamp } = JSON.parse(cachedData);
      const age = Date.now() - timestamp;
      
      // Return cached data if still fresh
      if (age < CACHE_DURATION) {
        console.log('Using cached district list');
        return { districts, fromCache: true };
      }
    }

    // Fetch from API if cache is stale or missing
    const response = await retryRequest(() => apiClient.get('/districts'));
    const districts = response.data.districts || [];
    
    // Update cache
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        districts,
        timestamp: Date.now()
      }));
    } catch (storageError) {
      // localStorage might be full or disabled, continue without caching
      console.warn('Failed to cache districts:', storageError);
    }
    
    return { districts, fromCache: false };
  } catch (error) {
    // If API fails, try to return stale cache as fallback
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      const { districts } = JSON.parse(cachedData);
      console.log('API failed, using stale cached district list');
      return { districts, fromCache: true, stale: true };
    }
    
    throw handleError(error);
  }
};

/**
 * Fetch performance data for ALL districts in a single request
 * This replaces 736 individual API calls with 1 bulk call
 * @returns {Promise<Object>} All districts with performance metrics
 */
export const getAllPerformance = async () => {
  try {
    console.log('🔄 Fetching all district performance data in single request...');
    const startTime = Date.now();
    
    const response = await retryRequest(() => 
      apiClient.get('/performance/all')
    );
    
    const loadTime = Date.now() - startTime;
    
    console.log('[getAllPerformance] Raw response:', response);
    console.log('[getAllPerformance] Response data keys:', Object.keys(response.data || {}));
    console.log('[getAllPerformance] Districts array:', response.data.districts);
    console.log(`✅ Loaded ${response.data.metadata?.totalDistricts || 'unknown'} districts in ${loadTime}ms`);
    console.log(`📅 Data last synced: ${response.data.metadata?.lastSync ? new Date(response.data.metadata.lastSync).toLocaleString() : 'unknown'}`);
    
    return response.data;
  } catch (error) {
    console.error('❌ Failed to fetch all performance data:', error);
    throw handleError(error);
  }
};

/**
 * Fetch performance data for a specific district
 * @param {string} districtName - Name of the district
 * @returns {Promise<Object>} Performance data object
 */
export const getPerformance = async (districtName) => {
  try {
    const encodedName = encodeURIComponent(districtName);
    const response = await retryRequest(() => 
      apiClient.get(`/performance/${encodedName}`)
    );
    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};

/**
 * Check API health status
 * @returns {Promise<Object>} Health status object
 */
export const getHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    throw handleError(error);
  }
};

const apiService = {
  getDistricts,
  getPerformance,
  getHealth,
};

export default apiService;
