import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { ApiResponse } from '../types/auth';

// API base configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const API_TIMEOUT = 30000; // 30 seconds

// Create axios instance with default configuration
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor for adding common headers
apiClient.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    // Add request timestamp
    config.headers = {
      ...config.headers,
      'X-Request-Timestamp': Date.now().toString(),
    };

    // Add client info
    config.headers['X-Client-Version'] = '1.0.0';
    config.headers['X-Client-Platform'] = 'web';

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data,
      });
    }

    return config;
  },
  (error: AxiosError) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling responses and errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.status} ${response.config.url}`, {
        data: response.data,
        headers: response.headers,
      });
    }

    return response;
  },
  (error: AxiosError) => {
    const { response, request, message } = error;

    // Log error in development
    if (import.meta.env.DEV) {
      console.error('[API Response Error]', {
        message,
        status: response?.status,
        data: response?.data,
        url: request?.responseURL,
      });
    }

    // Handle different error scenarios
    if (response) {
      // Server responded with error status
      const errorData = response.data as ApiResponse;
      
      switch (response.status) {
        case 400:
          // Bad Request
          throw new Error(errorData.message || 'Invalid request data');
        
        case 401:
          // Unauthorized - handled by auth interceptor
          throw new Error(errorData.message || 'Authentication required');
        
        case 403:
          // Forbidden
          throw new Error(errorData.message || 'Access denied');
        
        case 404:
          // Not Found
          throw new Error(errorData.message || 'Resource not found');
        
        case 409:
          // Conflict
          throw new Error(errorData.message || 'Resource conflict');
        
        case 422:
          // Validation Error
          throw new Error(errorData.message || 'Validation failed');
        
        case 429:
          // Too Many Requests
          throw new Error(errorData.message || 'Rate limit exceeded');
        
        case 500:
          // Internal Server Error
          throw new Error(errorData.message || 'Server error occurred');
        
        case 502:
          // Bad Gateway
          throw new Error('Service temporarily unavailable');
        
        case 503:
          // Service Unavailable
          throw new Error('Service maintenance in progress');
        
        default:
          throw new Error(errorData.message || 'An unexpected error occurred');
      }
    } else if (request) {
      // Network error
      throw new Error('Network error - please check your connection');
    } else {
      // Request setup error
      throw new Error('Request configuration error');
    }
  }
);

// Utility functions for common API operations
export const apiUtils = {
  /**
   * Get request with query parameters
   */
  async get<T = any>(url: string, params?: any): Promise<T> {
    const response = await apiClient.get<T>(url, { params });
    return response.data;
  },

  /**
   * Post request with data
   */
  async post<T = any>(url: string, data?: any): Promise<T> {
    const response = await apiClient.post<T>(url, data);
    return response.data;
  },

  /**
   * Put request with data
   */
  async put<T = any>(url: string, data?: any): Promise<T> {
    const response = await apiClient.put<T>(url, data);
    return response.data;
  },

  /**
   * Patch request with data
   */
  async patch<T = any>(url: string, data?: any): Promise<T> {
    const response = await apiClient.patch<T>(url, data);
    return response.data;
  },

  /**
   * Delete request
   */
  async delete<T = any>(url: string): Promise<T> {
    const response = await apiClient.delete<T>(url);
    return response.data;
  },

  /**
   * Upload file with progress tracking
   */
  async upload<T = any>(
    url: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data;
  },

  /**
   * Download file
   */
  async download(url: string, filename?: string): Promise<void> {
    const response = await apiClient.get(url, {
      responseType: 'blob',
    });

    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },

  /**
   * Cancel request
   */
  createCancelToken() {
    return axios.CancelToken.source();
  },

  /**
   * Check if error is a cancel token
   */
  isCancel(error: any): boolean {
    return axios.isCancel(error);
  },
};

// Health check endpoint
export const healthCheck = async (): Promise<{ status: string; timestamp: string }> => {
  return apiUtils.get('/health');
};

// Export configured instance
export default apiClient;