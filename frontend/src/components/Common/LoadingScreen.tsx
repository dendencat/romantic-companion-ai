import React from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Fade,
  useTheme,
  styled,
} from '@mui/material';
import { Heart } from '@mui/icons-material';

interface LoadingScreenProps {
  message?: string;
  showLogo?: boolean;
  size?: 'small' | 'medium' | 'large';
  fullscreen?: boolean;
}

const LoadingContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'fullscreen',
})<{ fullscreen?: boolean }>(({ theme, fullscreen }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: fullscreen ? '100vh' : '200px',
  backgroundColor: fullscreen ? theme.palette.background.default : 'transparent',
  position: fullscreen ? 'fixed' : 'relative',
  top: fullscreen ? 0 : 'auto',
  left: fullscreen ? 0 : 'auto',
  right: fullscreen ? 0 : 'auto',
  bottom: fullscreen ? 0 : 'auto',
  zIndex: fullscreen ? theme.zIndex.modal : 1,
}));

const LogoContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  marginBottom: theme.spacing(3),
  animation: 'heartbeat 1.5s ease-in-out infinite',
  '@keyframes heartbeat': {
    '0%': {
      transform: 'scale(1)',
    },
    '50%': {
      transform: 'scale(1.1)',
    },
    '100%': {
      transform: 'scale(1)',
    },
  },
}));

const StyledHeart = styled(Heart)(({ theme }) => ({
  fontSize: '3rem',
  color: theme.palette.primary.main,
  marginRight: theme.spacing(1),
}));

const LoadingText = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontWeight: 300,
  letterSpacing: '0.5px',
  textAlign: 'center',
  marginTop: theme.spacing(2),
}));

const ProgressContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: theme.spacing(2, 0),
}));

const getProgressSize = (size: 'small' | 'medium' | 'large') => {
  switch (size) {
    case 'small':
      return 32;
    case 'medium':
      return 48;
    case 'large':
      return 64;
    default:
      return 48;
  }
};

const getLogoSize = (size: 'small' | 'medium' | 'large') => {
  switch (size) {
    case 'small':
      return '1.5rem';
    case 'medium':
      return '2rem';
    case 'large':
      return '3rem';
    default:
      return '2rem';
  }
};

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Loading...',
  showLogo = true,
  size = 'medium',
  fullscreen = true,
}) => {
  const theme = useTheme();
  const progressSize = getProgressSize(size);
  const logoSize = getLogoSize(size);

  return (
    <LoadingContainer fullscreen={fullscreen}>
      <Fade in={true} timeout={300}>
        <Box>
          {showLogo && (
            <LogoContainer>
              <StyledHeart sx={{ fontSize: logoSize }} />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 300,
                  color: theme.palette.primary.main,
                  fontSize: size === 'small' ? '1.5rem' : size === 'large' ? '2.5rem' : '2rem',
                }}
              >
                Romantic AI
              </Typography>
            </LogoContainer>
          )}

          <ProgressContainer>
            <CircularProgress
              size={progressSize}
              thickness={4}
              sx={{
                color: theme.palette.primary.main,
                '& .MuiCircularProgress-circle': {
                  strokeLinecap: 'round',
                },
              }}
            />
          </ProgressContainer>

          {message && (
            <LoadingText
              variant={size === 'small' ? 'body2' : 'body1'}
              sx={{
                fontSize: size === 'small' ? '0.875rem' : size === 'large' ? '1.125rem' : '1rem',
              }}
            >
              {message}
            </LoadingText>
          )}
        </Box>
      </Fade>
    </LoadingContainer>
  );
};

// Loading overlay component for specific sections
export const LoadingOverlay: React.FC<LoadingScreenProps> = (props) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(2px)',
        zIndex: 1000,
      }}
    >
      <LoadingScreen {...props} fullscreen={false} />
    </Box>
  );
};

// Inline loading component for buttons and forms
export const InlineLoading: React.FC<{ size?: number }> = ({ size = 20 }) => {
  const theme = useTheme();
  
  return (
    <CircularProgress
      size={size}
      thickness={4}
      sx={{
        color: theme.palette.primary.main,
        '& .MuiCircularProgress-circle': {
          strokeLinecap: 'round',
        },
      }}
    />
  );
};

export default LoadingScreen;