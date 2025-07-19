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
  FormControlLabel,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormHelperText,
  Avatar,
  ListItem,
  ListItemAvatar,
  ListItemText,
} from '@mui/material';
import {
  Mail,
  Favorite,
  Send,
  ContentCopy,
  Save,
  Edit,
  Preview,
  Psychology,
  EmojiEmotions,
  Event,
  FormatQuote,
  MailOutline,
  FavoriteBorder,
  AutoAwesome,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { LetterTemplate, LetterTone, LetterElement, LoveLetter, LetterGenerationRequest } from './types';
import api from '../../services/api';

const letterTemplates: Record<LetterTemplate, { name: string; description: string; icon: any }> = {
  classic_romantic: {
    name: 'Classic Romantic',
    description: 'Timeless expressions of love and devotion',
    icon: Favorite,
  },
  playful_flirty: {
    name: 'Playful & Flirty',
    description: 'Light-hearted and fun with a touch of romance',
    icon: EmojiEmotions,
  },
  deep_emotional: {
    name: 'Deep & Emotional',
    description: 'Profound feelings and vulnerable expressions',
    icon: Psychology,
  },
  anniversary: {
    name: 'Anniversary',
    description: 'Celebrating your journey together',
    icon: Event,
  },
  apology: {
    name: 'Apology',
    description: 'Heartfelt words to make things right',
    icon: FavoriteBorder,
  },
  confession: {
    name: 'Love Confession',
    description: 'Revealing your true feelings',
    icon: Favorite,
  },
  distance: {
    name: 'Long Distance',
    description: 'Bridging the gap when apart',
    icon: MailOutline,
  },
  good_morning: {
    name: 'Good Morning',
    description: 'Start their day with love',
    icon: AutoAwesome,
  },
  good_night: {
    name: 'Good Night',
    description: 'Sweet dreams and loving thoughts',
    icon: AutoAwesome,
  },
  custom: {
    name: 'Custom',
    description: 'Create your own unique letter',
    icon: Edit,
  },
};

const tones: Record<LetterTone, string> = {
  passionate: 'Passionate - Intense and fiery expressions',
  tender: 'Tender - Gentle and caring words',
  playful: 'Playful - Fun and light-hearted',
  sincere: 'Sincere - Honest and from the heart',
  poetic: 'Poetic - Beautiful and lyrical language',
  humorous: 'Humorous - With touches of humor',
  nostalgic: 'Nostalgic - Remembering special moments',
  hopeful: 'Hopeful - Looking toward the future',
};

const elements: Record<LetterElement, { label: string; description: string }> = {
  shared_memory: { label: 'Shared Memories', description: 'Reference special moments together' },
  future_plans: { label: 'Future Plans', description: 'Dreams and plans for your future' },
  compliments: { label: 'Compliments', description: 'What you love about them' },
  promises: { label: 'Promises', description: 'Commitments and vows' },
  quotes: { label: 'Romantic Quotes', description: 'Beautiful quotes about love' },
  inside_jokes: { label: 'Inside Jokes', description: 'Personal humor you share' },
  gratitude: { label: 'Gratitude', description: 'Thankfulness for their presence' },
  dreams: { label: 'Dreams', description: 'Dreams you have about them' },
};

interface LoveLetterComposerProps {
  companionId: string;
  onLetterGenerated?: (letter: LoveLetter) => void;
}

const LoveLetterComposer: React.FC<LoveLetterComposerProps> = ({ companionId, onLetterGenerated }) => {
  const [template, setTemplate] = useState<LetterTemplate>('classic_romantic');
  const [tone, setTone] = useState<LetterTone>('tender');
  const [selectedElements, setSelectedElements] = useState<LetterElement[]>(['compliments', 'shared_memory']);
  const [occasion, setOccasion] = useState('');
  const [specificMessage, setSpecificMessage] = useState('');
  const [recentEvents, setRecentEvents] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState<LoveLetter | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editedContent, setEditedContent] = useState('');

  const handleGenerateLetter = async () => {
    setLoading(true);
    setError('');
    
    const request: LetterGenerationRequest = {
      companionId,
      template,
      occasion: occasion || 'Just Because',
      tone,
      elements: selectedElements,
      personalContext: {
        specificMessage: specificMessage || undefined,
        recentEvents: recentEvents ? recentEvents.split('\n').filter(e => e.trim()) : undefined,
      },
    };

    try {
      const response = await api.post('/creative-content/generate-letter', request);
      setGeneratedLetter(response.data);
      setEditedContent(response.data.content);
      if (onLetterGenerated) {
        onLetterGenerated(response.data);
      }
    } catch (err) {
      setError('Failed to generate letter. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendLetter = async () => {
    if (!generatedLetter) return;
    
    try {
      await api.post(`/creative-content/letters/${generatedLetter.id}/send`, {
        content: editMode ? editedContent : generatedLetter.content,
      });
      setGeneratedLetter({ ...generatedLetter, isSent: true });
      // TODO: Show success message
    } catch (err) {
      setError('Failed to send letter');
    }
  };

  const handleCopyLetter = () => {
    const content = editMode ? editedContent : generatedLetter?.content;
    if (content) {
      navigator.clipboard.writeText(content);
      // TODO: Show success toast
    }
  };

  const handleSaveLetter = async () => {
    if (!generatedLetter) return;
    
    try {
      await api.put(`/creative-content/letters/${generatedLetter.id}`, {
        content: editMode ? editedContent : generatedLetter.content,
      });
      setGeneratedLetter({ ...generatedLetter, content: editedContent });
      setEditMode(false);
    } catch (err) {
      setError('Failed to save letter');
    }
  };

  const toggleElement = (element: LetterElement) => {
    setSelectedElements((prev) =>
      prev.includes(element)
        ? prev.filter((e) => e !== element)
        : [...prev, element]
    );
  };

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Mail color="primary" />
          Love Letter Composer
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Craft heartfelt letters that express your deepest feelings
        </Typography>

        <Divider sx={{ my: 3 }} />

        <Stack spacing={3}>
          {/* Template Selection */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Choose a Template
            </Typography>
            <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(200px, 1fr))" gap={2}>
              {Object.entries(letterTemplates).map(([key, info]) => {
                const Icon = info.icon;
                const isSelected = template === key;
                
                return (
                  <Card
                    key={key}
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
                    onClick={() => setTemplate(key as LetterTemplate)}
                  >
                    <CardContent sx={{ textAlign: 'center', py: 2 }}>
                      <Icon color={isSelected ? 'primary' : 'action'} sx={{ fontSize: 40, mb: 1 }} />
                      <Typography variant="subtitle2" fontWeight="bold">
                        {info.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {info.description}
                      </Typography>
                    </CardContent>
                  </Card>
                );
              })}
            </Box>
          </Box>

          {/* Occasion */}
          <TextField
            fullWidth
            label="Occasion (Optional)"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="Anniversary, Birthday, Just Because..."
            helperText="What's the special occasion for this letter?"
          />

          {/* Tone Selection */}
          <FormControl fullWidth>
            <InputLabel>Letter Tone</InputLabel>
            <Select
              value={tone}
              onChange={(e) => setTone(e.target.value as LetterTone)}
              label="Letter Tone"
            >
              {Object.entries(tones).map(([key, description]) => (
                <MenuItem key={key} value={key}>
                  <ListItemText primary={key.charAt(0).toUpperCase() + key.slice(1)} secondary={description} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Elements to Include */}
          <Box>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Elements to Include
            </Typography>
            <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(250px, 1fr))" gap={1}>
              {Object.entries(elements).map(([key, info]) => (
                <FormControlLabel
                  key={key}
                  control={
                    <Checkbox
                      checked={selectedElements.includes(key as LetterElement)}
                      onChange={() => toggleElement(key as LetterElement)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2">{info.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {info.description}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </Box>
          </Box>

          {/* Personalization */}
          <Stack spacing={2}>
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Specific Message or Theme"
              value={specificMessage}
              onChange={(e) => setSpecificMessage(e.target.value)}
              placeholder="Any specific message you want to convey..."
              helperText="This will guide the overall message of the letter"
            />
            
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Recent Events or Context"
              value={recentEvents}
              onChange={(e) => setRecentEvents(e.target.value)}
              placeholder="Recent dates, conversations, or moments to reference..."
              helperText="One event per line - helps make the letter more personal"
            />
          </Stack>

          {/* Generate Button */}
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleGenerateLetter}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <AutoAwesome />}
          >
            {loading ? 'Composing Your Letter...' : 'Generate Love Letter'}
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Generated Letter Display */}
      {generatedLetter && (
        <Card sx={{ background: 'linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)' }}>
          <CardContent sx={{ p: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
              <Box>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  {generatedLetter.subject}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={letterTemplates[generatedLetter.template].name}
                    size="small"
                    icon={<letterTemplates[generatedLetter.template].icon />}
                  />
                  <Chip label={generatedLetter.tone} size="small" variant="outlined" />
                  {generatedLetter.isSent && (
                    <Chip label="Sent" size="small" color="success" icon={<Send />} />
                  )}
                </Stack>
              </Box>
              
              <Stack direction="row" spacing={1}>
                <Tooltip title="Preview">
                  <IconButton onClick={() => setShowPreview(true)}>
                    <Preview />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit">
                  <IconButton onClick={() => setEditMode(!editMode)} color={editMode ? 'primary' : 'default'}>
                    <Edit />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Copy">
                  <IconButton onClick={handleCopyLetter}>
                    <ContentCopy />
                  </IconButton>
                </Tooltip>
                {editMode && (
                  <Tooltip title="Save changes">
                    <IconButton onClick={handleSaveLetter} color="primary">
                      <Save />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            </Box>

            <Paper
              sx={{
                p: 3,
                background: 'rgba(255, 255, 255, 0.8)',
                borderRadius: 2,
                position: 'relative',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '40px',
                  background: 'repeating-linear-gradient(45deg, #f5f5f5, #f5f5f5 10px, #fff 10px, #fff 20px)',
                  borderRadius: '8px 8px 0 0',
                },
              }}
            >
              <Box sx={{ pt: 4 }}>
                {editMode ? (
                  <TextField
                    fullWidth
                    multiline
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    variant="standard"
                    InputProps={{
                      disableUnderline: true,
                      sx: {
                        fontFamily: '"Dancing Script", cursive',
                        fontSize: '1.2rem',
                        lineHeight: 1.8,
                      },
                    }}
                  />
                ) : (
                  <Typography
                    variant="body1"
                    sx={{
                      whiteSpace: 'pre-line',
                      fontFamily: '"Dancing Script", cursive',
                      fontSize: '1.2rem',
                      lineHeight: 1.8,
                      color: 'text.primary',
                    }}
                  >
                    {generatedLetter.content}
                  </Typography>
                )}
                
                <Typography
                  variant="body1"
                  sx={{
                    mt: 3,
                    fontFamily: '"Dancing Script", cursive',
                    fontSize: '1.2rem',
                    textAlign: 'right',
                  }}
                >
                  {generatedLetter.signature}
                </Typography>
                
                {generatedLetter.postscript && (
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 2,
                      fontFamily: '"Dancing Script", cursive',
                      fontSize: '1.1rem',
                      fontStyle: 'italic',
                    }}
                  >
                    P.S. {generatedLetter.postscript}
                  </Typography>
                )}
              </Box>
            </Paper>

            {!generatedLetter.isSent && (
              <Box mt={3} display="flex" justifyContent="center">
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Send />}
                  onClick={handleSendLetter}
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    px: 4,
                  }}
                >
                  Send Love Letter
                </Button>
              </Box>
            )}

            {generatedLetter.response && (
              <Alert
                severity="success"
                sx={{ mt: 3 }}
                icon={<Favorite />}
              >
                <Typography variant="subtitle2" fontWeight="bold">
                  Response Received!
                </Typography>
                <Typography variant="body2">
                  "{generatedLetter.response.content}"
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {format(new Date(generatedLetter.response.receivedAt), 'MMM d, h:mm a')}
                </Typography>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Preview Dialog */}
      <Dialog
        open={showPreview}
        onClose={() => setShowPreview(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: 'linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)',
          },
        }}
      >
        <DialogTitle>Letter Preview</DialogTitle>
        <DialogContent>
          {generatedLetter && (
            <Box sx={{ p: 2, background: 'rgba(255, 255, 255, 0.9)', borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom>
                {generatedLetter.subject}
              </Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-line', mb: 2 }}>
                {editMode ? editedContent : generatedLetter.content}
              </Typography>
              <Typography variant="body2" sx={{ textAlign: 'right' }}>
                {generatedLetter.signature}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowPreview(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LoveLetterComposer;