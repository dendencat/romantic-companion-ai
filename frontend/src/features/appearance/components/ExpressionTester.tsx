import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Slider,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  IconButton,
  Tooltip,
  Paper,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  EmojiEmotions,
  Mood,
  SentimentDissatisfied,
  SentimentVeryDissatisfied,
  FavoriteBorder,
  Favorite,
  Psychology,
  Lightbulb,
  Face,
  AutoAwesome,
  PlayArrow,
  Pause,
  Refresh,
} from '@mui/icons-material';
import AvatarCanvas from './AvatarCanvas';
import {
  AvatarConfig,
  Expression,
  ExpressionSet,
  EyeExpression,
  MouthExpression,
  EyebrowExpression,
} from '../types/appearance.types';

interface ExpressionTesterProps {
  config: AvatarConfig;
  onChange: (expressions: ExpressionSet) => void;
}

const expressionPresets: Record<string, Expression> = {
  neutral: {
    eyes: 'neutral',
    mouth: 'neutral',
    eyebrows: 'neutral',
  },
  happy: {
    eyes: 'happy',
    mouth: 'smile',
    eyebrows: 'raised',
  },
  excited: {
    eyes: 'surprised',
    mouth: 'grin',
    eyebrows: 'raised',
    sparkles: true,
  },
  sad: {
    eyes: 'sad',
    mouth: 'frown',
    eyebrows: 'concerned',
    tears: true,
  },
  angry: {
    eyes: 'angry',
    mouth: 'frown',
    eyebrows: 'furrowed',
  },
  loving: {
    eyes: 'dreamy',
    mouth: 'smile',
    eyebrows: 'neutral',
    blush: true,
  },
  flirty: {
    eyes: 'flirty',
    mouth: 'smile',
    eyebrows: 'raised',
    blush: true,
  },
  surprised: {
    eyes: 'surprised',
    mouth: 'open',
    eyebrows: 'raised',
  },
  thinking: {
    eyes: 'focused',
    mouth: 'neutral',
    eyebrows: 'concerned',
  },
  embarrassed: {
    eyes: 'sad',
    mouth: 'pout',
    eyebrows: 'concerned',
    blush: true,
  },
  sleepy: {
    eyes: 'tired',
    mouth: 'neutral',
    eyebrows: 'neutral',
  },
  kiss: {
    eyes: 'happy',
    mouth: 'kiss',
    eyebrows: 'neutral',
    blush: true,
  },
};

