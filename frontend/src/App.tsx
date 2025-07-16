import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { Helmet } from 'react-helmet-async';

import { useAuth } from './hooks/useAuth';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { MainLayout } from './components/Layout/MainLayout';
import { AuthLayout } from './components/Layout/AuthLayout';
import { LoadingScreen } from './components/Common/LoadingScreen';
import { NotificationContainer } from './components/Common/NotificationContainer';

// Lazy load pages for better performance
const LoginPage = React.lazy(() => import('./pages/Auth/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/Auth/RegisterPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/Auth/ForgotPasswordPage'));
const ResetPasswordPage = React.lazy(() => import('./pages/Auth/ResetPasswordPage'));
const EmailVerificationPage = React.lazy(() => import('./pages/Auth/EmailVerificationPage'));

const DashboardPage = React.lazy(() => import('./pages/Dashboard/DashboardPage'));
const ChatPage = React.lazy(() => import('./pages/Chat/ChatPage'));
const ConversationPage = React.lazy(() => import('./pages/Chat/ConversationPage'));
const ProfilePage = React.lazy(() => import('./pages/Profile/ProfilePage'));
const SettingsPage = React.lazy(() => import('./pages/Settings/SettingsPage'));

const VirtualDatePage = React.lazy(() => import('./pages/Features/VirtualDatePage'));
const PoemGeneratorPage = React.lazy(() => import('./pages/Features/PoemGeneratorPage'));
const LoveLetterPage = React.lazy(() => import('./pages/Features/LoveLetterPage'));
const AnniversaryPage = React.lazy(() => import('./pages/Features/AnniversaryPage'));
const ActivitiesPage = React.lazy(() => import('./pages/Features/ActivitiesPage'));

const AnalyticsPage = React.lazy(() => import('./pages/Analytics/AnalyticsPage'));
const InsightsPage = React.lazy(() => import('./pages/Analytics/InsightsPage'));

const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

// Loading fallback component
const PageLoader = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="100vh"
    bgcolor="background.default"
  >
    <CircularProgress size={60} thickness={4} />
  </Box>
);

function App() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Helmet>
        <title>Romantic Companion AI - AI-Powered Romantic Connection</title>
        <meta 
          name="description" 
          content="Experience meaningful romantic connections with our AI-powered companion. Chat, share moments, and build lasting relationships through advanced AI technology." 
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#e91e63" />
        <link rel="canonical" href="https://romanticai.com" />
      </Helmet>

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public routes */}
          <Route path="/auth/*" element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AuthLayout>
                <Routes>
                  <Route index element={<Navigate to="/auth/login" replace />} />
                  <Route path="login" element={<LoginPage />} />
                  <Route path="register" element={<RegisterPage />} />
                  <Route path="forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="reset-password" element={<ResetPasswordPage />} />
                  <Route path="verify-email" element={<EmailVerificationPage />} />
                </Routes>
              </AuthLayout>
            )
          } />

          {/* Protected routes */}
          <Route path="/*" element={
            <ProtectedRoute>
              <MainLayout>
                <Routes>
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  
                  {/* Chat routes */}
                  <Route path="chat" element={<ChatPage />} />
                  <Route path="chat/:conversationId" element={<ConversationPage />} />
                  
                  {/* Profile routes */}
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  
                  {/* Romantic features */}
                  <Route path="features/virtual-date" element={<VirtualDatePage />} />
                  <Route path="features/poem-generator" element={<PoemGeneratorPage />} />
                  <Route path="features/love-letter" element={<LoveLetterPage />} />
                  <Route path="features/anniversary" element={<AnniversaryPage />} />
                  <Route path="features/activities" element={<ActivitiesPage />} />
                  
                  {/* Analytics routes */}
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="insights" element={<InsightsPage />} />
                  
                  {/* Fallback route */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </MainLayout>
            </ProtectedRoute>
          } />

          {/* Root redirect */}
          <Route path="/" element={
            <Navigate to={isAuthenticated ? "/dashboard" : "/auth/login"} replace />
          } />
        </Routes>
      </Suspense>

      {/* Global notification container */}
      <NotificationContainer />
    </>
  );
}

export default App;