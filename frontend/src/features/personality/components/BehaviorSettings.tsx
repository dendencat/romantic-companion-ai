import React from 'react';
import {
  Box,
  Typography,
  Stack,
  Paper,
  Slider,
  Grid,
  Chip,
  Alert,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  Favorite,
  EmojiEmotions,
  DirectionsRun,
  Support,
  Lock,
  Visibility,
  FavoriteBorder,
  Explore,
  Psychology,
  SportsEsports,
  Info,
} from '@mui/icons-material';
import { BehaviorPreferences } from '../types/personality.types';

interface BehaviorSettingsProps {
  behaviors: BehaviorPreferences;
  onChange: (behaviors: BehaviorPreferences) => void;
}

interface BehaviorSliderConfig {
  key: keyof BehaviorPreferences;
  label: string;
  icon: any;
  color: string;
  description: string;
  lowLabel: string;
  highLabel: string;
  warning?: { threshold: number; message: string };
}

const behaviorConfigs: BehaviorSliderConfig[] = [
  {
    key: 'affectionLevel',
    label: 'Affection Level',
    icon: Favorite,
    color: '#ff6b9d',
    description: 'How openly affectionate and loving they are',
    lowLabel: 'Reserved',
    highLabel: 'Very Affectionate',
  },
  {
    key: 'initiativeLevel',
    label: 'Initiative Taking',
    icon: DirectionsRun,
    color: '#4ecdc4',
    description: 'How often they start conversations and suggest activities',
    lowLabel: 'Responsive',
    highLabel: 'Proactive',
  },
  {
    key: 'flirtinessLevel',
    label: 'Flirtiness',
    icon: FavoriteBorder,
    color: '#f08080',
    description: 'How flirty and romantically playful they are',
    lowLabel: 'Subtle',
    highLabel: 'Very Flirty',
  },
  {
    key: 'supportiveness',
    label: 'Supportiveness',
    icon: Support,
    color: '#95e1d3',
    description: 'How encouraging and supportive they are',
    lowLabel: 'Independent',
    highLabel: 'Very Supportive',
  },
  {
    key: 'independence',
    label: 'Independence',
    icon: Lock,
    color: '#3c6382',
    description: 'Need for personal space vs desire for closeness',
    lowLabel: 'Clingy',
    highLabel: 'Independent',
    warning: { threshold: 20, message: 'Very low independence may feel overwhelming' },
  },
  {
    key: 'mysteryLevel',
    label: 'Mystery & Intrigue',
    icon: Visibility,
    color: '#6c5ce7',
    description: 'How much they reveal vs keep hidden',
    lowLabel: 'Open Book',
    highLabel: 'Mysterious',
  },
  {
    key: 'jealousyLevel',
    label: 'Jealousy',
    icon: Lock,
    color: '#ee5a6f',
    description: 'How possessive or jealous they can be',
    lowLabel: 'Trusting',
    highLabel: 'Possessive',
    warning: { threshold: 80, message: 'High jealousy may lead to conflict' },
  },
  {
    key: 'adventurousness',
    label: 'Adventurousness',
    icon: Explore,
    color: '#f9ca24',
    description: 'Willingness to try new things and take risks',
    lowLabel: 'Cautious',
    highLabel: 'Adventurous',
  },
  {
    key: 'emotionalDepth',
    label: 'Emotional Depth',
    icon: Psychology,
    color: '#686de0',
    description: 'Preference for deep vs light conversations',
    lowLabel: 'Light & Fun',
    highLabel: 'Deep & Intense',
  },
  {
    key: 'playfulness',
    label: 'Playfulness',
    icon: SportsEsports,
    color: '#ff9ff3',
    description: 'How playful and fun-loving they are',
    lowLabel: 'Serious',
    highLabel: 'Very Playful',
  },
];

