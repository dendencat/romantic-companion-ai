import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Chip,
  Avatar,
  Rating,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  LinearProgress,
} from '@mui/material';
import {
  Favorite,
  AutoAwesome,
  ContentCopy,
  Refresh,
  Send,
  Psychology,
  Visibility,
  EmojiEmotions,
  Lightbulb,
  Star,
  TipsAndUpdates,
  FavoriteBorder,
} from '@mui/icons-material';
import { ComplimentCategory, ComplimentRequest, Compliment } from './types';
import api from '../../services/api';

const categories: Record<ComplimentCategory, { label: string; icon: any; color: string }> = {
  appearance: { label: 'Appearance', icon: Visibility, color: '#ff6b6b' },
  personality: { label: 'Personality', icon: EmojiEmotions, color: '#4ecdc4' },
  intelligence: { label: 'Intelligence', icon: Psychology, color: '#45b7d1' },
  talents: { label: 'Talents', icon: Star, color: '#f9ca24' },
  character: { label: 'Character', icon: Favorite, color: '#ff4757' },
  achievements: { label: 'Achievements', icon: TipsAndUpdates, color: '#5f27cd' },
  style: { label: 'Style', icon: AutoAwesome, color: '#00d2d3' },
  humor: { label: 'Humor', icon: EmojiEmotions, color: '#ff9ff3' },
  kindness: { label: 'Kindness', icon: FavoriteBorder, color: '#ee5a6f' },
  general: { label: 'General', icon: Favorite, color: '#a29bfe' },
};

const contexts = [
  'Morning greeting',
  'After a date',
  'Random surprise',
  'During conversation',
  'Goodnight message',
  'Special occasion',
  'Just because',
  'After achievement',
  'When they\'re sad',
  'Flirty moment',
];

interface ComplimentGeneratorProps {
  companionId: string;
  onComplimentGenerated?: (compliment: Compliment) => void;
}

