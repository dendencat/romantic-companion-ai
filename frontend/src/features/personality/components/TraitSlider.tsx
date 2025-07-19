import React, { useState } from 'react';
import {
  Box,
  Slider,
  Typography,
  Stack,
  Tooltip,
  IconButton,
  Chip,
  Paper,
  Collapse,
  useTheme,
} from '@mui/material';
import {
  Info,
  Psychology,
  EmojiObjects,
  Groups,
  Favorite,
  Balance,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';

interface TraitSliderProps {
  trait: 'openness' | 'conscientiousness' | 'extraversion' | 'agreeableness' | 'neuroticism';
  value: number;
  onChange: (value: number) => void;
  showDetails?: boolean;
  disabled?: boolean;
}

const traitInfo = {
  openness: {
    label: 'Openness',
    icon: EmojiObjects,
    color: '#9c88ff',
    description: 'Creativity, curiosity, and openness to new experiences',
    lowLabel: 'Traditional',
    highLabel: 'Creative',
    subtraits: ['Imagination', 'Artistic interests', 'Emotionality', 'Adventurousness', 'Intellect', 'Liberalism'],
  },
  conscientiousness: {
    label: 'Conscientiousness',
    icon: Psychology,
    color: '#4834d4',
    description: 'Organization, responsibility, and self-discipline',
    lowLabel: 'Spontaneous',
    highLabel: 'Organized',
    subtraits: ['Self-efficacy', 'Orderliness', 'Dutifulness', 'Achievement-striving', 'Self-discipline', 'Cautiousness'],
  },
  extraversion: {
    label: 'Extraversion',
    icon: Groups,
    color: '#f0932b',
    description: 'Sociability, energy, and positive emotions',
    lowLabel: 'Introverted',
    highLabel: 'Extraverted',
    subtraits: ['Friendliness', 'Gregariousness', 'Assertiveness', 'Activity level', 'Excitement-seeking', 'Cheerfulness'],
  },
  agreeableness: {
    label: 'Agreeableness',
    icon: Favorite,
    color: '#ff6b9d',
    description: 'Compassion, cooperation, and trust',
    lowLabel: 'Competitive',
    highLabel: 'Cooperative',
    subtraits: ['Trust', 'Morality', 'Altruism', 'Cooperation', 'Modesty', 'Sympathy'],
  },
  neuroticism: {
    label: 'Emotional Stability',
    icon: Balance,
    color: '#00d2d3',
    description: 'Emotional stability and stress resistance',
    lowLabel: 'Stable',
    highLabel: 'Sensitive',
    subtraits: ['Anxiety', 'Anger', 'Depression', 'Self-consciousness', 'Immoderation', 'Vulnerability'],
  },
};

const getValueLabel = (value: number): string => {
  if (value < 20) return 'Very Low';
  if (value < 40) return 'Low';
  if (value < 60) return 'Moderate';
  if (value < 80) return 'High';
  return 'Very High';
};

const getValueColor = (value: number, theme: any): string => {
  if (value < 20) return theme.palette.error.main;
  if (value < 40) return theme.palette.warning.main;
  if (value < 60) return theme.palette.info.main;
  if (value < 80) return theme.palette.success.light;
  return theme.palette.success.main;
};

const TraitSlider: React.FC<TraitSliderProps> = ({
  trait,
  value,
  onChange,
  showDetails = true,
  disabled = false,
}) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const info = traitInfo[trait];
  const Icon = info.icon;

  const handleChange = (event: Event, newValue: number | number[]) => {
    onChange(newValue as number);
  };

  const marks = [
    { value: 0, label: '0' },
    { value: 25, label: '25' },
    { value: 50, label: '50' },
    { value: 75, label: '75' },
    { value: 100, label: '100' },
  ];

  return (
    <Paper
      sx={{
        p: 3,
        background: `linear-gradient(135deg, ${info.color}08 0%, ${info.color}15 100%)`,
        border: '1px solid',
        borderColor: info.color + '44',
      }}
    >
      <Stack spacing={2}>
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <Icon sx={{ color: info.color }} />
            <Typography variant="h6" fontWeight="bold">
              {info.label}
            </Typography>
            <Chip
              label={getValueLabel(value)}
              size="small"
              sx={{
                bgcolor: getValueColor(value, theme) + '22',
                color: getValueColor(value, theme),
                fontWeight: 'bold',
              }}
            />
          </Box>
          {showDetails && (
            <IconButton
              size="small"
              onClick={() => setExpanded(!expanded)}
              sx={{ ml: 1 }}
            >
              {expanded ? <ExpandLess /> : <ExpandMore />}
            </IconButton>
          )}
        </Box>

        {/* Description */}
        <Typography variant="body2" color="text.secondary">
          {info.description}
        </Typography>

        {/* Slider */}
        <Box sx={{ px: 2 }}>
          <Stack spacing={2}>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="caption" color="text.secondary">
                {info.lowLabel}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {info.highLabel}
              </Typography>
            </Box>
            <Slider
              value={value}
              onChange={handleChange}
              disabled={disabled}
              marks={marks}
              step={5}
              min={0}
              max={100}
              valueLabelDisplay="auto"
              sx={{
                color: info.color,
                '& .MuiSlider-thumb': {
                  width: 20,
                  height: 20,
                  '&:hover': {
                    boxShadow: `0 0 0 8px ${info.color}33`,
                  },
                },
                '& .MuiSlider-track': {
                  height: 6,
                },
                '& .MuiSlider-rail': {
                  height: 6,
                  opacity: 0.3,
                },
              }}
            />
          </Stack>
        </Box>

        {/* Expanded Details */}
        <Collapse in={expanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle2" gutterBottom>
              Sub-traits affected:
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {info.subtraits.map((subtrait) => (
                <Chip
                  key={subtrait}
                  label={subtrait}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: info.color + '66',
                    color: info.color,
                  }}
                />
              ))}
            </Box>
            
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Impact on behavior:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {value < 33 && `Low ${info.label.toLowerCase()} means your companion will be more ${info.lowLabel.toLowerCase()} in their approach.`}
                {value >= 33 && value <= 66 && `Moderate ${info.label.toLowerCase()} creates a balanced personality.`}
                {value > 66 && `High ${info.label.toLowerCase()} means your companion will be more ${info.highLabel.toLowerCase()} in their interactions.`}
              </Typography>
            </Box>
          </Box>
        </Collapse>
      </Stack>
    </Paper>
  );
};

export default TraitSlider;