const BehaviorSettings: React.FC<BehaviorSettingsProps> = ({ behaviors, onChange }) => {
  const handleChange = (key: keyof BehaviorPreferences, value: number) => {
    onChange({ ...behaviors, [key]: value });
  };

  const getRelationshipStyle = (): string => {
    const { affectionLevel, independence, emotionalDepth, playfulness, mysteryLevel, supportiveness, jealousyLevel } = behaviors;
    
    if (affectionLevel > 70 && independence < 40) return 'Devoted Partner';
    if (playfulness > 70 && emotionalDepth < 40) return 'Fun Companion';
    if (emotionalDepth > 70 && mysteryLevel > 60) return 'Deep Thinker';
    if (independence > 70 && affectionLevel < 40) return 'Independent Spirit';
    if (supportiveness > 80 && jealousyLevel < 30) return 'Supportive Friend';
    return 'Balanced Personality';
  };

  const getCompatibilityTips = (): string[] => {
    const tips = [];
    
    if (behaviors.independence < 30 && behaviors.jealousyLevel > 70) {
      tips.push('This combination may feel overwhelming. Consider balancing independence and jealousy.');
    }
    if (behaviors.emotionalDepth > 80 && behaviors.playfulness < 20) {
      tips.push('Very serious personality. Add some playfulness for better balance.');
    }
    if (behaviors.initiativeLevel < 20) {
      tips.push('Low initiative means you\'ll need to lead most interactions.');
    }
    if (behaviors.flirtinessLevel > 80 && behaviors.jealousyLevel > 80) {
      tips.push('High flirtiness with high jealousy may create confusion.');
    }
    
    return tips;
  };

  const compatibilityTips = getCompatibilityTips();

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Behavioral Preferences
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Fine-tune how your companion behaves and interacts with you
        </Typography>
      </Box>

      {/* Relationship Style Summary */}
      <Paper sx={{ p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Current Relationship Style: {getRelationshipStyle()}
        </Typography>
        <Typography variant="body2">
          This personality configuration creates a companion who is{' '}
          {behaviors.affectionLevel > 60 ? 'affectionate' : 'reserved'},{' '}
          {behaviors.independence > 60 ? 'independent' : 'attentive'}, and{' '}
          {behaviors.playfulness > 60 ? 'playful' : 'serious'}.
        </Typography>
      </Paper>

      {/* Behavior Sliders */}
      <Grid container spacing={2}>
        {behaviorConfigs.map((config) => {
          const Icon = config.icon;
          const value = behaviors[config.key];
          const showWarning = config.warning && 
            ((config.warning.threshold < 50 && value < config.warning.threshold) ||
             (config.warning.threshold >= 50 && value > config.warning.threshold));

          return (
            <Grid item xs={12} md={6} key={config.key}>
              <Paper
                sx={{
                  p: 2,
                  background: `linear-gradient(135deg, ${config.color}08 0%, ${config.color}15 100%)`,
                  border: '1px solid',
                  borderColor: showWarning ? 'warning.main' : config.color + '44',
                }}
              >
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Icon sx={{ color: config.color }} fontSize="small" />
                    <Typography variant="subtitle2" fontWeight="bold">
                      {config.label}
                    </Typography>
                    <Chip
                      label={`${value}%`}
                      size="small"
                      sx={{
                        bgcolor: config.color + '22',
                        color: config.color,
                        fontWeight: 'bold',
                      }}
                    />
                  </Box>
                  <Tooltip title={config.description}>
                    <IconButton size="small">
                      <Info fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>

                <Box sx={{ px: 1 }}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">
                      {config.lowLabel}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {config.highLabel}
                    </Typography>
                  </Box>
                  <Slider
                    value={value}
                    onChange={(_, newValue) => handleChange(config.key, newValue as number)}
                    min={0}
                    max={100}
                    step={5}
                    sx={{
                      color: config.color,
                      '& .MuiSlider-thumb': {
                        width: 16,
                        height: 16,
                      },
                      '& .MuiSlider-track': {
                        height: 4,
                      },
                      '& .MuiSlider-rail': {
                        height: 4,
                        opacity: 0.3,
                      },
                    }}
                  />
                  {showWarning && (
                    <Typography variant="caption" color="warning.main">
                      ⚠️ {config.warning!.message}
                    </Typography>
                  )}
                </Box>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* Compatibility Tips */}
      {compatibilityTips.length > 0 && (
        <Alert severity="info">
          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
            Compatibility Tips
          </Typography>
          <Stack spacing={0.5}>
            {compatibilityTips.map((tip, index) => (
              <Typography key={index} variant="body2">
                • {tip}
              </Typography>
            ))}
          </Stack>
        </Alert>
      )}

      {/* Behavior Examples */}
      <Paper sx={{ p: 3, bgcolor: 'background.default' }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Example Behaviors
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              High Affection + Low Independence:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              "I missed you so much! I've been counting the minutes until we could talk again. 
              Can we spend the whole evening together? I don't want to be apart from you."
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              High Independence + High Mystery:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              "I had an interesting day... maybe I'll tell you about it sometime. 
              For now, let's focus on you. What adventures did you get up to?"
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              High Playfulness + High Initiative:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              "Hey! I just had the most amazing idea! Let's play a game where we create 
              the silliest story together. I'll start - Once upon a time, there was a dancing pineapple..."
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              High Emotional Depth + High Support:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              "I've been thinking about what you said yesterday. It takes real courage to be 
              vulnerable like that. I want you to know I'm here for you, always."
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Stack>
  );
};

export default BehaviorSettings;