import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  useTheme,
  Paper,
  Fade,
} from '@mui/material';
import {
  Lock,
  Visibility,
  VisibilityOff,
  CheckCircle,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useNavigate, useSearchParams, Link as RouterLink } from 'react-router-dom';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useAuth } from '../../hooks/useAuth';
import { InlineLoading } from '../../components/Common/LoadingScreen';

const validationSchema = yup.object({
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain uppercase, lowercase, number, and special character'
    )
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

const ResetPasswordPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { resetPassword, error, isLoading } = useAuth();
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  
  const token = searchParams.get('token');

  // Check if token is present and valid
  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setResetError('Invalid or missing reset token. Please request a new password reset.');
    } else {
      setTokenValid(true);
    }
  }, [token]);

  const formik = useFormik({
    initialValues: {
      password: '',
      confirmPassword: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      if (!token) {
        setResetError('Invalid reset token. Please request a new password reset.');
        return;
      }

      try {
        setResetError(null);
        await resetPassword(token, values.password);
        setResetSuccess(true);
      } catch (error: any) {
        setResetError(error.message || 'Failed to reset password. Please try again.');
      }
    },
  });

  const handleTogglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleToggleConfirmPasswordVisibility = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  const handleBackToLogin = useCallback(() => {
    navigate('/auth/login');
  }, [navigate]);

  const getPasswordStrength = useCallback((password: string) => {
    let strength = 0;
    const checks = [
      /[a-z]/.test(password), // lowercase
      /[A-Z]/.test(password), // uppercase
      /\d/.test(password), // number
      /[@$!%*?&]/.test(password), // special
      password.length >= 8, // length
    ];
    
    strength = checks.filter(Boolean).length;
    
    if (strength < 2) return { label: 'Weak', color: 'error.main' };
    if (strength < 4) return { label: 'Fair', color: 'warning.main' };
    if (strength < 5) return { label: 'Good', color: 'info.main' };
    return { label: 'Strong', color: 'success.main' };
  }, []);

  const passwordStrength = getPasswordStrength(formik.values.password);

  // Show success state
  if (resetSuccess) {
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
              Password Reset Successful!
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Your password has been successfully reset.
            </Typography>
          </Paper>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              You can now sign in with your new password.
            </Typography>
          </Box>

          <Button
            variant="contained"
            onClick={handleBackToLogin}
            sx={{
              minWidth: 160,
              py: 1.5,
              background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
              '&:hover': {
                background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
              },
            }}
          >
            Sign In Now
          </Button>
        </Box>
      </Fade>
    );
  }

  // Show error state for invalid token
  if (tokenValid === false) {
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
              Invalid Reset Link
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              This password reset link is invalid or has expired.
            </Typography>
          </Paper>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Please request a new password reset link to continue.
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              onClick={handleBackToLogin}
              sx={{ minWidth: 120 }}
            >
              Back to Login
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate('/auth/forgot-password')}
              sx={{
                minWidth: 120,
                background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
                '&:hover': {
                  background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
                },
              }}
            >
              Request New Link
            </Button>
          </Box>
        </Box>
      </Fade>
    );
  }

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Reset Your Password
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Enter your new password below. Make sure it's strong and secure.
        </Typography>
      </Box>

      {/* Error Messages */}
      {(resetError || error) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {resetError || error}
        </Alert>
      )}

      {/* Password Field */}
      <TextField
        fullWidth
        id="password"
        name="password"
        label="New Password"
        type={showPassword ? 'text' : 'password'}
        value={formik.values.password}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.password && Boolean(formik.errors.password)}
        helperText={formik.touched.password && formik.errors.password}
        disabled={isLoading}
        autoFocus
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Lock color={formik.touched.password && formik.errors.password ? 'error' : 'action'} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={handleTogglePasswordVisibility}
                edge="end"
                disabled={isLoading}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 1 }}
      />

      {/* Password Strength Indicator */}
      {formik.values.password && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" sx={{ color: passwordStrength.color }}>
            Password strength: {passwordStrength.label}
          </Typography>
        </Box>
      )}

      {/* Confirm Password Field */}
      <TextField
        fullWidth
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm New Password"
        type={showConfirmPassword ? 'text' : 'password'}
        value={formik.values.confirmPassword}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
        helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
        disabled={isLoading}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Lock color={formik.touched.confirmPassword && formik.errors.confirmPassword ? 'error' : 'action'} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle confirm password visibility"
                onClick={handleToggleConfirmPasswordVisibility}
                edge="end"
                disabled={isLoading}
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 3 }}
      />

      {/* Reset Password Button */}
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
        {isLoading ? <InlineLoading size={24} /> : 'Reset Password'}
      </Button>

      {/* Help Text */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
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
      </Box>

      {/* Password Requirements */}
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
          Password Requirements:
        </Typography>
        <Typography variant="caption" color="text.secondary" component="div">
          • At least 8 characters long<br />
          • Contains uppercase and lowercase letters<br />
          • Contains at least one number<br />
          • Contains at least one special character (@$!%*?&)
        </Typography>
      </Box>
    </Box>
  );
};

export default ResetPasswordPage;