import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Stack,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Divider,
  Rating,
  Collapse,
  FormHelperText,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  Create,
  Favorite,
  Share,
  ContentCopy,
  Save,
  Refresh,
  ExpandMore,
  ExpandLess,
  AutoAwesome,
  Mood,
  Category,
  TextFields,
  FormatQuote,
} from '@mui/icons-material';
import { PoemStyle, PoemGenerationRequest, Poem } from './types';
import api from '../../services/api';

const poemStyles: Record<PoemStyle, { name: string; description: string; example: string }> = {
  sonnet: {
    name: 'Sonnet',
    description: '14 lines with a specific rhyme scheme, perfect for deep emotions',
    example: 'ABAB CDCD EFEF GG',
  },
  haiku: {
    name: 'Haiku',
    description: '3 lines with 5-7-5 syllables, capturing a moment in nature',
    example: 'Morning dew glistens / Your smile brighter than the sun / My heart skips a beat',
  },
  free_verse: {
    name: 'Free Verse',
    description: 'No fixed rhyme or rhythm, flowing naturally with emotion',
    example: 'Unstructured beauty that flows like conversation',
  },
  rhyming_couplets: {
    name: 'Rhyming Couplets',
    description: 'Pairs of lines that rhyme, creating a musical quality',
    example: 'Your eyes shine bright like stars above / You are the one I truly love',
  },
  limerick: {
    name: 'Limerick',
    description: '5 lines with AABBA rhyme, often playful and humorous',
    example: 'Light-hearted and fun, perfect for playful moments',
  },
  acrostic: {
    name: 'Acrostic',
    description: 'First letters spell out a word or name vertically',
    example: 'L - Lovely in every way...',
  },
  ballad: {
    name: 'Ballad',
    description: 'Narrative poem telling a romantic story',
    example: 'A story of love told in verse',
  },
  ode: {
    name: 'Ode',
    description: 'Formal poem praising someone or something',
    example: 'An elaborate expression of admiration',
  },
  villanelle: {
    name: 'Villanelle',
    description: '19 lines with repeating refrains, intense and passionate',
    example: 'Complex form for deep, recurring feelings',
  },
  custom: {
    name: 'Custom Style',
    description: 'Create your own unique poetic form',
    example: 'Let your creativity flow freely',
  },
};

const themes = [
  'Love & Romance',
  'First Meeting',
  'Missing You',
  'Forever Together',
  'Beautiful Moments',
  'Dreams & Future',
  'Gratitude',
  'Passion',
  'Comfort & Support',
  'Playful & Fun',
  'Deep Connection',
  'Nature & Love',
];

const moods = [
  'Romantic',
  'Passionate',
  'Tender',
  'Playful',
  'Nostalgic',
  'Hopeful',
  'Dreamy',
  'Intense',
  'Gentle',
  'Joyful',
  'Melancholic',
  'Grateful',
];

interface PoemGeneratorProps {
  companionId: string;
  onPoemGenerated?: (poem: Poem) => void;
}

