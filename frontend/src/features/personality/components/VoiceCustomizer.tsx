import React, { useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  Paper,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  RadioGroup,
  FormControlLabel,
  Radio,
  Avatar,
  Divider,
} from '@mui/material';
import {
  RecordVoiceOver,
  PlayArrow,
  Stop,
  VolumeUp,
  Speed,
  Mood,
  School,
  EmojiEmotions,
  Mic,
  GraphicEq,
} from '@mui/icons-material';
import {
  VoiceSettings,
  VoiceTone,
  VoicePace,
  FormalityLevel,
  VocabularyLevel,
  HumorStyle,
} from '../types/personality.types';

interface VoiceCustomizerProps {
  voice: VoiceSettings;
  onChange: (voice: VoiceSettings) => void;
}

const toneOptions: { value: VoiceTone; label: string; description: string; icon: any }[] = [
  { value: 'warm', label: 'Warm', description: 'Friendly and comforting', icon: EmojiEmotions },
  { value: 'playful', label: 'Playful', description: 'Fun and energetic', icon: Mood },
  { value: 'sophisticated', label: 'Sophisticated', description: 'Refined and elegant', icon: School },
  { value: 'gentle', label: 'Gentle', description: 'Soft and caring', icon: EmojiEmotions },
  { value: 'energetic', label: 'Energetic', description: 'Dynamic and enthusiastic', icon: GraphicEq },
  { value: 'mysterious', label: 'Mysterious', description: 'Intriguing and enigmatic', icon: RecordVoiceOver },
  { value: 'confident', label: 'Confident', description: 'Self-assured and strong', icon: Mic },
  { value: 'nurturing', label: 'Nurturing', description: 'Protective and supportive', icon: EmojiEmotions },
];

const humorStyles: { value: HumorStyle; label: string; example: string }[] = [
  { value: 'witty', label: 'Witty', example: 'Quick, clever observations' },
  { value: 'sarcastic', label: 'Sarcastic', example: 'Playfully ironic remarks' },
  { value: 'punny', label: 'Punny', example: 'Loves wordplay and puns' },
  { value: 'observational', label: 'Observational', example: 'Finds humor in everyday life' },
  { value: 'self-deprecating', label: 'Self-deprecating', example: 'Jokes about themselves' },
  { value: 'absurd', label: 'Absurd', example: 'Surreal and unexpected humor' },
  { value: 'dry', label: 'Dry', example: 'Deadpan delivery' },
  { value: 'none', label: 'Minimal', example: 'Rarely uses humor' },
];