const ExpressionTester: React.FC<ExpressionTesterProps> = ({ config, onChange }) => {
  const [currentExpression, setCurrentExpression] = useState<Expression>(config.expressions.default);
  const [selectedPreset, setSelectedPreset] = useState<string>('default');
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(2000);
  const [expressionSequence, setExpressionSequence] = useState<string[]>(['happy', 'neutral', 'flirty', 'loving']);
  const [currentSequenceIndex, setCurrentSequenceIndex] = useState(0);

  // Update expression in config
  const updateExpression = (key: keyof ExpressionSet, expression: Expression) => {
    const newExpressions = {
      ...config.expressions,
      [key]: expression,
    };
    onChange(newExpressions);
  };

  // Handle individual expression component changes
  const handleExpressionChange = (component: 'eyes' | 'mouth' | 'eyebrows', value: any) => {
    const newExpression = {
      ...currentExpression,
      [component]: value,
    };
    setCurrentExpression(newExpression);
  };

  // Handle effect toggles
  const handleEffectToggle = (effect: 'blush' | 'tears' | 'sparkles') => {
    const newExpression = {
      ...currentExpression,
      [effect]: !currentExpression[effect],
    };
    setCurrentExpression(newExpression);
  };

  // Apply preset expression
  const applyPreset = (presetName: string) => {
    const preset = expressionPresets[presetName];
    if (preset) {
      setCurrentExpression(preset);
      setSelectedPreset(presetName);
    }
  };

  // Save current expression to a slot
  const saveExpression = (slot: keyof ExpressionSet) => {
    updateExpression(slot, currentExpression);
  };

  // Animation controls
  const startAnimation = () => {
    setIsAnimating(true);
    let index = 0;
    const interval = setInterval(() => {
      const preset = expressionSequence[index];
      if (expressionPresets[preset]) {
        setCurrentExpression(expressionPresets[preset]);
      }
      index = (index + 1) % expressionSequence.length;
      setCurrentSequenceIndex(index);
    }, animationSpeed);
    
    // Store interval ID for cleanup
    (window as any).expressionInterval = interval;
  };

  const stopAnimation = () => {
    setIsAnimating(false);
    if ((window as any).expressionInterval) {
      clearInterval((window as any).expressionInterval);
    }
  };

  const randomExpression = () => {
    const presetNames = Object.keys(expressionPresets);
    const randomPreset = presetNames[Math.floor(Math.random() * presetNames.length)];
    applyPreset(randomPreset);
  };

  return (
    <Box>
      <Stack spacing={3}>
        {/* Current Expression Preview */}
        <Paper sx={{ p: 3, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Expression Preview
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box display="flex" justifyContent="center">
                <AvatarCanvas
                  config={config}
                  expression={currentExpression}
                  size="medium"
                  animate={true}
                />
              </Box>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Stack spacing={2}>
                {/* Quick Presets */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Quick Presets
                  </Typography>
                  <Box display="flex" gap={1} flexWrap="wrap">
                    {Object.keys(expressionPresets).map((preset) => (
                      <Chip
                        key={preset}
                        label={preset}
                        onClick={() => applyPreset(preset)}
                        color={selectedPreset === preset ? 'primary' : 'default'}
                        variant={selectedPreset === preset ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Box>
                </Box>

                {/* Animation Controls */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Expression Animation
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="contained"
                      startIcon={isAnimating ? <Pause /> : <PlayArrow />}
                      onClick={isAnimating ? stopAnimation : startAnimation}
                      size="small"
                    >
                      {isAnimating ? 'Stop' : 'Start'}
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Refresh />}
                      onClick={randomExpression}
                      size="small"
                    >
                      Random
                    </Button>
                  </Stack>
                  
                  {isAnimating && (
                    <Box mt={1}>
                      <Typography variant="caption" color="text.secondary">
                        Playing: {expressionSequence[currentSequenceIndex]}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* Expression Builder */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Expression Builder
          </Typography>
          
          <Grid container spacing={3}>
            {/* Eyes */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Eyes</InputLabel>
                <Select
                  value={currentExpression.eyes}
                  onChange={(e) => handleExpressionChange('eyes', e.target.value)}
                  label="Eyes"
                >
                  <MenuItem value="neutral">Neutral</MenuItem>
                  <MenuItem value="happy">Happy</MenuItem>
                  <MenuItem value="sad">Sad</MenuItem>
                  <MenuItem value="surprised">Surprised</MenuItem>
                  <MenuItem value="flirty">Flirty (Wink)</MenuItem>
                  <MenuItem value="tired">Tired</MenuItem>
                  <MenuItem value="focused">Focused</MenuItem>
                  <MenuItem value="dreamy">Dreamy</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Mouth */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Mouth</InputLabel>
                <Select
                  value={currentExpression.mouth}
                  onChange={(e) => handleExpressionChange('mouth', e.target.value)}
                  label="Mouth"
                >
                  <MenuItem value="neutral">Neutral</MenuItem>
                  <MenuItem value="smile">Smile</MenuItem>
                  <MenuItem value="grin">Grin</MenuItem>
                  <MenuItem value="laugh">Laugh</MenuItem>
                  <MenuItem value="frown">Frown</MenuItem>
                  <MenuItem value="pout">Pout</MenuItem>
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="kiss">Kiss</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Eyebrows */}
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Eyebrows</InputLabel>
                <Select
                  value={currentExpression.eyebrows}
                  onChange={(e) => handleExpressionChange('eyebrows', e.target.value)}
                  label="Eyebrows"
                >
                  <MenuItem value="neutral">Neutral</MenuItem>
                  <MenuItem value="raised">Raised</MenuItem>
                  <MenuItem value="lowered">Lowered</MenuItem>
                  <MenuItem value="furrowed">Furrowed</MenuItem>
                  <MenuItem value="concerned">Concerned</MenuItem>
                  <MenuItem value="angry">Angry</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Effects */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Effects
              </Typography>
              <Stack direction="row" spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={currentExpression.blush || false}
                      onChange={() => handleEffectToggle('blush')}
                    />
                  }
                  label="Blush"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={currentExpression.tears || false}
                      onChange={() => handleEffectToggle('tears')}
                    />
                  }
                  label="Tears"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={currentExpression.sparkles || false}
                      onChange={() => handleEffectToggle('sparkles')}
                    />
                  }
                  label="Sparkles"
                />
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* Save to Slots */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Save Expression
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Save the current expression to one of the preset slots
          </Typography>
          
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {Object.keys(config.expressions).map((slot) => (
              <Grid item xs={6} sm={4} md={3} key={slot}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { boxShadow: 2 },
                  }}
                  onClick={() => saveExpression(slot as keyof ExpressionSet)}
                >
                  <CardContent sx={{ textAlign: 'center', py: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {slot}
                    </Typography>
                    <Button size="small" variant="outlined" sx={{ mt: 1 }}>
                      Save Here
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Animation Settings */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Animation Settings
          </Typography>
          
          <Stack spacing={3}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Animation Speed: {animationSpeed}ms
              </Typography>
              <Slider
                value={animationSpeed}
                onChange={(_, value) => setAnimationSpeed(value as number)}
                min={500}
                max={5000}
                step={100}
                marks={[
                  { value: 500, label: 'Fast' },
                  { value: 2500, label: 'Normal' },
                  { value: 5000, label: 'Slow' },
                ]}
              />
            </Box>

            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Expression Sequence
              </Typography>
              <Box display="flex" gap={1} flexWrap="wrap">
                {expressionSequence.map((expr, index) => (
                  <Chip
                    key={index}
                    label={expr}
                    onDelete={() => {
                      setExpressionSequence(expressionSequence.filter((_, i) => i !== index));
                    }}
                  />
                ))}
                <Select
                  size="small"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      setExpressionSequence([...expressionSequence, e.target.value]);
                    }
                  }}
                  displayEmpty
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="" disabled>Add...</MenuItem>
                  {Object.keys(expressionPresets).map((preset) => (
                    <MenuItem key={preset} value={preset}>{preset}</MenuItem>
                  ))}
                </Select>
              </Box>
            </Box>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
};

export default ExpressionTester;