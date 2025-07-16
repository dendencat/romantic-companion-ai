import React from 'react';
import {
  Box,
  Typography,
  Avatar,
  useTheme,
  styled,
  keyframes,
} from '@mui/material';
import { SmartToy } from '@mui/icons-material';
import { TypingIndicator as TypingIndicatorType } from '../../store/slices/chatSlice';

interface TypingIndicatorProps {
  indicators: TypingIndicatorType[];
}

const bounce = keyframes`
  0%, 60%, 100% {
    animation-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1.000);
    transform: translate3d(0, 0, 0);
  }
  40% {
    animation-timing-function: cubic-bezier(0.755, 0.050, 0.855, 0.060);
    transform: translate3d(0, -6px, 0);
  }
  80% {
    animation-timing-function: cubic-bezier(0.215, 0.610, 0.355, 1.000);
    transform: translate3d(0, -2px, 0);
  }
`;

const TypingContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.spacing(1),
  padding: theme.spacing(1),
  animation: `${bounce} 1.4s ease-in-out infinite`,
}));

const TypingBubble = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(1.5, 2),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  boxShadow: theme.shadows[1],
  maxWidth: '200px',
  '&::before': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: -8,
    width: 0,
    height: 0,
    borderRight: '8px solid transparent',
    borderTop: `8px solid ${theme.palette.background.paper}`,
  },
}));

const TypingAvatar = styled(Avatar)(({ theme }) => ({
  width: 32,
  height: 32,
  backgroundColor: theme.palette.primary.main,
  '& .MuiSvgIcon-root': {
    fontSize: '1rem',
  },
}));

const TypingDots = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
}));

const TypingDot = styled(Box)(({ theme }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: theme.palette.text.secondary,
  animation: `${bounce} 1.4s ease-in-out infinite`,
  '&:nth-of-type(1)': {
    animationDelay: '0s',
  },
  '&:nth-of-type(2)': {
    animationDelay: '0.2s',
  },
  '&:nth-of-type(3)': {
    animationDelay: '0.4s',
  },
}));

const TypingText = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem',
  color: theme.palette.text.secondary,
  marginLeft: theme.spacing(1),
}));

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ indicators }) => {
  const theme = useTheme();

  if (indicators.length === 0) return null;

  // For now, show typing indicator for AI (since we're simulating AI responses)
  const aiTyping = indicators.some(indicator => indicator.isTyping);

  if (!aiTyping) return null;

  return (
    <TypingContainer>
      <TypingAvatar>
        <SmartToy />
      </TypingAvatar>
      
      <TypingBubble>
        <TypingDots>
          <TypingDot />
          <TypingDot />
          <TypingDot />
        </TypingDots>
        <TypingText>
          AI is typing...
        </TypingText>
      </TypingBubble>
    </TypingContainer>
  );
};

export default TypingIndicator;