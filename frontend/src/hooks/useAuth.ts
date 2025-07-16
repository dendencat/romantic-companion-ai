import { useEffect, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '../store';
import {
  login as loginAction,
  register as registerAction,
  logout as logoutAction,
  refreshToken as refreshTokenAction,
  verifyEmail as verifyEmailAction,
  forgotPassword as forgotPasswordAction,
  resetPassword as resetPasswordAction,
  getCurrentUser,
  clearError,
  clearAuthState,
  selectAuth,
  selectUser,
  selectIsAuthenticated,
  selectIsLoading,
  selectError,
  selectIsEmailVerified,
  selectRequiresEmailVerification,
  selectLoginAttempts,
  selectSessionExpiry,
} from '../store/slices/authSlice';
import { LoginCredentials, RegisterData, AuthContextType } from '../types/auth';
import { authService } from '../services/authService';

export const useAuth = (): AuthContextType => {
  const dispatch = useAppDispatch();
  
  // Selectors
  const auth = useAppSelector(selectAuth);
  const user = useAppSelector(selectUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectIsLoading);
  const error = useAppSelector(selectError);
  const isEmailVerified = useAppSelector(selectIsEmailVerified);
  const requiresEmailVerification = useAppSelector(selectRequiresEmailVerification);
  const loginAttempts = useAppSelector(selectLoginAttempts);
  const sessionExpiry = useAppSelector(selectSessionExpiry);

  // Login function
  const login = useCallback(async (credentials: LoginCredentials) => {
    try {
      await dispatch(loginAction(credentials)).unwrap();
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  // Register function
  const register = useCallback(async (data: RegisterData) => {
    try {
      await dispatch(registerAction(data)).unwrap();
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  // Logout function
  const logout = useCallback(async () => {
    try {
      await dispatch(logoutAction()).unwrap();
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout error:', error);
    }
  }, [dispatch]);

  // Forgot password function
  const forgotPassword = useCallback(async (email: string) => {
    try {
      await dispatch(forgotPasswordAction(email)).unwrap();
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  // Reset password function
  const resetPassword = useCallback(async (token: string, password: string) => {
    try {
      await dispatch(resetPasswordAction({ token, password })).unwrap();
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  // Verify email function
  const verifyEmail = useCallback(async (token: string) => {
    try {
      await dispatch(verifyEmailAction(token)).unwrap();
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  // Refresh token function
  const refreshToken = useCallback(async () => {
    try {
      await dispatch(refreshTokenAction()).unwrap();
    } catch (error) {
      throw error;
    }
  }, [dispatch]);

  // Clear error function
  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Check if user has stored tokens
      const accessToken = authService.getAccessToken();
      const refreshTokenStored = authService.getRefreshToken();

      if (accessToken && refreshTokenStored) {
        try {
          // Validate token and get current user
          await dispatch(getCurrentUser()).unwrap();
        } catch (error) {
          // Token invalid, clear auth state
          dispatch(clearAuthState());
          authService.clearAuth();
        }
      }
    };

    initializeAuth();
  }, [dispatch]);

  // Auto-refresh token before expiry
  useEffect(() => {
    if (!isAuthenticated || !sessionExpiry) return;

    const timeUntilExpiry = sessionExpiry - Date.now();
    const refreshThreshold = 5 * 60 * 1000; // 5 minutes before expiry

    if (timeUntilExpiry > refreshThreshold) {
      const refreshTimer = setTimeout(async () => {
        try {
          await refreshToken();
        } catch (error) {
          console.error('Auto-refresh failed:', error);
          await logout();
        }
      }, timeUntilExpiry - refreshThreshold);

      return () => clearTimeout(refreshTimer);
    }
  }, [isAuthenticated, sessionExpiry, refreshToken, logout]);

  // Handle session expiry
  useEffect(() => {
    if (!isAuthenticated || !sessionExpiry) return;

    const now = Date.now();
    if (now >= sessionExpiry) {
      logout();
    }
  }, [isAuthenticated, sessionExpiry, logout]);

  // Check for rate limiting
  const isRateLimited = useCallback(() => {
    const MAX_ATTEMPTS = 5;
    const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes

    if (loginAttempts >= MAX_ATTEMPTS && auth.lastLoginAttempt) {
      const timeSinceLastAttempt = Date.now() - auth.lastLoginAttempt;
      return timeSinceLastAttempt < RATE_LIMIT_WINDOW;
    }

    return false;
  }, [loginAttempts, auth.lastLoginAttempt]);

  // Get time remaining for rate limit
  const getRateLimitTimeRemaining = useCallback(() => {
    if (!isRateLimited() || !auth.lastLoginAttempt) return 0;

    const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
    const timeSinceLastAttempt = Date.now() - auth.lastLoginAttempt;
    return Math.max(0, RATE_LIMIT_WINDOW - timeSinceLastAttempt);
  }, [isRateLimited, auth.lastLoginAttempt]);

  // Get user initials for avatar
  const getUserInitials = useCallback(() => {
    if (!user) return '';
    return `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
  }, [user]);

  // Get user display name
  const getUserDisplayName = useCallback(() => {
    if (!user) return '';
    return user.username || `${user.firstName} ${user.lastName}`.trim() || user.email;
  }, [user]);

  // Check if user has specific permissions
  const hasPermission = useCallback((permission: string) => {
    if (!user) return false;
    // This would be extended based on role/permission system
    return true;
  }, [user]);

  // Get user subscription status
  const getSubscriptionStatus = useCallback(() => {
    if (!user?.subscription) return 'free';
    return user.subscription.status === 'active' ? user.subscription.plan : 'free';
  }, [user]);

  // Check if user has premium features
  const hasPremiumFeatures = useCallback(() => {
    const status = getSubscriptionStatus();
    return status === 'premium' || status === 'pro';
  }, [getSubscriptionStatus]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    isEmailVerified,
    requiresEmailVerification,
    loginAttempts,
    sessionExpiry,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    refreshToken,
    clearError: clearAuthError,
    isRateLimited: isRateLimited(),
    rateLimitTimeRemaining: getRateLimitTimeRemaining(),
    getUserInitials,
    getUserDisplayName,
    hasPermission,
    getSubscriptionStatus,
    hasPremiumFeatures,
  };
};

export default useAuth;