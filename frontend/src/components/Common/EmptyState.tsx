import React from 'react';
import {
  Box,
  Typography,
  Button,
  useTheme,
  alpha,
  styled,
  Fade,
} from '@mui/material';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  image?: string;
  size?: 'small' | 'medium' | 'large';
  centered?: boolean;
}

const EmptyStateContainer = styled(Box)<{ centered?: boolean; size?: string }>(({ theme, centered, size }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: centered ? 'center' : 'flex-start',
  textAlign: 'center',
  padding: theme.spacing(4),
  height: centered ? '100%' : 'auto',
  minHeight: size === 'small' ? 200 : size === 'large' ? 500 : 300,
  color: theme.palette.text.secondary,
}));

const IconContainer = styled(Box)<{ size?: string }>(({ theme, size }) => ({
  marginBottom: theme.spacing(3),
  color: theme.palette.text.disabled,
  opacity: 0.7,
  '& .MuiSvgIcon-root': {
    fontSize: size === 'small' ? '3rem' : size === 'large' ? '6rem' : '4rem',
  },
}));

const ImageContainer = styled(Box)<{ size?: string }>(({ theme, size }) => ({
  marginBottom: theme.spacing(3),
  '& img': {
    width: size === 'small' ? 120 : size === 'large' ? 200 : 150,
    height: 'auto',
    opacity: 0.7,
  },
}));

const TitleText = styled(Typography)<{ size?: string }>(({ theme, size }) => ({
  marginBottom: theme.spacing(1),
  fontWeight: 600,
  color: theme.palette.text.primary,
  fontSize: size === 'small' ? '1.25rem' : size === 'large' ? '2rem' : '1.5rem',
}));

const SubtitleText = styled(Typography)<{ size?: string }>(({ theme, size }) => ({
  marginBottom: theme.spacing(3),
  color: theme.palette.text.secondary,
  maxWidth: size === 'small' ? 300 : size === 'large' ? 600 : 400,
  lineHeight: 1.6,
  fontSize: size === 'small' ? '0.875rem' : size === 'large' ? '1.125rem' : '1rem',
}));

const ActionContainer = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(2),
}));

const AnimatedContainer = styled(Box)(({ theme }) => ({
  animation: 'fadeInUp 0.6s ease-out',
  '@keyframes fadeInUp': {
    '0%': {
      opacity: 0,
      transform: 'translateY(30px)',
    },
    '100%': {
      opacity: 1,
      transform: 'translateY(0)',
    },
  },
}));

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  subtitle,
  icon,
  action,
  image,
  size = 'medium',
  centered = true,
}) => {
  const theme = useTheme();

  return (
    <EmptyStateContainer centered={centered} size={size}>
      <Fade in timeout={600}>
        <AnimatedContainer>
          {/* Icon or Image */}
          {image ? (
            <ImageContainer size={size}>
              <img src={image} alt="Empty state" />
            </ImageContainer>
          ) : icon ? (
            <IconContainer size={size}>
              {icon}
            </IconContainer>
          ) : null}

          {/* Title */}
          <TitleText variant="h5" size={size}>
            {title}
          </TitleText>

          {/* Subtitle */}
          {subtitle && (
            <SubtitleText variant="body1" size={size}>
              {subtitle}
            </SubtitleText>
          )}

          {/* Action */}
          {action && (
            <ActionContainer>
              {action}
            </ActionContainer>
          )}
        </AnimatedContainer>
      </Fade>
    </EmptyStateContainer>
  );
};

// Predefined empty states for common scenarios
export const NoConversationsEmptyState: React.FC<{ onCreateConversation: () => void }> = ({ onCreateConversation }) => (
  <EmptyState
    title="No Conversations Yet"
    subtitle="Start your first conversation to begin connecting with your AI companion"
    icon={
      <Box sx={{ position: 'relative' }}>
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #e91e63 0%, #9c27b0 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '2rem',
            mb: 2,
          }}
        >
          💬
        </Box>
      </Box>
    }
    action={
      <Button
        variant="contained"
        size="large"
        onClick={onCreateConversation}
        sx={{
          background: 'linear-gradient(45deg, #e91e63 30%, #9c27b0 90%)',
          '&:hover': {
            background: 'linear-gradient(45deg, #ad1457 30%, #7b1fa2 90%)',
          },
        }}
      >
        Start Your First Conversation
      </Button>
    }
  />
);

export const NoMessagesEmptyState: React.FC = () => (
  <EmptyState
    title="No Messages Yet"
    subtitle="Send your first message to start this conversation"
    icon={
      <Box sx={{ position: 'relative' }}>
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #2196f3 0%, #21cbf3 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem',
            mb: 2,
          }}
        >
          ✉️
        </Box>
      </Box>
    }
    size="small"
  />
);

export const SearchEmptyState: React.FC<{ query: string }> = ({ query }) => (
  <EmptyState
    title="No Results Found"
    subtitle={`No conversations or messages found for "${query}"`}
    icon={
      <Box sx={{ position: 'relative' }}>
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem',
            mb: 2,
          }}
        >
          🔍
        </Box>
      </Box>
    }
    size="small"
  />
);

export const ErrorEmptyState: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => (
  <EmptyState
    title="Something Went Wrong"
    subtitle="We encountered an error while loading your data. Please try again."
    icon={
      <Box sx={{ position: 'relative' }}>
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem',
            mb: 2,
          }}
        >
          ⚠️
        </Box>
      </Box>
    }
    action={
      onRetry && (
        <Button
          variant="outlined"
          onClick={onRetry}
          sx={{
            borderColor: 'error.main',
            color: 'error.main',
            '&:hover': {
              borderColor: 'error.dark',
              backgroundColor: alpha('#f44336', 0.04),
            },
          }}
        >
          Try Again
        </Button>
      )
    }
    size="small"
  />
);

export const LoadingEmptyState: React.FC = () => (
  <EmptyState
    title="Loading..."
    subtitle="Please wait while we load your conversations"
    icon={
      <Box sx={{ position: 'relative' }}>
        <Box
          sx={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #9c27b0 0%, #673ab7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '1.5rem',
            mb: 2,
            animation: 'pulse 2s infinite',
            '@keyframes pulse': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.1)' },
              '100%': { transform: 'scale(1)' },
            },
          }}
        >
          ⏳
        </Box>
      </Box>
    }
    size="small"
  />
);

export default EmptyState;