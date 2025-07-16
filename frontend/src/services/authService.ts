import axios, { AxiosResponse } from 'axios';
import { apiClient } from './apiClient';
import { 
  LoginCredentials, 
  RegisterData, 
  AuthResponse, 
  User, 
  PasswordResetRequest,
  PasswordChangeRequest,
  EmailVerificationRequest
} from '../types/auth';

// Auth service endpoints
const AUTH_ENDPOINTS = {
  LOGIN: '/api/auth/login',
  REGISTER: '/api/auth/register',
  LOGOUT: '/api/auth/logout',
  REFRESH: '/api/auth/refresh',
  VERIFY_EMAIL: '/api/auth/verify-email',
  FORGOT_PASSWORD: '/api/auth/reset-password',
  RESET_PASSWORD: '/api/auth/change-password',
  GET_CURRENT_USER: '/api/auth/me',
  GET_SESSIONS: '/api/auth/sessions',
  REVOKE_SESSION: '/api/auth/sessions',
  VALIDATE_TOKEN: '/api/auth/validate',
};

// Device info helper
const getDeviceInfo = () => {
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;
  
  // Simple device type detection
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
  const isTablet = /iPad|Android(?!.*Mobile)/i.test(userAgent);
  
  let deviceType = 'desktop';
  if (isMobile) deviceType = 'mobile';
  if (isTablet) deviceType = 'tablet';
  
  return {
    userAgent,
    platform,
    deviceType,
    deviceName: `${deviceType} - ${platform}`,
    appVersion: '1.0.0',
    timestamp: new Date().toISOString(),
  };
};

export const authService = {
  /**
   * Login user with credentials
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const deviceInfo = getDeviceInfo();
    
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      AUTH_ENDPOINTS.LOGIN,
      {
        ...credentials,
        deviceInfo,
      }
    );
    
    const { accessToken, refreshToken } = response.data;
    
    // Store tokens
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    
    return response.data;
  },

  /**
   * Register new user
   */
  async register(userData: RegisterData): Promise<AuthResponse> {
    const deviceInfo = getDeviceInfo();
    
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      AUTH_ENDPOINTS.REGISTER,
      {
        ...userData,
        deviceInfo,
      }
    );
    
    const { accessToken, refreshToken } = response.data;
    
    // Store tokens
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('refreshToken', refreshToken);
    }
    
    return response.data;
  },

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post(AUTH_ENDPOINTS.LOGOUT);
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      // Always clear local storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await apiClient.post(
      AUTH_ENDPOINTS.REFRESH,
      {
        refreshToken,
      }
    );
    
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
    
    // Update stored tokens
    if (newAccessToken) {
      localStorage.setItem('accessToken', newAccessToken);
    }
    if (newRefreshToken) {
      localStorage.setItem('refreshToken', newRefreshToken);
    }
    
    return response.data;
  },

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ success: boolean; user?: User; message: string }> {
    const response: AxiosResponse<{ success: boolean; user?: User; message: string }> = await apiClient.post(
      AUTH_ENDPOINTS.VERIFY_EMAIL,
      { token }
    );
    
    return response.data;
  },

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await apiClient.post(
      AUTH_ENDPOINTS.FORGOT_PASSWORD,
      { email }
    );
    
    return response.data;
  },

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await apiClient.post(
      AUTH_ENDPOINTS.RESET_PASSWORD,
      {
        token,
        newPassword,
      }
    );
    
    return response.data;
  },

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<{ user: User }> {
    const response: AxiosResponse<{ user: User }> = await apiClient.get(
      AUTH_ENDPOINTS.GET_CURRENT_USER
    );
    
    return response.data;
  },

  /**
   * Get user sessions
   */
  async getSessions(): Promise<{ sessions: any[] }> {
    const response: AxiosResponse<{ sessions: any[] }> = await apiClient.get(
      AUTH_ENDPOINTS.GET_SESSIONS
    );
    
    return response.data;
  },

  /**
   * Revoke specific session
   */
  async revokeSession(sessionId: string): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await apiClient.delete(
      `${AUTH_ENDPOINTS.REVOKE_SESSION}/${sessionId}`
    );
    
    return response.data;
  },

  /**
   * Revoke all sessions
   */
  async revokeAllSessions(): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await apiClient.delete(
      AUTH_ENDPOINTS.REVOKE_SESSION
    );
    
    return response.data;
  },

  /**
   * Validate token
   */
  async validateToken(token: string): Promise<{ valid: boolean; user?: User }> {
    const response: AxiosResponse<{ valid: boolean; user?: User }> = await apiClient.get(
      AUTH_ENDPOINTS.VALIDATE_TOKEN,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    return response.data;
  },

  /**
   * Change password (for authenticated users)
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await apiClient.put(
      '/api/users/password',
      {
        currentPassword,
        newPassword,
      }
    );
    
    return response.data;
  },

  /**
   * Update email address
   */
  async updateEmail(newEmail: string, password: string): Promise<{ success: boolean; message: string; requiresVerification?: boolean }> {
    const response: AxiosResponse<{ success: boolean; message: string; requiresVerification?: boolean }> = await apiClient.put(
      '/api/users/email',
      {
        newEmail,
        password,
      }
    );
    
    return response.data;
  },

  /**
   * Resend email verification
   */
  async resendEmailVerification(): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await apiClient.post(
      '/api/auth/resend-verification'
    );
    
    return response.data;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = localStorage.getItem('accessToken');
    return !!token;
  },

  /**
   * Get stored access token
   */
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  },

  /**
   * Get stored refresh token
   */
  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  },

  /**
   * Clear all authentication data
   */
  clearAuth(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },

  /**
   * Set up axios interceptors for token management
   */
  setupInterceptors(): void {
    // Request interceptor to add auth token
    apiClient.interceptors.request.use(
      (config) => {
        const token = this.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    apiClient.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = this.getRefreshToken();
            if (refreshToken) {
              const response = await this.refreshToken(refreshToken);
              const newAccessToken = response.accessToken;
              
              if (newAccessToken) {
                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return apiClient(originalRequest);
              }
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.clearAuth();
            window.location.href = '/auth/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  },
};

// Initialize interceptors
authService.setupInterceptors();

export default authService;