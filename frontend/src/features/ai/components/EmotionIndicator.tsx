import React, { useEffect, useState } from 'react';
import {
  Box,
  Chip,
  CircularProgress,
  Stack,
  Typography,
  Paper,
  useTheme,
  alpha,
  Tooltip,
  Fade,
} from '@mui/material';
import {
  SentimentSatisfiedAlt,
  SentimentVeryDissatisfied,
  SentimentNeutral,
  FavoriteBorder,
  AutoAwesome,
  Psychology,
  EmojiEmotions,
  Circle,
} from '@mui/icons-material';
import { EmotionState, PrimaryEmotion, SecondaryEmotion } from '../types/ai.types';

interface EmotionIndicatorProps {
  emotion: EmotionState;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  showIntensity?: boolean;
  showSecondary?: boolean;
  showValence?: boolean;
  animated?: boolean;
  variant?: 'chip' | 'full' | 'minimal';
}

const EmotionIndicator: React.FC<EmotionIndicatorProps> = ({
  emotion,
  size = 'medium',
  showLabel = true,
  showIntensity = true,
  showSecondary = false,
  showValence = false,
  animated = true,
  variant = 'chip',
}) => {
  const theme = useTheme();
  const [displayIntensity, setDisplayIntensity] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animate intensity changes
  useEffect(() => {
    if (animated) {
      setIsAnimating(true);
      const targetIntensity = emotion.intensity * 100;
      const currentIntensity = displayIntensity;
      const difference = targetIntensity - currentIntensity;
      const steps = 20;
      const increment = difference / steps;
      
      let step = 0;
      const interval = setInterval(() => {
        step++;
        setDisplayIntensity(prev => {
          const newValue = prev + increment;
          if (step >= steps) {
            clearInterval(interval);
            setIsAnimating(false);
            return targetIntensity;
          }
          return newValue;
        });
      }, 50);
      
      return () => clearInterval(interval);
    } else {
      setDisplayIntensity(emotion.intensity * 100);
    }
  }, [emotion.intensity, animated]);

  const getEmotionIcon = (emotionType: PrimaryEmotion) => {
    const iconSize = size === 'small' ? 'small' : size === 'large' ? 'large' : 'medium';
    
    switch (emotionType) {
      case 'joy':
        return <SentimentSatisfiedAlt fontSize={iconSize} />;
      case 'love':
        return <FavoriteBorder fontSize={iconSize} />;
      case 'sadness':
        return <SentimentVeryDissatisfied fontSize={iconSize} />;
      case 'anger':
        return <SentimentVeryDissatisfied fontSize={iconSize} />;
      case 'fear':
        return <SentimentVeryDissatisfied fontSize={iconSize} />;
      case 'surprise':
        return <AutoAwesome fontSize={iconSize} />;
      case 'anticipation':
        return <Psychology fontSize={iconSize} />;
      case 'trust':
        return <Circle fontSize={iconSize} />;
      case 'disgust':
        return <SentimentVeryDissatisfied fontSize={iconSize} />;
      default:
        return <SentimentNeutral fontSize={iconSize} />;
    }
  };

  const getEmotionColor = (emotionType: PrimaryEmotion): string => {
    switch (emotionType) {
      case 'joy':
        return theme.palette.success.main;
      case 'love':
        return theme.palette.error.main;
      case 'sadness':
        return theme.palette.info.main;
      case 'anger':
        return theme.palette.warning.main;
      case 'fear':
        return theme.palette.grey[600];
      case 'surprise':
        return theme.palette.secondary.main;
      case 'anticipation':
        return theme.palette.primary.main;
      case 'trust':
        return theme.palette.success.light;
      case 'disgust':
        return theme.palette.error.dark;
      default:
        return theme.palette.text.secondary;
    }
  };

  const getValenceColor = (valence: number): string => {
    if (valence > 0.3) return theme.palette.success.main;
    if (valence < -0.3) return theme.palette.error.main;
    return theme.palette.warning.main;
  };

  const getArousalDescription = (arousal: number): string => {
    if (arousal > 0.7) return 'Very Energetic';
    if (arousal > 0.4) return 'Energetic';
    if (arousal > 0.2) return 'Calm';
    return 'Very Calm';
  };

  const getValenceDescription = (valence: number): string => {
    if (valence > 0.5) return 'Very Positive';
    if (valence > 0.2) return 'Positive';
    if (valence > -0.2) return 'Neutral';
    if (valence > -0.5) return 'Negative';
    return 'Very Negative';
  };

  const emotionColor = getEmotionColor(emotion.primary);
  const chipSize = size === 'large' ? 'medium' : 'small';

  if (variant === 'minimal') {
    return (
      <Tooltip title={`${emotion.primary} (${Math.round(displayIntensity)}%)`}>
        <Box 
          sx={{ 
            display: 'inline-flex',
            alignItems: 'center',
            color: emotionColor,
          }}
        >
          {getEmotionIcon(emotion.primary)}
        </Box>
      </Tooltip>
    );
  }

  if (variant === 'chip') {
    return (
      <Chip
        icon={getEmotionIcon(emotion.primary)}
        label={
          showLabel 
            ? `${emotion.primary}${showIntensity ? ` (${Math.round(displayIntensity)}%)` : ''}`
            : undefined
        }
        size={chipSize}
        sx={{
          bgcolor: alpha(emotionColor, 0.1),
          color: emotionColor,
          border: `1px solid ${alpha(emotionColor, 0.3)}`,
          '& .MuiChip-icon': {
            color: emotionColor,
          },
        }}
      />
    );
  }

  // Full variant
  return (
    <Paper 
      sx={{ 
        p: 2,
        bgcolor: alpha(emotionColor, 0.05),
        border: `1px solid ${alpha(emotionColor, 0.2)}`,
        borderRadius: 2,
        minWidth: size === 'large' ? 200 : size === 'medium' ? 150 : 120,
      }}
      elevation={1}
    >
      <Stack spacing={1.5}>
        {/* Primary Emotion */}
        <Stack direction="row" spacing={1} alignItems="center">
          {getEmotionIcon(emotion.primary)}
          <Box sx={{ flex: 1 }}>
            <Typography 
              variant={size === 'large' ? 'h6' : size === 'medium' ? 'subtitle2' : 'body2'}
              color={emotionColor}
              fontWeight="bold"
              textTransform="capitalize"
            >
              {emotion.primary}
            </Typography>
            
            {showIntensity && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <CircularProgress
                  variant="determinate"
                  value={displayIntensity}
                  size={size === 'large' ? 24 : size === 'medium' ? 20 : 16}
                  thickness={4}
                  sx={{
                    color: emotionColor,
                    '& .MuiCircularProgress-circle': {
                      transition: 'stroke-dasharray 0.3s ease-in-out',
                    },
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  {Math.round(displayIntensity)}% intensity
                  {isAnimating && (
                    <Box component="span" sx={{ ml: 0.5 }}>
                      <CircularProgress size={8} />
                    </Box>
                  )}
                </Typography>
              </Box>
            )}
          </Box>
        </Stack>

        {/* Secondary Emotions */}
        {showSecondary && emotion.secondary && emotion.secondary.length > 0 && (
          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              Also feeling:
            </Typography>
            <Stack direction="row" spacing={0.5} flexWrap="wrap">
              {emotion.secondary.map((secondaryEmotion, index) => (
                <Chip
                  key={index}
                  label={secondaryEmotion}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: alpha(emotionColor, 0.3),
                    color: emotionColor,
                    fontSize: '0.7rem',
                  }}
                />
              ))}
            </Stack>
          </Box>
        )}

        {/* Valence and Arousal */}
        {showValence && (
          <Stack spacing={1}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Mood: {getValenceDescription(emotion.valence)}
              </Typography>
              <Box 
                sx={{ 
                  width: '100%', 
                  height: 4, 
                  bgcolor: alpha(theme.palette.grey[300], 0.3),
                  borderRadius: 2,
                  mt: 0.5,
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    left: '50%',
                    top: 0,
                    width: `${Math.abs(emotion.valence) * 50}%`,
                    height: '100%',
                    bgcolor: getValenceColor(emotion.valence),
                    borderRadius: 2,
                    transform: emotion.valence >= 0 ? 'translateX(0)' : 'translateX(-100%)',
                    transition: 'all 0.3s ease-in-out',
                  }}
                />
              </Box>
            </Box>
            
            <Box>
              <Typography variant="caption" color="text.secondary">
                Energy: {getArousalDescription(emotion.arousal)}
              </Typography>
              <Box 
                sx={{ 
                  width: '100%', 
                  height: 4, 
                  bgcolor: alpha(theme.palette.grey[300], 0.3),
                  borderRadius: 2,
                  mt: 0.5,
                }}
              >
                <Box
                  sx={{
                    width: `${emotion.arousal * 100}%`,
                    height: '100%',
                    bgcolor: emotionColor,
                    borderRadius: 2,
                    transition: 'all 0.3s ease-in-out',
                  }}
                />
              </Box>
            </Box>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default EmotionIndicator;