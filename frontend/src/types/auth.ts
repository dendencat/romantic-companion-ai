export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  bio?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  location?: string;
  timezone?: string;
  preferences: UserPreferences;
  isVerified: boolean;
  isActive: boolean;
  lastSeen?: string;
  createdAt: string;
  updatedAt: string;
  subscription?: {
    plan: 'free' | 'premium' | 'pro';
    status: 'active' | 'cancelled' | 'expired';
    expiresAt?: string;
  };
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    marketing: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private';
    dataCollection: boolean;
    analytics: boolean;
  };
  ai: {
    personalityType: 'romantic' | 'friendly' | 'professional' | 'playful';
    responseStyle: 'concise' | 'detailed' | 'casual';
    emotionalIntensity: number; // 1-10
    humorLevel: number; // 1-10
    topicPreferences: string[];
    boundaries: string[];
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  acceptTerms: boolean;
  acceptPrivacy: boolean;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
  requiresVerification?: boolean;
  message?: string;
}

export interface AuthError {
  message: string;
  code: string;
  details?: any;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

export interface EmailVerificationRequest {
  token: string;
}

export interface Session {
  id: string;
  deviceId: string;
  deviceName: string;
  userAgent: string;
  ipAddress: string;
  location?: string;
  isCurrent: boolean;
  isActive: boolean;
  lastActivity: string;
  createdAt: string;
  expiresAt: string;
}

export interface DeviceInfo {
  deviceId: string;
  deviceName: string;
  userAgent: string;
  platform: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  appVersion: string;
  timestamp: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface FormErrors {
  [key: string]: string | string[] | undefined;
}

// Authentication context types
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
}

// JWT Token payload
export interface JWTPayload {
  sub: string; // user ID
  email: string;
  username: string;
  iat: number;
  exp: number;
  jti: string; // JWT ID
  deviceId?: string;
  sessionId?: string;
}