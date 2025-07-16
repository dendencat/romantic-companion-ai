import React, { useState, useCallback } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Link,
  FormControlLabel,
  Checkbox,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Google,
  Facebook,
  GitHub,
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
  password: yup
    .string()
    .min(8, 'Password should be at least 8 characters')
    .required('Password is required'),
});

const LoginPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { login, error, isLoading, isRateLimited, rateLimitTimeRemaining } = useAuth();
  
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoginError(null);
        await login({
          email: values.email,
          password: values.password,
          rememberMe: values.rememberMe,
        });
        navigate('/dashboard');
      } catch (error: any) {
        setLoginError(error.message || 'Login failed. Please try again.');
      }
    },
  });

  const handleTogglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleSocialLogin = useCallback((provider: 'google' | 'facebook' | 'github') => {
    // Implement social login logic
    console.log(`Login with ${provider}`);
  }, []);

  const formatRateLimitTime = useCallback((timeRemaining: number) => {
    const minutes = Math.floor(timeRemaining / 60000);
    const seconds = Math.floor((timeRemaining % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate>
      {/* Error Messages */}
      {(loginError || error) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loginError || error}
        </Alert>
      )}

      {/* Rate Limit Warning */}
      {isRateLimited && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Too many login attempts. Please try again in {formatRateLimitTime(rateLimitTimeRemaining)}.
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
        disabled={isLoading || isRateLimited}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Email color={formik.touched.email && formik.errors.email ? 'error' : 'action'} />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />

      {/* Password Field */}
      <TextField
        fullWidth
        id="password"
        name="password"
        label="Password"
        type={showPassword ? 'text' : 'password'}
        value={formik.values.password}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.password && Boolean(formik.errors.password)}
        helperText={formik.touched.password && formik.errors.password}
        disabled={isLoading || isRateLimited}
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
                disabled={isLoading || isRateLimited}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />

      {/* Remember Me & Forgot Password */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <FormControlLabel
          control={
            <Checkbox
              id="rememberMe"
              name="rememberMe"
              checked={formik.values.rememberMe}
              onChange={formik.handleChange}
              disabled={isLoading || isRateLimited}
              color="primary"
            />
          }
          label="Remember me"
        />
        <Link
          component={RouterLink}
          to="/auth/forgot-password"
          variant="body2"
          color="primary"
          sx={{ textDecoration: 'none' }}
        >
          Forgot password?
        </Link>
      </Box>

      {/* Login Button */}
      <Button
        type="submit"
        fullWidth
        variant="contained"
        disabled={isLoading || isRateLimited || !formik.isValid}
        sx={{
          mb: 2,
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
          '&:hover': {
            background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
          },
        }}
      >
        {isLoading ? <InlineLoading size={24} /> : 'Sign In'}
      </Button>

      {/* Social Login Divider */}
      <Divider sx={{ my: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Or continue with
        </Typography>
      </Divider>

      {/* Social Login Buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Google />}
          onClick={() => handleSocialLogin('google')}
          disabled={isLoading || isRateLimited}
          sx={{
            py: 1.5,
            borderColor: '#db4437',
            color: '#db4437',
            '&:hover': {
              borderColor: '#db4437',
              backgroundColor: 'rgba(219, 68, 55, 0.04)',
            },
          }}
        >
          Google
        </Button>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Facebook />}
          onClick={() => handleSocialLogin('facebook')}
          disabled={isLoading || isRateLimited}
          sx={{
            py: 1.5,
            borderColor: '#4267B2',
            color: '#4267B2',
            '&:hover': {
              borderColor: '#4267B2',
              backgroundColor: 'rgba(66, 103, 178, 0.04)',
            },
          }}
        >
          Facebook
        </Button>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<GitHub />}
          onClick={() => handleSocialLogin('github')}
          disabled={isLoading || isRateLimited}
          sx={{
            py: 1.5,
            borderColor: '#333',
            color: '#333',
            '&:hover': {
              borderColor: '#333',
              backgroundColor: 'rgba(51, 51, 51, 0.04)',
            },
          }}
        >
          GitHub
        </Button>
      </Box>

      {/* Register Link */}
      <Box sx={{ textAlign: 'center' }}>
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

      {/* Demo Account Info */}
      <Box sx={{ mt: 3, p: 2, bgcolor: 'rgba(0, 0, 0, 0.02)', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary" align="center" display="block">
          Demo Account: demo@romanticai.com / password123
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;