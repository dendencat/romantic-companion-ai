import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Stack,
  Chip,
  Paper,
  Collapse,
  Typography,
  Menu,
  MenuItem,
  Fab,
  Tooltip,
  CircularProgress,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Send,
  EmojiEmotions,
  AttachFile,
  Mic,
  MicOff,
  Psychology,
  AutoAwesome,
  Close,
  KeyboardVoice,
  PhotoCamera,
  FavoriteBorder,
  SentimentSatisfiedAlt,
  SentimentVeryDissatisfied,
  SentimentNeutral,
} from '@mui/icons-material';
import { MessageComposerProps } from '../types/ai.types';
import { EmotionState, PrimaryEmotion } from '../types/ai.types';

const MessageComposer: React.FC<MessageComposerProps> = ({
  onSend,
  onTyping,
  suggestions = [],
  placeholder = 'Type a message...',
  maxLength = 1000,
  showEmotionPicker = true,
  showVoiceInput = false,
}) => {
  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedEmotion, setSelectedEmotion] = useState<PrimaryEmotion | null>(null);
  const [emotionAnchorEl, setEmotionAnchorEl] = useState<null | HTMLElement>(null);
  const [attachmentAnchorEl, setAttachmentAnchorEl] = useState<null | HTMLElement>(null);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [detectedEmotion, setDetectedEmotion] = useState<EmotionState | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Notify parent of typing status
  useEffect(() => {
    if (message.length > 0) {
      onTyping(true);
      
      // Clear existing timeout
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
      
      // Set new timeout to stop typing indicator
      const timeout = setTimeout(() => {
        onTyping(false);
      }, 1000);
      
      setTypingTimeout(timeout);
    } else {
      onTyping(false);
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    }

    return () => {
      if (typingTimeout) {
        clearTimeout(typingTimeout);
      }
    };
  }, [message]);

  // Simple emotion detection from text
  useEffect(() => {
    if (message.length > 10) {
      setIsAnalyzing(true);
      const timeout = setTimeout(() => {
        const detected = detectEmotionFromText(message);
        setDetectedEmotion(detected);
        setIsAnalyzing(false);
      }, 500);

      return () => clearTimeout(timeout);
    } else {
      setDetectedEmotion(null);
    }
  }, [message]);

  const detectEmotionFromText = (text: string): EmotionState | null => {
    const lowerText = text.toLowerCase();
    
    // Simple keyword-based emotion detection (in real app, use NLP)
    if (lowerText.match(/\b(love|adore|heart|wonderful|amazing|perfect)\b/)) {
      return { primary: 'love', intensity: 0.8, valence: 0.9, arousal: 0.7 };
    }
    if (lowerText.match(/\b(happy|joy|excited|great|awesome|fantastic)\b/)) {
      return { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 };
    }
    if (lowerText.match(/\b(sad|miss|lonely|depressed|down|blue)\b/)) {
      return { primary: 'sadness', intensity: 0.6, valence: -0.6, arousal: 0.3 };
    }
    if (lowerText.match(/\b(angry|mad|furious|upset|annoyed|frustrated)\b/)) {
      return { primary: 'anger', intensity: 0.7, valence: -0.8, arousal: 0.8 };
    }
    if (lowerText.match(/\b(worried|anxious|nervous|scared|afraid|fear)\b/)) {
      return { primary: 'fear', intensity: 0.6, valence: -0.5, arousal: 0.7 };
    }
    if (lowerText.match(/\b(surprised|wow|amazing|unexpected|shocked)\b/)) {
      return { primary: 'surprise', intensity: 0.7, valence: 0.2, arousal: 0.8 };
    }
    
    return null;
  };

  const handleSend = useCallback(() => {
    if (message.trim().length === 0) return;
    
    // Add emotion metadata if detected or selected
    let finalMessage = message;
    if (selectedEmotion) {
      finalMessage = `[Feeling: ${selectedEmotion}] ${message}`;
    }
    
    onSend(finalMessage);
    setMessage('');
    setSelectedEmotion(null);
    setDetectedEmotion(null);
    setShowSuggestions(false);
  }, [message, selectedEmotion, onSend]);

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setMessage(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleVoiceInput = () => {
    setIsRecording(!isRecording);
    // In real app, implement voice recording with Web Audio API
    if (!isRecording) {
      console.log('Starting voice recording...');
    } else {
      console.log('Stopping voice recording...');
    }
  };

  const getEmotionIcon = (emotion: PrimaryEmotion) => {
    switch (emotion) {
      case 'joy':
      case 'love':
        return <SentimentSatisfiedAlt color="primary" />;
      case 'sadness':
      case 'fear':
        return <SentimentVeryDissatisfied color="primary" />;
      default:
        return <SentimentNeutral color="primary" />;
    }
  };

  const getEmotionColor = (emotion: PrimaryEmotion) => {
    switch (emotion) {
      case 'joy': return theme.palette.success.main;
      case 'love': return theme.palette.error.main;
      case 'sadness': return theme.palette.info.main;
      case 'anger': return theme.palette.warning.main;
      case 'fear': return theme.palette.grey[600];
      default: return theme.palette.primary.main;
    }
  };

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Suggestions */}
      <Collapse in={showSuggestions && suggestions.length > 0}>
        <Paper 
          sx={{ 
            p: 1, 
            mb: 1, 
            bgcolor: alpha(theme.palette.primary.main, 0.05),
          }}
        >
          <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
            <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
              Suggestions:
            </Typography>
            {suggestions.map((suggestion, index) => (
              <Chip
                key={index}
                label={suggestion}
                size="small"
                onClick={() => handleSuggestionClick(suggestion)}
                onDelete={() => setShowSuggestions(false)}
                deleteIcon={<Close />}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Stack>
        </Paper>
      </Collapse>

      {/* Detected Emotion Indicator */}
      {detectedEmotion && (
        <Collapse in={true}>
          <Box 
            sx={{ 
              mb: 1, 
              p: 1, 
              borderRadius: 1,
              bgcolor: alpha(getEmotionColor(detectedEmotion.primary), 0.1),
              border: `1px solid ${alpha(getEmotionColor(detectedEmotion.primary), 0.3)}`,
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              {isAnalyzing ? (
                <CircularProgress size={16} />
              ) : (
                getEmotionIcon(detectedEmotion.primary)
              )}
              <Typography variant="caption" color="text.secondary">
                Detected emotion: {detectedEmotion.primary} ({Math.round(detectedEmotion.intensity * 100)}%)
              </Typography>
            </Stack>
          </Box>
        </Collapse>
      )}

      {/* Main Input Area */}
      <Paper 
        sx={{ 
          p: 1.5,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1,
          bgcolor: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(8px)',
        }}
        elevation={2}
      >
        {/* Input Field */}
        <TextField
          ref={inputRef}
          fullWidth
          multiline
          maxRows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          variant="outlined"
          size="small"
          inputProps={{ maxLength }}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.paper',
            },
          }}
        />

        {/* Action Buttons */}
        <Stack direction="row" spacing={0.5} alignItems="center">
          {/* Emotion Picker */}
          {showEmotionPicker && (
            <Tooltip title="Add emotion">
              <IconButton
                size="small"
                onClick={(e) => setEmotionAnchorEl(e.currentTarget)}
                color={selectedEmotion ? 'primary' : 'default'}
              >
                <EmojiEmotions />
              </IconButton>
            </Tooltip>
          )}

          {/* Attachment Menu */}
          <Tooltip title="Attach">
            <IconButton
              size="small"
              onClick={(e) => setAttachmentAnchorEl(e.currentTarget)}
            >
              <AttachFile />
            </IconButton>
          </Tooltip>

          {/* Voice Input */}
          {showVoiceInput && (
            <Tooltip title={isRecording ? 'Stop recording' : 'Voice message'}>
              <IconButton
                size="small"
                onClick={handleVoiceInput}
                color={isRecording ? 'error' : 'default'}
              >
                {isRecording ? <MicOff /> : <Mic />}
              </IconButton>
            </Tooltip>
          )}

          {/* Send Button */}
          <Tooltip title="Send message">
            <span>
              <Fab
                size="small"
                color="primary"
                onClick={handleSend}
                disabled={message.trim().length === 0}
                sx={{ ml: 0.5 }}
              >
                <Send />
              </Fab>
            </span>
          </Tooltip>
        </Stack>
      </Paper>

      {/* Character Counter */}
      {message.length > maxLength * 0.8 && (
        <Typography 
          variant="caption" 
          color={message.length >= maxLength ? 'error' : 'text.secondary'}
          sx={{ position: 'absolute', right: 8, bottom: -20 }}
        >
          {message.length}/{maxLength}
        </Typography>
      )}

      {/* Emotion Picker Menu */}
      <Menu
        anchorEl={emotionAnchorEl}
        open={Boolean(emotionAnchorEl)}
        onClose={() => setEmotionAnchorEl(null)}
      >
        <MenuItem onClick={() => { setSelectedEmotion('joy'); setEmotionAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <SentimentSatisfiedAlt /> <Typography>Joy</Typography>
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => { setSelectedEmotion('love'); setEmotionAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <FavoriteBorder /> <Typography>Love</Typography>
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => { setSelectedEmotion('sadness'); setEmotionAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <SentimentVeryDissatisfied /> <Typography>Sadness</Typography>
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => { setSelectedEmotion('surprise'); setEmotionAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <AutoAwesome /> <Typography>Surprise</Typography>
          </Stack>
        </MenuItem>
      </Menu>

      {/* Attachment Menu */}
      <Menu
        anchorEl={attachmentAnchorEl}
        open={Boolean(attachmentAnchorEl)}
        onClose={() => setAttachmentAnchorEl(null)}
      >
        <MenuItem onClick={() => { console.log('Photo'); setAttachmentAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <PhotoCamera /> <Typography>Photo</Typography>
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => { console.log('Voice Note'); setAttachmentAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <KeyboardVoice /> <Typography>Voice Note</Typography>
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => { console.log('Memory'); setAttachmentAnchorEl(null); }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Psychology /> <Typography>Share Memory</Typography>
          </Stack>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default MessageComposer;