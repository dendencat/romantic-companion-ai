import React, { useState, useCallback } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  useTheme,
  Paper,
  Fade,
} from '@mui/material';
import {
  Email,
  ArrowBack,
  CheckCircle,
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '../../hooks/useAuth';
import { InlineLoading } from '../../components/Common/LoadingScreen';

const validationSchema = yup.object({
  email: yup
    .string()
    .email('Enter a valid email')
    .required('Email is required'),
});

const ForgotPasswordPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { forgotPassword, error, isLoading } = useAuth();
  
  const [resetError, setResetError] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setResetError(null);
        await forgotPassword(values.email);
        setEmailSent(true);
      } catch (error: any) {
        setResetError(error.message || 'Failed to send reset email. Please try again.');
      }
    },
  });

  const handleBack = useCallback(() => {
    navigate('/auth/login');
  }, [navigate]);

  const handleResendEmail = useCallback(() => {
    setEmailSent(false);
    formik.handleSubmit();
  }, [formik]);

  if (emailSent) {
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
              Email Sent Successfully!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              We've sent a password reset link to your email address.
            </Typography>
          </Paper>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Check your inbox and click the link to reset your password.
              If you don't see the email, check your spam folder.
            </Typography>
            
            <Typography variant="body2" color="text.secondary">
              Didn't receive the email?{' '}
              <Link
                component="button"
                variant="body2"
                onClick={handleResendEmail}
                sx={{ textDecoration: 'none', fontWeight: 600 }}
                disabled={isLoading}
              >
                Resend email
              </Link>
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBack />}
              onClick={handleBack}
              sx={{ minWidth: 120 }}
            >
              Back to Login
            </Button>
            <Button
              variant="contained"
              onClick={() => window.open('https://gmail.com', '_blank')}
              sx={{
                minWidth: 120,
                background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
                '&:hover': {
                  background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
                },
              }}
            >
              Open Email
            </Button>
          </Box>
        </Box>
      </Fade>
    );
  }

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate>
      {/* Back Button */}
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={handleBack}
          sx={{ color: 'text.secondary' }}
        >
          Back to Login
        </Button>
      </Box>

      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Forgot Password?
        </Typography>
        <Typography variant="body1" color="text.secondary">
          No worries! Enter your email address and we'll send you a link to reset your password.
        </Typography>
      </Box>

      {/* Error Messages */}
      {(resetError || error) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {resetError || error}
        </Alert>
      )}

      {/* Email Field */}
      <TextField
        fullWidth
        id="email"
        name="email"
        label="Email Address"
        type="email"
        value={formik.values.email}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.email && Boolean(formik.errors.email)}
        helperText={formik.touched.email && formik.errors.email}
        disabled={isLoading}
        autoFocus
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Email color={formik.touched.email && formik.errors.email ? 'error' : 'action'} />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 3 }}
      />

      {/* Send Reset Email Button */}
      <Button
        type="submit"
        fullWidth
        variant="contained"
        disabled={isLoading || !formik.isValid}
        sx={{
          mb: 3,
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
          '&:hover': {
            background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
          },
        }}
      >
        {isLoading ? <InlineLoading size={24} /> : 'Send Reset Email'}
      </Button>

      {/* Help Text */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Remember your password?{' '}
          <Link
            component={RouterLink}
            to="/auth/login"
            color="primary"
            sx={{ textDecoration: 'none', fontWeight: 600 }}
          >
            Sign in
          </Link>
        </Typography>
        
        <Typography variant="body2" color="text.secondary">
          Don't have an account?{' '}
          <Link
            component={RouterLink}
            to="/auth/register"
            color="primary"
            sx={{ textDecoration: 'none', fontWeight: 600 }}
          >
            Sign up
          </Link>
        </Typography>
      </Box>

      {/* Security Note */}
      <Box
        sx={{
          mt: 4,
          p: 2,
          backgroundColor: theme.palette.background.default,
          borderRadius: 1,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="caption" color="text.secondary" align="center" display="block">
          🔒 For security reasons, if the email doesn't exist in our system, 
          you won't receive a reset link. This helps protect against email enumeration attacks.
        </Typography>
      </Box>
    </Box>
  );
};

export default ForgotPasswordPage;