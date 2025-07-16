import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  Link,
  Alert,
  useTheme,
  Paper,
  Fade,
  CircularProgress,
} from '@mui/material';
import {
  CheckCircle,
  Error as ErrorIcon,
  Email,
  Refresh,
} from '@mui/icons-material';
import { useNavigate, useSearchParams, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { InlineLoading } from '../../components/Common/LoadingScreen';

const EmailVerificationPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { verifyEmail, user, error, isLoading } = useAuth();
  
  const [verificationStatus, setVerificationStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  
  const token = searchParams.get('token');

  // Auto-verify email on component mount
  useEffect(() => {
    if (token) {
      handleVerifyEmail(token);
    } else {
      setVerificationStatus('error');
      setVerificationError('Invalid or missing verification token.');
    }
  }, [token]);

  const handleVerifyEmail = useCallback(async (verificationToken: string) => {
    try {
      setVerificationError(null);
      setVerificationStatus('pending');
      await verifyEmail(verificationToken);
      setVerificationStatus('success');
    } catch (error: any) {
      setVerificationStatus('error');
      setVerificationError(error.message || 'Email verification failed. Please try again.');
    }
  }, [verifyEmail]);

  const handleResendVerification = useCallback(async () => {
    try {
      setIsResending(true);
      setVerificationError(null);
      // TODO: Implement resend verification email
      console.log('Resending verification email...');
      // await resendVerificationEmail();
    } catch (error: any) {
      setVerificationError(error.message || 'Failed to resend verification email.');
    } finally {
      setIsResending(false);
    }
  }, []);

  const handleContinue = useCallback(() => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/auth/login');
    }
  }, [user, navigate]);

  // Show verification pending state
  if (verificationStatus === 'pending') {
    return (
      <Fade in timeout={600}>
        <Box sx={{ textAlign: 'center' }}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 2,
              backgroundColor: theme.palette.info.light,
              color: theme.palette.info.contrastText,
              mb: 3,
            }}
          >
            <CircularProgress size={64} sx={{ mb: 2, color: 'inherit' }} />
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
              Verifying Your Email
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Please wait while we verify your email address...
            </Typography>
          </Paper>
        </Box>
      </Fade>
    );
  }

  // Show verification success state
  if (verificationStatus === 'success') {
    return (
      <Fade in timeout={600}>
        <Box sx={{ textAlign: 'center' }}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: 2,
              backgroundColor: theme.palette.success.light,
              color: theme.palette.success.contrastText,
              mb: 3,
            }}
          >
            <CheckCircle sx={{ fontSize: 64, mb: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
              Email Verified Successfully!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Your email address has been successfully verified.
            </Typography>
          </Paper>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Welcome to Romantic Companion AI! You can now access all features.
            </Typography>
          </Box>

          <Button
            variant="contained"
            onClick={handleContinue}
            sx={{
              minWidth: 160,
              py: 1.5,
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
              '&:hover': {
                background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
              },
            }}
          >
            {user ? 'Continue to Dashboard' : 'Sign In Now'}
          </Button>
        </Box>
      </Fade>
    );
  }

  // Show verification error state
  return (
    <Fade in timeout={600}>
      <Box sx={{ textAlign: 'center' }}>
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 2,
            backgroundColor: theme.palette.error.light,
            color: theme.palette.error.contrastText,
            mb: 3,
          }}
        >
          <ErrorIcon sx={{ fontSize: 64, mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
            Verification Failed
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            {verificationError || 'Unable to verify your email address.'}
          </Typography>
        </Paper>

        {/* Additional error info */}
        {(verificationError || error) && (
          <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
            {verificationError || error}
          </Alert>
        )}

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            This verification link may have expired or already been used.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/auth/login')}
            sx={{ minWidth: 120 }}
          >
            Back to Login
          </Button>
          <Button
            variant="contained"
            onClick={handleResendVerification}
            disabled={isResending}
            startIcon={isResending ? <InlineLoading size={16} /> : <Refresh />}
            sx={{
              minWidth: 120,
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
              '&:hover': {
                background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
              },
            }}
          >
            {isResending ? 'Sending...' : 'Resend Email'}
          </Button>
        </Box>

        {/* Help section */}
        <Box
          sx={{
            mt: 4,
            p: 2,
            backgroundColor: theme.palette.background.default,
            borderRadius: 1,
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Need Help?
          </Typography>
          <Typography variant="body2" color="text.secondary">
            If you continue to have issues with email verification, please{' '}
            <Link href="mailto:support@romanticai.com" color="primary">
              contact support
            </Link>
            {' '}or check that you're using the correct email address.
          </Typography>
        </Box>
      </Box>
    </Fade>
  );
};

export default EmailVerificationPage;