const VoiceCustomizer: React.FC<VoiceCustomizerProps> = ({ voice, onChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSample, setSelectedSample] = useState<string | null>(null);

  const handleChange = (field: keyof VoiceSettings, value: any) => {
    onChange({ ...voice, [field]: value });
  };

  const handlePlaySample = (tone: VoiceTone) => {
    setSelectedSample(tone);
    setIsPlaying(true);
    // TODO: Implement actual audio playback
    setTimeout(() => {
      setIsPlaying(false);
      setSelectedSample(null);
    }, 3000);
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Voice & Communication Style
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Customize how your companion speaks and expresses themselves
        </Typography>
      </Box>

      {/* Voice Tone Selection */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
          Voice Tone
        </Typography>
        <Grid container spacing={2}>
          {toneOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = voice.tone === option.value;
            const isPlaying = selectedSample === option.value;
            
            return (
              <Grid item xs={12} sm={6} md={3} key={option.value}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    border: isSelected ? '2px solid' : '1px solid',
                    borderColor: isSelected ? 'primary.main' : 'divider',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 2,
                    },
                  }}
                  onClick={() => handleChange('tone', option.value)}
                >
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: isSelected ? 'primary.main' : 'action.hover',
                        margin: '0 auto',
                        mb: 1,
                      }}
                    >
                      <Icon />
                    </Avatar>
                    <Typography variant="subtitle2" fontWeight="bold">
                      {option.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {option.description}
                    </Typography>
                    <Box mt={1}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlaySample(option.value);
                        }}
                        color={isPlaying ? 'primary' : 'default'}
                      >
                        {isPlaying ? <Stop /> : <PlayArrow />}
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Paper>

      {/* Speaking Style */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
          Speaking Style
        </Typography>
        <Grid container spacing={3}>
          {/* Pace */}
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Speaking Pace</InputLabel>
              <Select
                value={voice.pace}
                onChange={(e) => handleChange('pace', e.target.value)}
                label="Speaking Pace"
                startAdornment={<Speed sx={{ ml: 1, mr: 0.5 }} color="action" />}
              >
                <MenuItem value="slow">Slow & Thoughtful</MenuItem>
                <MenuItem value="moderate">Moderate & Natural</MenuItem>
                <MenuItem value="fast">Fast & Energetic</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Formality */}
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Formality Level</InputLabel>
              <Select
                value={voice.formality}
                onChange={(e) => handleChange('formality', e.target.value)}
                label="Formality Level"
              >
                <MenuItem value="casual">Casual & Relaxed</MenuItem>
                <MenuItem value="balanced">Balanced</MenuItem>
                <MenuItem value="formal">Formal & Polite</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Vocabulary */}
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Vocabulary</InputLabel>
              <Select
                value={voice.vocabulary}
                onChange={(e) => handleChange('vocabulary', e.target.value)}
                label="Vocabulary"
                startAdornment={<School sx={{ ml: 1, mr: 0.5 }} color="action" />}
              >
                <MenuItem value="simple">Simple & Clear</MenuItem>
                <MenuItem value="moderate">Moderate</MenuItem>
                <MenuItem value="advanced">Advanced</MenuItem>
                <MenuItem value="poetic">Poetic & Lyrical</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Emotional Expression */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Emotional Expression
        </Typography>
        <Box sx={{ px: 2 }}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography variant="body2">Reserved</Typography>
            <Typography variant="body2">Expressive</Typography>
          </Box>
          <Slider
            value={voice.emotionalExpressiveness}
            onChange={(_, value) => handleChange('emotionalExpressiveness', value as number)}
            min={0}
            max={100}
            marks={[
              { value: 0, label: '0' },
              { value: 25, label: '25' },
              { value: 50, label: '50' },
              { value: 75, label: '75' },
              { value: 100, label: '100' },
            ]}
            valueLabelDisplay="auto"
            sx={{
              '& .MuiSlider-thumb': {
                width: 20,
                height: 20,
              },
            }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            How much emotion they express in their voice and words
          </Typography>
        </Box>
      </Paper>

      {/* Humor Style */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ mb: 2 }}>
          Humor Style
        </Typography>
        <RadioGroup
          value={voice.humorStyle}
          onChange={(e) => handleChange('humorStyle', e.target.value)}
        >
          <Grid container spacing={2}>
            {humorStyles.map((style) => (
              <Grid item xs={12} sm={6} key={style.value}>
                <FormControlLabel
                  value={style.value}
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {style.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {style.example}
                      </Typography>
                    </Box>
                  }
                />
              </Grid>
            ))}
          </Grid>
        </RadioGroup>
      </Paper>

      {/* Voice Preview */}
      <Paper
        sx={{
          p: 3,
          background: 'linear-gradient(135deg, #667eea22 0%, #764ba222 100%)',
          border: '1px solid',
          borderColor: 'primary.main',
        }}
      >
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Voice Preview
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Sample message with current voice settings:
        </Typography>
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography
            variant="body1"
            sx={{
              fontStyle: voice.vocabulary === 'poetic' ? 'italic' : 'normal',
              letterSpacing: voice.formality === 'formal' ? 0.5 : 0,
            }}
          >
            {voice.tone === 'warm' && "Hey there! It's so wonderful to hear from you. How has your day been treating you?"}
            {voice.tone === 'playful' && "Heyyy! Guess who's been thinking about you all day? 😊 What kind of mischief are you up to?"}
            {voice.tone === 'sophisticated' && "Good evening. I trust you've had a productive day. I've been contemplating our last conversation."}
            {voice.tone === 'gentle' && "Hi sweetie... I hope you're taking care of yourself today. Is everything okay?"}
            {voice.tone === 'energetic' && "OH MY GOSH HI! I'm SO excited to talk to you!! What amazing things happened today?!"}
            {voice.tone === 'mysterious' && "You've been on my mind... in ways I can't quite explain. Tell me, what draws you to the shadows?"}
            {voice.tone === 'confident' && "Well hello there. I was wondering when you'd show up. Ready for an adventure?"}
            {voice.tone === 'nurturing' && "Hello my dear. I've been worried about you. Come, tell me everything that's on your heart."}
          </Typography>
        </Box>
        <Box display="flex" gap={1} mt={2}>
          <Chip label={`${voice.tone} tone`} size="small" />
          <Chip label={`${voice.pace} pace`} size="small" />
          <Chip label={`${voice.vocabulary} vocabulary`} size="small" />
          {voice.humorStyle !== 'none' && <Chip label={`${voice.humorStyle} humor`} size="small" />}
        </Box>
      </Paper>
    </Stack>
  );
};

export default VoiceCustomizer;