const PoemGenerator: React.FC<PoemGeneratorProps> = ({ companionId, onPoemGenerated }) => {
  const [style, setStyle] = useState<PoemStyle>('free_verse');
  const [theme, setTheme] = useState('Love & Romance');
  const [mood, setMood] = useState('Romantic');
  const [includeElements, setIncludeElements] = useState<string[]>([]);
  const [partnerName, setPartnerName] = useState('');
  const [specialMemory, setSpecialMemory] = useState('');
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [generatedPoem, setGeneratedPoem] = useState<Poem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(0);

  const elements = [
    'Stars & Moon',
    'Ocean & Waves',
    'Flowers',
    'Sunrise/Sunset',
    'Dancing',
    'Music',
    'Laughter',
    'Touch',
    'Eyes',
    'Smile',
    'Heart',
    'Dreams',
  ];

  const handleGeneratePoem = async () => {
    setLoading(true);
    setError('');
    
    const request: PoemGenerationRequest = {
      companionId,
      style,
      theme,
      mood,
      includeElements,
      length,
      personalDetails: {
        partnerName: partnerName || undefined,
        specialMemory: specialMemory || undefined,
      },
    };

    try {
      const response = await api.post('/creative-content/generate-poem', request);
      setGeneratedPoem(response.data);
      if (onPoemGenerated) {
        onPoemGenerated(response.data);
      }
    } catch (err) {
      setError('Failed to generate poem. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPoem = () => {
    if (generatedPoem) {
      navigator.clipboard.writeText(generatedPoem.content);
      // TODO: Show success toast
    }
  };

  const handleSavePoem = async () => {
    if (!generatedPoem) return;
    
    try {
      await api.post(`/creative-content/poems/${generatedPoem.id}/favorite`);
      setGeneratedPoem({ ...generatedPoem, isFavorite: true });
    } catch (err) {
      setError('Failed to save poem');
    }
  };

  const handleRatePoem = async (newRating: number) => {
    if (!generatedPoem) return;
    
    setRating(newRating);
    try {
      await api.post(`/creative-content/poems/${generatedPoem.id}/rate`, { rating: newRating });
      setGeneratedPoem({ ...generatedPoem, rating: newRating });
    } catch (err) {
      console.error('Failed to rate poem:', err);
    }
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Create color="primary" />
          Poem Generator
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Create beautiful, personalized poems for your special someone
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Stack spacing={3}>
          {/* Style Selection */}
          <FormControl fullWidth>
            <InputLabel>Poem Style</InputLabel>
            <Select
              value={style}
              onChange={(e) => setStyle(e.target.value as PoemStyle)}
              label="Poem Style"
            >
              {Object.entries(poemStyles).map(([key, info]) => (
                <MenuItem key={key} value={key}>
                  <Box>
                    <Typography variant="body1">{info.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {info.description}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>{poemStyles[style].example}</FormHelperText>
          </FormControl>

          {/* Theme and Mood */}
          <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
            <FormControl fullWidth>
              <InputLabel>Theme</InputLabel>
              <Select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                label="Theme"
                startAdornment={<Category sx={{ ml: 1, mr: 0.5 }} color="action" />}
              >
                {themes.map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Mood</InputLabel>
              <Select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                label="Mood"
                startAdornment={<Mood sx={{ ml: 1, mr: 0.5 }} color="action" />}
              >
                {moods.map((m) => (
                  <MenuItem key={m} value={m}>{m}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Length Selection */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Poem Length
            </Typography>
            <ToggleButtonGroup
              value={length}
              exclusive
              onChange={(_, value) => value && setLength(value)}
              fullWidth
            >
              <ToggleButton value="short">
                <Stack alignItems="center">
                  <TextFields fontSize="small" />
                  <Typography variant="caption">Short</Typography>
                </Stack>
              </ToggleButton>
              <ToggleButton value="medium">
                <Stack alignItems="center">
                  <TextFields />
                  <Typography variant="caption">Medium</Typography>
                </Stack>
              </ToggleButton>
              <ToggleButton value="long">
                <Stack alignItems="center">
                  <TextFields fontSize="large" />
                  <Typography variant="caption">Long</Typography>
                </Stack>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Include Elements */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Include Elements (Optional)
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {elements.map((element) => (
                <Chip
                  key={element}
                  label={element}
                  onClick={() => {
                    setIncludeElements((prev) =>
                      prev.includes(element)
                        ? prev.filter((e) => e !== element)
                        : [...prev, element]
                    );
                  }}
                  color={includeElements.includes(element) ? 'primary' : 'default'}
                  variant={includeElements.includes(element) ? 'filled' : 'outlined'}
                />
              ))}
            </Box>
          </Box>

          {/* Advanced Options */}
          <Box>
            <Button
              onClick={() => setShowAdvanced(!showAdvanced)}
              endIcon={showAdvanced ? <ExpandLess /> : <ExpandMore />}
              sx={{ mb: 2 }}
            >
              Personalization Options
            </Button>
            
            <Collapse in={showAdvanced}>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Partner's Name or Pet Name"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="To include in the poem..."
                  helperText="Will be woven naturally into the poem"
                />
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Special Memory or Context"
                  value={specialMemory}
                  onChange={(e) => setSpecialMemory(e.target.value)}
                  placeholder="A moment you want to reference..."
                  helperText="Helps create a more personal poem"
                />
              </Stack>
            </Collapse>
          </Box>

          {/* Generate Button */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleGeneratePoem}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <AutoAwesome />}
          >
            {loading ? 'Creating Your Poem...' : 'Generate Poem'}
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Generated Poem Display */}
      {generatedPoem && (
        <Card
          sx={{
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            boxShadow: 3,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
              <Box>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  {generatedPoem.title}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip label={poemStyles[generatedPoem.style].name} size="small" />
                  <Chip label={generatedPoem.theme} size="small" variant="outlined" />
                  <Chip label={generatedPoem.mood} size="small" variant="outlined" />
                </Stack>
              </Box>
              
              <Stack direction="row" spacing={1}>
                <Tooltip title="Copy poem">
                  <IconButton onClick={handleCopyPoem}>
                    <ContentCopy />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Save to favorites">
                  <IconButton
                    onClick={handleSavePoem}
                    color={generatedPoem.isFavorite ? 'primary' : 'default'}
                  >
                    <Favorite />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Share">
                  <IconButton>
                    <Share />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Generate new">
                  <IconButton onClick={handleGeneratePoem}>
                    <Refresh />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            <Paper
              sx={{
                p: 3,
                background: 'rgba(255, 255, 255, 0.7)',
                borderLeft: '4px solid',
                borderColor: 'primary.main',
              }}
            >
              <FormatQuote sx={{ color: 'text.secondary', mb: 2 }} />
              <Typography
                variant="body1"
                sx={{
                  whiteSpace: 'pre-line',
                  fontFamily: 'Georgia, serif',
                  fontSize: '1.1rem',
                  lineHeight: 1.8,
                  color: 'text.primary',
                }}
              >
                {generatedPoem.content}
              </Typography>
            </Paper>

            <Box mt={3} display="flex" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="body2" color="text.secondary">
                  How did you like this poem?
                </Typography>
                <Rating
                  value={rating || generatedPoem.rating || 0}
                  onChange={(_, value) => value && handleRatePoem(value)}
                  icon={<Favorite fontSize="inherit" />}
                  emptyIcon={<Favorite fontSize="inherit" />}
                />
              </Box>
              
              <Typography variant="caption" color="text.secondary">
                {generatedPoem.metadata.lineCount} lines • {generatedPoem.metadata.wordCount} words
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PoemGenerator;