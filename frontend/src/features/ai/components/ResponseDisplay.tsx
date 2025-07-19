import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Stack,
  Chip,
  IconButton,
  Tooltip,
  Collapse,
  Fade,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Psychology,
  Favorite,
  EmojiEmotions,
  Memory as MemoryIcon,
  Schedule,
  Reply,
  MoreVert,
  VolumeUp,
  Bookmark,
  Share,
  AutoAwesome,
  SentimentSatisfiedAlt,
  SentimentVeryDissatisfied,
  SentimentNeutral,
  FavoriteBorder,
} from '@mui/icons-material';
import { ResponseDisplayProps, Message, EmotionState, PrimaryEmotion } from '../types/ai.types';
import { formatDistanceToNow } from 'date-fns';
import AvatarCanvas from '../../appearance/components/AvatarCanvas';
import { AvatarConfig, Expression } from '../../appearance/types/appearance.types';

const ResponseDisplay: React.FC<ResponseDisplayProps> = ({
  message,
  personality,
  showAvatar = true,
  showEmotion = true,
  showTimestamp = true,
  onMemoryClick,
}) => {
  const theme = useTheme();
  const [showDetails, setShowDetails] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [displayedContent, setDisplayedContent] = useState('');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);

  // Typing animation effect for AI messages
  useEffect(() => {
    if (message.sender === 'ai' && message.content) {
      setIsTyping(true);
      setDisplayedContent('');
      setCurrentCharIndex(0);
      
      const typingInterval = setInterval(() => {
        setCurrentCharIndex(prev => {
          if (prev >= message.content.length) {
            setIsTyping(false);
            clearInterval(typingInterval);
            return prev;
          }
          
          setDisplayedContent(message.content.substring(0, prev + 1));
          return prev + 1;
        });
      }, 20); // Typing speed
      
      return () => clearInterval(typingInterval);
    } else {
      setDisplayedContent(message.content);
      setIsTyping(false);
    }
  }, [message.content, message.sender]);

  const getEmotionIcon = (emotion: PrimaryEmotion) => {
    switch (emotion) {
      case 'joy':
        return <SentimentSatisfiedAlt color="primary" fontSize="small" />;
      case 'love':
        return <FavoriteBorder color="error" fontSize="small" />;
      case 'sadness':
        return <SentimentVeryDissatisfied color="info" fontSize="small" />;
      case 'anger':
        return <SentimentVeryDissatisfied color="warning" fontSize="small" />;
      case 'surprise':
        return <AutoAwesome color="secondary" fontSize="small" />;
      default:
        return <SentimentNeutral color="action" fontSize="small" />;
    }
  };

  const getEmotionColor = (emotion: PrimaryEmotion) => {
    switch (emotion) {
      case 'joy': return theme.palette.success.main;
      case 'love': return theme.palette.error.main;
      case 'sadness': return theme.palette.info.main;
      case 'anger': return theme.palette.warning.main;
      case 'fear': return theme.palette.grey[600];
      case 'surprise': return theme.palette.secondary.main;
      default: return theme.palette.primary.main;
    }
  };

  const getPersonalityTraitColor = (value: number) => {
    if (value > 70) return theme.palette.success.main;
    if (value > 40) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const formatTimestamp = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  const isUserMessage = message.sender === 'user';
  const isAIMessage = message.sender === 'ai';

  // Mock avatar config for AI (in real app, this would come from state)
  const aiAvatarConfig: AvatarConfig = {
    id: 'ai-avatar-1',
    userId: 'user-1',
    companionId: 'companion-1',
    style: 'anime',
    base: {
      skinTone: '#FDBCB4',
      skinUndertone: 'warm',
      faceShape: 'heart',
      bodyType: 'average',
      height: 'average',
      age: 'adult',
    },
    hair: {
      style: 'long_flowing',
      length: 'long',
      color: '#FF1493',
      texture: 'silky',
      volume: 'medium',
    },
    eyes: {
      shape: 'almond',
      color: '#9400D3',
      size: 'large',
      lashes: 'long',
      eyebrows: 'arched',
      expression: 'happy',
    },
    face: {
      nose: 'button',
      lips: {
        shape: 'heart',
        fullness: 'medium',
        color: '#FF69B4',
        gloss: true,
      },
      cheeks: 'rounded',
      chin: 'rounded',
      complexion: 'clear',
    },
    clothing: {
      style: 'romantic',
      top: { type: 'blouse', color: '#FFB6C1', pattern: 'solid' },
      bottom: { type: 'skirt', color: '#FFF0F5', pattern: 'solid' },
      footwear: { type: 'heels', color: '#FFB6C1' },
      colors: {
        primary: '#FFB6C1',
        secondary: '#FFF0F5',
        accent: '#FF69B4',
      },
    },
    accessories: [],
    uniqueFeatures: {
      tattoos: [],
      piercings: [],
      scars: [],
      birthmarks: [],
    },
    expressions: {
      default: { eyes: 'neutral', mouth: 'neutral', eyebrows: 'neutral' },
      happy: { eyes: 'happy', mouth: 'smile', eyebrows: 'raised' },
      sad: { eyes: 'sad', mouth: 'frown', eyebrows: 'concerned' },
      loving: { eyes: 'dreamy', mouth: 'smile', eyebrows: 'neutral', blush: true },
    },
    animations: {
      idleAnimation: true,
      blinking: true,
      breathing: true,
      expressionTransitions: true,
      interactionAnimations: true,
      speed: 'normal',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: isUserMessage ? 'flex-end' : 'flex-start',
        mb: 2,
      }}
    >
      <Stack
        direction={isUserMessage ? 'row-reverse' : 'row'}
        spacing={1}
        alignItems="flex-start"
        sx={{ maxWidth: '80%' }}
      >
        {/* Avatar */}
        {showAvatar && (
          <Box sx={{ mt: 0.5 }}>
            {isAIMessage ? (
              <AvatarCanvas
                config={aiAvatarConfig}
                expression={message.avatarExpression || aiAvatarConfig.expressions.default}
                size="small"
                animate={true}
                showBackground={false}
              />
            ) : (
              <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
                U
              </Avatar>
            )}
          </Box>
        )}

        {/* Message Content */}
        <Box sx={{ flex: 1 }}>
          <Paper
            sx={{
              p: 1.5,
              bgcolor: isUserMessage 
                ? alpha(theme.palette.primary.main, 0.1)
                : alpha(theme.palette.background.paper, 0.9),
              border: isUserMessage 
                ? `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
                : `1px solid ${alpha(theme.palette.divider, 0.3)}`,
              borderRadius: isUserMessage ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
              position: 'relative',
            }}
            elevation={isUserMessage ? 1 : 2}
          >
            {/* Message Text */}
            <Typography
              variant="body1"
              sx={{
                wordBreak: 'break-word',
                lineHeight: 1.5,
                fontFamily: isAIMessage && personality?.voiceStyle?.tone === 'poetic' 
                  ? 'serif' : 'inherit',
                fontStyle: isAIMessage && personality?.voiceStyle?.tone === 'mysterious' 
                  ? 'italic' : 'normal',
              }}
            >
              {displayedContent}
              {isTyping && (
                <Box
                  component="span"
                  sx={{
                    animation: 'blink 1s infinite',
                    '@keyframes blink': {
                      '0%, 50%': { opacity: 1 },
                      '51%, 100%': { opacity: 0 },
                    },
                  }}
                >
                  |
                </Box>
              )}
            </Typography>

            {/* Emotion Indicator */}
            {showEmotion && message.emotion && (
              <Box sx={{ mt: 1 }}>
                <Chip
                  icon={getEmotionIcon(message.emotion.primary)}
                  label={`${message.emotion.primary} (${Math.round(message.emotion.intensity * 100)}%)`}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderColor: getEmotionColor(message.emotion.primary),
                    color: getEmotionColor(message.emotion.primary),
                  }}
                />
              </Box>
            )}

            {/* Memory References */}
            {message.memoryReferences && message.memoryReferences.length > 0 && (
              <Box sx={{ mt: 1 }}>
                <Stack direction="row" spacing={0.5} flexWrap="wrap">
                  {message.memoryReferences.map((memoryId, index) => (
                    <Chip
                      key={index}
                      icon={<MemoryIcon />}
                      label={`Memory ${index + 1}`}
                      size="small"
                      onClick={() => onMemoryClick?.(memoryId)}
                      sx={{ cursor: 'pointer' }}
                    />
                  ))}
                </Stack>
              </Box>
            )}

            {/* Personality Influence (AI messages only) */}
            {isAIMessage && showDetails && message.personality && (
              <Collapse in={showDetails}>
                <Box sx={{ mt: 2, p: 1, bgcolor: alpha(theme.palette.background.default, 0.5), borderRadius: 1 }}>
                  <Typography variant="caption" color="text.secondary" gutterBottom>
                    Personality Influence:
                  </Typography>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap">
                    <Chip
                      label={`Extraversion: ${message.personality.traits.extraversion}%`}
                      size="small"
                      sx={{ bgcolor: getPersonalityTraitColor(message.personality.traits.extraversion), color: 'white' }}
                    />
                    <Chip
                      label={`Agreeableness: ${message.personality.traits.agreeableness}%`}
                      size="small"
                      sx={{ bgcolor: getPersonalityTraitColor(message.personality.traits.agreeableness), color: 'white' }}
                    />
                    <Chip
                      label={`Openness: ${message.personality.traits.openness}%`}
                      size="small"
                      sx={{ bgcolor: getPersonalityTraitColor(message.personality.traits.openness), color: 'white' }}
                    />
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Tone: {message.personality.voiceStyle.tone} | 
                    Affection: {message.personality.behaviorModifiers.affectionLevel}% |
                    Playfulness: {message.personality.behaviorModifiers.playfulness}%
                  </Typography>
                </Box>
              </Collapse>
            )}

            {/* Message Actions */}
            <Box sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                {showTimestamp && (
                  <Typography variant="caption" color="text.secondary">
                    {formatTimestamp(message.timestamp)}
                  </Typography>
                )}
              </Box>
              
              <Stack direction="row" spacing={0.5}>
                {isAIMessage && (
                  <>
                    <Tooltip title="Text to speech">
                      <IconButton size="small" onClick={() => console.log('Play audio')}>
                        <VolumeUp fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    
                    <Tooltip title="Show personality details">
                      <IconButton 
                        size="small" 
                        onClick={() => setShowDetails(!showDetails)}
                        color={showDetails ? 'primary' : 'default'}
                      >
                        <Psychology fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
                
                <Tooltip title="Reply">
                  <IconButton size="small" onClick={() => console.log('Reply')}>
                    <Reply fontSize="small" />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Save to memories">
                  <IconButton size="small" onClick={() => console.log('Save memory')}>
                    <Bookmark fontSize="small" />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Share">
                  <IconButton size="small" onClick={() => console.log('Share')}>
                    <Share fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>
          </Paper>
        </Box>
      </Stack>
    </Box>
  );
};

export default ResponseDisplay;