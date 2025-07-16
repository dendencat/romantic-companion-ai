import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoadingScreen } from '../Common/LoadingScreen';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresEmailVerification?: boolean;
  requiresPremium?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiresEmailVerification = false,
  requiresPremium = false,
}) => {
  const { isAuthenticated, isLoading, user, isEmailVerified, hasPremiumFeatures } = useAuth();
  const location = useLocation();

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Redirect to email verification if required and not verified
  if (requiresEmailVerification && !isEmailVerified) {
    return <Navigate to="/auth/verify-email" replace />;
  }

  // Redirect to upgrade page if premium features required
  if (requiresPremium && !hasPremiumFeatures()) {
    return <Navigate to="/upgrade" replace />;
  }

  // User is authenticated and meets all requirements
  return <>{children}</>;
};

export default ProtectedRoute;