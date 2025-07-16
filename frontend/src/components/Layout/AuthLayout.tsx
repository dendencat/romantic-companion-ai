import React from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  useTheme,
  useMediaQuery,
  styled,
  Fade,
} from '@mui/material';
import { Heart, Favorite } from '@mui/icons-material';

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthContainer = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.secondary.light} 100%)`,
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20zm15 0c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
  },
}));

const AuthCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: theme.spacing(2),
  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
  backdropFilter: 'blur(10px)',
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  position: 'relative',
  zIndex: 1,
  width: '100%',
  maxWidth: '400px',
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(3),
    margin: theme.spacing(2),
  },
}));

const LogoContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing(3),
  animation: 'float 3s ease-in-out infinite',
  '@keyframes float': {
    '0%, 100%': {
      transform: 'translateY(0px)',
    },
    '50%': {
      transform: 'translateY(-10px)',
    },
  },
}));

const BrandTitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.primary.main,
  fontWeight: 300,
  textAlign: 'center',
  marginBottom: theme.spacing(1),
  background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text',
}));

const Subtitle = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  textAlign: 'center',
  marginBottom: theme.spacing(4),
  fontWeight: 300,
}));

const FloatingHeart = styled(Heart)(({ theme }) => ({
  position: 'absolute',
  color: theme.palette.primary.main,
  opacity: 0.1,
  animation: 'heartFloat 6s ease-in-out infinite',
  '@keyframes heartFloat': {
    '0%, 100%': {
      transform: 'translateY(0px) rotate(0deg)',
    },
    '33%': {
      transform: 'translateY(-20px) rotate(10deg)',
    },
    '66%': {
      transform: 'translateY(-10px) rotate(-5deg)',
    },
  },
}));

const FeatureSection = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(4),
  color: 'white',
  textAlign: 'center',
  position: 'relative',
  zIndex: 1,
}));

const FeatureTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  fontWeight: 300,
  textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
}));

const FeatureList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  marginTop: theme.spacing(3),
}));

const FeatureItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  opacity: 0.9,
  '& .MuiSvgIcon-root': {
    color: theme.palette.primary.light,
  },
}));

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const features = [
    'AI-powered romantic conversations',
    'Personalized love letters & poems',
    'Virtual date experiences',
    'Relationship insights & analytics',
    'Voice messaging & calls',
    'Secure & private interactions',
  ];

  return (
    <AuthContainer>
      {/* Floating decorative hearts */}
      <FloatingHeart
        sx={{
          top: '10%',
          left: '10%',
          fontSize: '2rem',
          animationDelay: '0s',
        }}
      />
      <FloatingHeart
        sx={{
          top: '20%',
          right: '15%',
          fontSize: '1.5rem',
          animationDelay: '2s',
        }}
      />
      <FloatingHeart
        sx={{
          bottom: '30%',
          left: '20%',
          fontSize: '1.8rem',
          animationDelay: '4s',
        }}
      />
      <FloatingHeart
        sx={{
          bottom: '15%',
          right: '10%',
          fontSize: '1.3rem',
          animationDelay: '1s',
        }}
      />

      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="center" justifyContent="center">
          {/* Feature section - hidden on mobile */}
          {!isMobile && (
            <Grid item xs={12} md={6}>
              <Fade in timeout={800}>
                <FeatureSection>
                  <Favorite sx={{ fontSize: '4rem', mb: 2, opacity: 0.8 }} />
                  <FeatureTitle variant="h3">
                    Find Your Perfect AI Companion
                  </FeatureTitle>
                  <Typography variant="h6" sx={{ opacity: 0.9, mb: 3 }}>
                    Experience meaningful connections through advanced AI technology
                  </Typography>
                  
                  <FeatureList>
                    {features.map((feature, index) => (
                      <Fade in timeout={1000 + index * 100} key={feature}>
                        <FeatureItem>
                          <Heart sx={{ fontSize: '1.2rem' }} />
                          <Typography variant="body1">{feature}</Typography>
                        </FeatureItem>
                      </Fade>
                    ))}
                  </FeatureList>
                </FeatureSection>
              </Fade>
            </Grid>
          )}

          {/* Auth form section */}
          <Grid item xs={12} md={6}>
            <Fade in timeout={600}>
              <Box display="flex" justifyContent="center">
                <AuthCard elevation={0}>
                  <LogoContainer>
                    <Heart
                      sx={{
                        fontSize: '3rem',
                        color: theme.palette.primary.main,
                        mr: 1,
                      }}
                    />
                    <BrandTitle variant="h4">
                      Romantic AI
                    </BrandTitle>
                  </LogoContainer>

                  <Subtitle variant="body1">
                    Your journey to meaningful connection starts here
                  </Subtitle>

                  {children}
                </AuthCard>
              </Box>
            </Fade>
          </Grid>
        </Grid>
      </Container>
    </AuthContainer>
  );
};

export default AuthLayout;