const ComplimentGenerator: React.FC<ComplimentGeneratorProps> = ({ companionId, onComplimentGenerated }) => {
  const [category, setCategory] = useState<ComplimentCategory>('general');
  const [intensity, setIntensity] = useState<'subtle' | 'moderate' | 'intense'>('moderate');
  const [context, setContext] = useState('Just because');
  const [basedOn, setBasedOn] = useState('');
  const [generatedCompliment, setGeneratedCompliment] = useState<Compliment | null>(null);
  const [recentCompliments, setRecentCompliments] = useState<Compliment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [effectiveness, setEffectiveness] = useState(0);

  // Mock recent compliments for demonstration
  useEffect(() => {
    const mockCompliments: Compliment[] = [
      {
        id: '1',
        companionId,
        content: 'Your smile lights up the entire room',
        category: 'appearance',
        intensity: 'moderate',
        context: 'Morning greeting',
        createdAt: new Date().toISOString(),
        effectiveness: 95,
      },
      {
        id: '2',
        companionId,
        content: 'The way you think about things always amazes me',
        category: 'intelligence',
        intensity: 'moderate',
        context: 'During conversation',
        createdAt: new Date().toISOString(),
        effectiveness: 88,
      },
    ];
    setRecentCompliments(mockCompliments);
  }, [companionId]);

  const handleGenerateCompliment = async () => {
    setLoading(true);
    setError('');
    setEffectiveness(0);
    
    const request: ComplimentRequest = {
      companionId,
      category,
      intensity,
      context,
      basedOn: basedOn || undefined,
    };

    try {
      const response = await api.post('/creative-content/generate-compliment', request);
      setGeneratedCompliment(response.data);
      setRecentCompliments((prev) => [response.data, ...prev].slice(0, 5));
      if (onComplimentGenerated) {
        onComplimentGenerated(response.data);
      }
    } catch (err) {
      setError('Failed to generate compliment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCompliment = () => {
    if (generatedCompliment) {
      navigator.clipboard.writeText(generatedCompliment.content);
      // TODO: Show success toast
    }
  };

  const handleSendCompliment = async () => {
    if (!generatedCompliment) return;
    
    try {
      await api.post(`/creative-content/compliments/${generatedCompliment.id}/send`);
      // TODO: Show success message
    } catch (err) {
      setError('Failed to send compliment');
    }
  };

  const handleRateEffectiveness = async (rating: number) => {
    if (!generatedCompliment) return;
    
    setEffectiveness(rating);
    try {
      await api.post(`/creative-content/compliments/${generatedCompliment.id}/effectiveness`, {
        effectiveness: rating * 20, // Convert 1-5 to 0-100
      });
    } catch (err) {
      console.error('Failed to rate effectiveness:', err);
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Favorite color="primary" />
          Compliment Generator
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Create the perfect compliment for any moment
        </Typography>

        <Stack spacing={3} sx={{ mt: 3 }}>
          {/* Category Selection */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              What would you like to compliment?
            </Typography>
            <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(120px, 1fr))" gap={1}>
              {Object.entries(categories).map(([key, info]) => {
                const Icon = info.icon;
                const isSelected = category === key;
                
                return (
                  <Card
                    key={key}
                    sx={{
                      cursor: 'pointer',
                      border: isSelected ? '2px solid' : '1px solid',
                      borderColor: isSelected ? info.color : 'divider',
                      transition: 'all 0.2s',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 1,
                      },
                    }}
                    onClick={() => setCategory(key as ComplimentCategory)}
                  >
                    <CardContent sx={{ textAlign: 'center', py: 1.5, px: 1 }}>
                      <Icon sx={{ color: info.color, fontSize: 30 }} />
                      <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                        {info.label}
                      </Typography>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          </Box>

          {/* Intensity Selection */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Intensity Level
            </Typography>
            <ToggleButtonGroup
              value={intensity}
              exclusive
              onChange={(_, value) => value && setIntensity(value)}
              fullWidth
            >
              <ToggleButton value="subtle">
                <Stack alignItems="center" spacing={0.5}>
                  <Lightbulb fontSize="small" />
                  <Typography variant="caption">Subtle</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Light & Sweet
                  </Typography>
                </Stack>
              </ToggleButton>
              <ToggleButton value="moderate">
                <Stack alignItems="center" spacing={0.5}>
                  <Lightbulb />
                  <Typography variant="caption">Moderate</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Just Right
                  </Typography>
                </Stack>
              </ToggleButton>
              <ToggleButton value="intense">
                <Stack alignItems="center" spacing={0.5}>
                  <Lightbulb fontSize="large" />
                  <Typography variant="caption">Intense</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Deep & Passionate
                  </Typography>
                </Stack>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Context Selection */}
          <FormControl fullWidth>
            <InputLabel>When will you use this?</InputLabel>
            <Select
              value={context}
              onChange={(e) => setContext(e.target.value)}
              label="When will you use this?"
            >
              {contexts.map((ctx) => (
                <MenuItem key={ctx} value={ctx}>{ctx}</MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Optional Specific Input */}
          <TextField
            fullWidth
            label="Based on something specific? (Optional)"
            value={basedOn}
            onChange={(e) => setBasedOn(e.target.value)}
            placeholder="e.g., 'They just got promoted' or 'Their new haircut'"
            helperText="Add context to make the compliment more personal"
          />

          {/* Generate Button */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleGenerateCompliment}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <AutoAwesome />}
          >
            {loading ? 'Creating Compliment...' : 'Generate Compliment'}
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Generated Compliment Display */}
      {generatedCompliment && (
        <Card
          sx={{
            mb: 3,
            background: `linear-gradient(135deg, ${categories[generatedCompliment.category].color}22 0%, ${categories[generatedCompliment.category].color}11 100%)`,
            border: '1px solid',
            borderColor: categories[generatedCompliment.category].color + '44',
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
              <Box display="flex" alignItems="center" gap={1}>
                <Avatar sx={{ bgcolor: categories[generatedCompliment.category].color }}>
                  {React.createElement(categories[generatedCompliment.category].icon)}
                </Avatar>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {categories[generatedCompliment.category].label} Compliment
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip label={generatedCompliment.intensity} size="small" />
                    <Chip label={generatedCompliment.context} size="small" variant="outlined" />
                  </Stack>
                </Box>
              </Box>
              
              <Stack direction="row" spacing={1}>
                <Tooltip title="Copy">
                  <IconButton onClick={handleCopyCompliment}>
                    <ContentCopy />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Send">
                  <IconButton onClick={handleSendCompliment} color="primary">
                    <Send />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Generate new">
                  <IconButton onClick={handleGenerateCompliment}>
                    <Refresh />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 500,
                mb: 2,
                fontStyle: 'italic',
                textAlign: 'center',
                px: 2,
              }}
            >
              "{generatedCompliment.content}"
            </Typography>

            <Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                How effective was this compliment?
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Rating
                  value={effectiveness}
                  onChange={(_, value) => value && handleRateEffectiveness(value)}
                  icon={<Favorite fontSize="inherit" />}
                  emptyIcon={<FavoriteBorder fontSize="inherit" />}
                />
                {effectiveness > 0 && (
                  <Typography variant="body2" color="text.secondary">
                    {effectiveness * 20}% effective
                  </Typography>
                )}
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Recent Compliments */}
      {recentCompliments.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            Recent Compliments
          </Typography>
          <Stack spacing={2}>
            {recentCompliments.map((compliment) => {
              const CategoryIcon = categories[compliment.category].icon;
              
              return (
                <Card key={compliment.id} variant="outlined">
                  <CardContent sx={{ py: 2 }}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar
                        sx={{
                          bgcolor: categories[compliment.category].color + '22',
                          color: categories[compliment.category].color,
                        }}
                      >
                        <CategoryIcon fontSize="small" />
                      </Avatar>
                      <Box flex={1}>
                        <Typography variant="body2">
                          "{compliment.content}"
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                          <Chip
                            label={categories[compliment.category].label}
                            size="small"
                            sx={{
                              bgcolor: categories[compliment.category].color + '22',
                              color: categories[compliment.category].color,
                            }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {compliment.context}
                          </Typography>
                          {compliment.effectiveness > 0 && (
                            <Chip
                              label={`${compliment.effectiveness}% effective`}
                              size="small"
                              color="success"
                              variant="outlined"
                            />
                          )}
                        </Stack>
                      </Box>
                      <Tooltip title="Copy">
                        <IconButton
                          size="small"
                          onClick={() => {
                            navigator.clipboard.writeText(compliment.content);
                          }}
                        >
                          <ContentCopy fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </CardContent>
                </Card>
              );
            })}
          </Stack>
        </Paper>
      )}

      {/* Tips */}
      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          Compliment Tips
        </Typography>
        <Stack spacing={0.5}>
          <Typography variant="body2">
            • Be specific - mention details you genuinely notice
          </Typography>
          <Typography variant="body2">
            • Time it right - unexpected compliments have more impact
          </Typography>
          <Typography variant="body2">
            • Mix categories - don't always compliment the same things
          </Typography>
          <Typography variant="body2">
            • Watch their reaction - learn what resonates most
          </Typography>
        </Stack>
      </Alert>
    </Box>
  );
};

export default ComplimentGenerator;