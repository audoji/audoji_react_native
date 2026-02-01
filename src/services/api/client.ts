import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { getToken, removeToken } from '../../utils/tokenStorage';
import { API_BASE_URL, API_TIMEOUT, DEBUG_MODE, APP_NAME } from '../../config/environment';

// Declare __DEV__ global for React Native
declare const __DEV__: boolean;

// Helper function to check if logging is enabled (must be defined before use)
const shouldLog = () => __DEV__ || DEBUG_MODE;

// API Configuration
const API_CONFIG = {
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
};

// Create Axios instance
const apiClient: AxiosInstance = axios.create(API_CONFIG);

// Log API configuration on initialization
if (shouldLog()) {
  console.log(`🚀 [API] Initialized with baseURL: ${API_BASE_URL}`);
  console.log(`🚀 [API] Timeout: ${API_TIMEOUT}ms`);
  console.log(`🚀 [API] Environment: ${APP_NAME}`);
}

// Helper function to mask sensitive data in headers
const maskHeaders = (headers: any) => {
  const masked = { ...headers };
  if (masked.Authorization) {
    masked.Authorization = 'Bearer ***';
  }
  return masked;
};

// Request interceptor to add auth token and log requests
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await getToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('Failed to get token for request:', error);
    }

    // Log request details
    if (shouldLog()) {
      const url = config.url ? `${config.baseURL || ''}${config.url}` : 'unknown';
      const method = config.method?.toUpperCase() || 'UNKNOWN';
      const headers = maskHeaders(config.headers || {});
      
      console.log(`📤 [API] ${method} ${url}`);
      console.log(`📤 [API] Headers:`, headers);
      
      if (config.data) {
        const dataStr = typeof config.data === 'string' 
          ? config.data 
          : JSON.stringify(config.data);
        const preview = dataStr.length > 500 ? `${dataStr.substring(0, 500)}...` : dataStr;
        console.log(`📤 [API] Body:`, preview);
      }
      
      if (config.params) {
        console.log(`📤 [API] Query params:`, config.params);
      }
    }

    return config;
  },
  (error) => {
    if (shouldLog()) {
      console.error('❌ [API] Request error:', error);
    }
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and token refresh
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful responses
    if (shouldLog()) {
      const url = response.config.url ? `${response.config.baseURL || ''}${response.config.url}` : 'unknown';
      const method = response.config.method?.toUpperCase() || 'UNKNOWN';
      const status = response.status;
      
      console.log(`📡 [API] ${method} ${url} → ${status}`);
      
      if (response.data) {
        const dataStr = typeof response.data === 'string' 
          ? response.data 
          : JSON.stringify(response.data);
        const preview = dataStr.length > 500 ? `${dataStr.substring(0, 500)}...` : dataStr;
        console.log(`📦 [API] Response:`, preview);
      }
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Log error responses
    if (shouldLog()) {
      const url = error.config?.url ? `${error.config.baseURL || ''}${error.config.url}` : 'unknown';
      const method = error.config?.method?.toUpperCase() || 'UNKNOWN';
      
      if (error.response) {
        const status = error.response.status;
        console.error(`❌ [API] ${method} ${url} → ${status}`);
        
        if (error.response.data) {
          const dataStr = typeof error.response.data === 'string' 
            ? error.response.data 
            : JSON.stringify(error.response.data);
          console.error(`❌ [API] Error response:`, dataStr);
        }
      } else {
        console.error(`❌ [API] ${method} ${url} → Network Error`);
        console.error(`❌ [API] Error message:`, error.message);
      }
    }

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Remove invalid token
        await removeToken();
        
        // Redirect to login or emit auth error event
        // This will be handled by the AuthContext
        if (shouldLog()) {
          console.warn('🔐 [API] Authentication failed, token removed');
        }
        
        // You can emit a custom event here for the auth context to handle
        // EventEmitter.emit('auth:logout');
        
      } catch (tokenError) {
        console.error('Error handling auth failure:', tokenError);
      }
    }

    // Handle network errors
    if (!error.response) {
      if (shouldLog()) {
        console.error('❌ [API] Network error:', error.message);
      }
      return Promise.reject({
        message: 'Network error. Please check your connection.',
        type: 'NETWORK_ERROR',
      });
    }

    // Handle other HTTP errors
    const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
    
    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      data: error.response?.data,
    });
  }
);

export default apiClient; 