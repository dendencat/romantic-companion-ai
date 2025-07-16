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
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  CalendarToday,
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
  firstName: yup
    .string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters'),
  lastName: yup
    .string()
    .required('Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters'),
  username: yup
    .string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be less than 20 characters')
    .matches(
      /^[a-zA-Z0-9_]+$/,
      'Username can only contain letters, numbers, and underscores'
    ),
  email: yup
    .string()
    .email('Enter a valid email')
    .required('Email is required'),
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
  dateOfBirth: yup
    .date()
    .required('Date of birth is required')
    .max(new Date(), 'Date of birth cannot be in the future')
    .test('age', 'You must be at least 18 years old', function(value) {
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1 >= 18;
      }
      return age >= 18;
    }),
  gender: yup
    .string()
    .required('Please select your gender')
    .oneOf(['male', 'female', 'other', 'prefer_not_to_say'], 'Invalid gender selection'),
  acceptTerms: yup
    .boolean()
    .oneOf([true], 'You must accept the terms and conditions'),
  acceptPrivacy: yup
    .boolean()
    .oneOf([true], 'You must accept the privacy policy'),
});

const RegisterPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { register, error, isLoading } = useAuth();
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      dateOfBirth: '',
      gender: '',
      acceptTerms: false,
      acceptPrivacy: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setRegisterError(null);
        await register({
          email: values.email,
          username: values.username,
          password: values.password,
          firstName: values.firstName,
          lastName: values.lastName,
          dateOfBirth: values.dateOfBirth,
          gender: values.gender as 'male' | 'female' | 'other' | 'prefer_not_to_say',
          acceptTerms: values.acceptTerms,
          acceptPrivacy: values.acceptPrivacy,
        });
        navigate('/dashboard');
      } catch (error: any) {
        setRegisterError(error.message || 'Registration failed. Please try again.');
      }
    },
  });

  const handleTogglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleToggleConfirmPasswordVisibility = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  const handleSocialLogin = useCallback((provider: 'google' | 'facebook' | 'github') => {
    // Implement social login logic
    console.log(`Register with ${provider}`);
  }, []);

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

  return (
    <Box component="form" onSubmit={formik.handleSubmit} noValidate>
      {/* Error Messages */}
      {(registerError || error) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {registerError || error}
        </Alert>
      )}

      {/* Name Fields */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          fullWidth
          id="firstName"
          name="firstName"
          label="First Name"
          value={formik.values.firstName}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.firstName && Boolean(formik.errors.firstName)}
          helperText={formik.touched.firstName && formik.errors.firstName}
          disabled={isLoading}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Person color={formik.touched.firstName && formik.errors.firstName ? 'error' : 'action'} />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          fullWidth
          id="lastName"
          name="lastName"
          label="Last Name"
          value={formik.values.lastName}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.lastName && Boolean(formik.errors.lastName)}
          helperText={formik.touched.lastName && formik.errors.lastName}
          disabled={isLoading}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Person color={formik.touched.lastName && formik.errors.lastName ? 'error' : 'action'} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Username Field */}
      <TextField
        fullWidth
        id="username"
        name="username"
        label="Username"
        value={formik.values.username}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        error={formik.touched.username && Boolean(formik.errors.username)}
        helperText={formik.touched.username && formik.errors.username}
        disabled={isLoading}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Person color={formik.touched.username && formik.errors.username ? 'error' : 'action'} />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 2 }}
      />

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
        disabled={isLoading}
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
        label="Confirm Password"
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
        sx={{ mb: 2 }}
      />

      {/* Date of Birth and Gender */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField
          fullWidth
          id="dateOfBirth"
          name="dateOfBirth"
          label="Date of Birth"
          type="date"
          value={formik.values.dateOfBirth}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.dateOfBirth && Boolean(formik.errors.dateOfBirth)}
          helperText={formik.touched.dateOfBirth && formik.errors.dateOfBirth}
          disabled={isLoading}
          InputLabelProps={{
            shrink: true,
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <CalendarToday color={formik.touched.dateOfBirth && formik.errors.dateOfBirth ? 'error' : 'action'} />
              </InputAdornment>
            ),
          }}
        />
        <FormControl fullWidth error={formik.touched.gender && Boolean(formik.errors.gender)}>
          <InputLabel>Gender</InputLabel>
          <Select
            id="gender"
            name="gender"
            value={formik.values.gender}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            disabled={isLoading}
            label="Gender"
          >
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
            <MenuItem value="other">Other</MenuItem>
            <MenuItem value="prefer_not_to_say">Prefer not to say</MenuItem>
          </Select>
          {formik.touched.gender && formik.errors.gender && (
            <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
              {formik.errors.gender}
            </Typography>
          )}
        </FormControl>
      </Box>

      {/* Terms and Privacy */}
      <FormControlLabel
        control={
          <Checkbox
            id="acceptTerms"
            name="acceptTerms"
            checked={formik.values.acceptTerms}
            onChange={formik.handleChange}
            disabled={isLoading}
            color="primary"
          />
        }
        label={
          <Typography variant="body2">
            I agree to the{' '}
            <Link href="#" color="primary" sx={{ textDecoration: 'none' }}>
              Terms and Conditions
            </Link>
          </Typography>
        }
        sx={{ mb: 1 }}
      />
      {formik.touched.acceptTerms && formik.errors.acceptTerms && (
        <Typography variant="caption" color="error" sx={{ ml: 4, display: 'block', mb: 1 }}>
          {formik.errors.acceptTerms}
        </Typography>
      )}

      <FormControlLabel
        control={
          <Checkbox
            id="acceptPrivacy"
            name="acceptPrivacy"
            checked={formik.values.acceptPrivacy}
            onChange={formik.handleChange}
            disabled={isLoading}
            color="primary"
          />
        }
        label={
          <Typography variant="body2">
            I agree to the{' '}
            <Link href="#" color="primary" sx={{ textDecoration: 'none' }}>
              Privacy Policy
            </Link>
          </Typography>
        }
        sx={{ mb: 3 }}
      />
      {formik.touched.acceptPrivacy && formik.errors.acceptPrivacy && (
        <Typography variant="caption" color="error" sx={{ ml: 4, display: 'block', mb: 2 }}>
          {formik.errors.acceptPrivacy}
        </Typography>
      )}

      {/* Register Button */}
      <Button
        type="submit"
        fullWidth
        variant="contained"
        disabled={isLoading || !formik.isValid}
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
        {isLoading ? <InlineLoading size={24} /> : 'Create Account'}
      </Button>

      {/* Social Login Divider */}
      <Divider sx={{ my: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Or sign up with
        </Typography>
      </Divider>

      {/* Social Login Buttons */}
      <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={<Google />}
          onClick={() => handleSocialLogin('google')}
          disabled={isLoading}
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
          disabled={isLoading}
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
          disabled={isLoading}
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

      {/* Login Link */}
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Already have an account?{' '}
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
    </Box>
  );
};

export default RegisterPage;