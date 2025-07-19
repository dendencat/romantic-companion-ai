import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Stack,
  Typography,
  Avatar,
  Chip,
  IconButton,
  Fade,
  Zoom,
  CircularProgress,
  Alert,
  Tooltip,
  Divider,
  useTheme,
  alpha,
} from '@mui/material';
import {
  EmojiEmotions,
  Psychology,
  Memory as MemoryIcon,
  Favorite,
  Star,
  AutoAwesome,
  TipsAndUpdates,
  Celebration,
  SupportAgent,
  Warning,
  Refresh,
} from '@mui/icons-material';
import MessageComposer from './MessageComposer';
import ResponseDisplay from './ResponseDisplay';
import ConversationFlow from './ConversationFlow';
import EmotionIndicator from './EmotionIndicator';
import { useAppDispatch, useAppSelector } from '../../../store';
import {
  ChatInterfaceProps,
  Message,
  EmotionState,
  ConversationActivity,
  RelationshipStage,
} from '../types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';
import { AvatarConfig, Expression } from '../../appearance/types/appearance.types';
import AvatarCanvas from '../../appearance/components/AvatarCanvas';

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  conversationId,
  personality,
  onMessageSend,
  onEmotionDetected,
  onActivitySelect,
  showAvatar = true,
  showEmotions = true,
  showSuggestions = true,
}) => {
  const theme = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionState>({
    primary: 'joy',
    intensity: 0.5,
    valence: 0.5,
    arousal: 0.3,
  });
  const [currentExpression, setCurrentExpression] = useState<Expression>({
    eyes: 'happy',
    mouth: 'smile',
    eyebrows: 'neutral',
  });
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connected');
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([]);
  const [relationshipStage, setRelationshipStage] = useState<RelationshipStage>('getting_to_know');
  const [showMilestoneAlert, setShowMilestoneAlert] = useState(false);
  const [milestoneMessage, setMilestoneMessage] = useState('');

  // Mock avatar config - in real app, this would come from state
  const avatarConfig: AvatarConfig = {
    id: 'avatar-1',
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
      angry: { eyes: 'angry', mouth: 'frown', eyebrows: 'furrowed' },
      surprised: { eyes: 'surprised', mouth: 'open', eyebrows: 'raised' },
      loving: { eyes: 'dreamy', mouth: 'smile', eyebrows: 'neutral', blush: true },
      flirty: { eyes: 'flirty', mouth: 'smile', eyebrows: 'raised' },
      thinking: { eyes: 'focused', mouth: 'neutral', eyebrows: 'concerned' },
      embarrassed: { eyes: 'sad', mouth: 'pout', eyebrows: 'concerned', blush: true },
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

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = useCallback(async (content: string) => {
    // Create user message
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId,
      sender: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsAiTyping(true);

    // Simulate emotion detection
    const detectedEmotion = detectUserEmotion(content);
    if (onEmotionDetected) {
      onEmotionDetected(detectedEmotion);
    }

    // Call parent handler
    onMessageSend(content);

    // Simulate AI response (in real app, this would be from WebSocket)
    setTimeout(() => {
      const aiResponse = generateMockResponse(content, personality, detectedEmotion);
      setMessages(prev => [...prev, aiResponse]);
      setIsAiTyping(false);
      
      // Update expression based on response emotion
      updateExpression(aiResponse.emotion);
      
      // Check for milestones
      checkForMilestones(messages.length + 2);
    }, 1500 + Math.random() * 1000);
  }, [conversationId, personality, onMessageSend, onEmotionDetected, messages.length]);

  const detectUserEmotion = (message: string): EmotionState => {
    // Simple emotion detection based on keywords (in real app, use NLP)
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('love') || lowerMessage.includes('happy') || lowerMessage.includes('wonderful')) {
      return { primary: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.6 };
    }
    if (lowerMessage.includes('sad') || lowerMessage.includes('miss') || lowerMessage.includes('lonely')) {
      return { primary: 'sadness', intensity: 0.7, valence: -0.6, arousal: 0.3 };
    }
    if (lowerMessage.includes('angry') || lowerMessage.includes('frustrated') || lowerMessage.includes('upset')) {
      return { primary: 'anger', intensity: 0.6, valence: -0.8, arousal: 0.8 };
    }
    if (lowerMessage.includes('worried') || lowerMessage.includes('anxious') || lowerMessage.includes('scared')) {
      return { primary: 'fear', intensity: 0.6, valence: -0.5, arousal: 0.7 };
    }
    
    return { primary: 'joy', intensity: 0.5, valence: 0.3, arousal: 0.4 };
  };

  const generateMockResponse = (userMessage: string, personality: PersonalityProfile, userEmotion: EmotionState): Message => {
    // Simple response generation based on personality (in real app, use AI service)
    let content = '';
    let emotion: EmotionState = { primary: 'joy', intensity: 0.5, valence: 0.5, arousal: 0.4 };
    
    // Personality-based response
    if (personality.traits.extraversion > 70) {
      content = "Oh, that's so exciting! I love hearing about that! Tell me more! 🌟";
      emotion = { primary: 'joy', intensity: 0.8, valence: 0.8, arousal: 0.7 };
    } else if (personality.traits.agreeableness > 70) {
      content = "I understand how you feel. That sounds really meaningful to you. 💝";
      emotion = { primary: 'love', intensity: 0.7, valence: 0.7, arousal: 0.4 };
    } else if (personality.traits.openness > 70) {
      content = "That's such an interesting perspective! I've been thinking about something similar...";
      emotion = { primary: 'anticipation', intensity: 0.6, valence: 0.6, arousal: 0.5 };
    } else {
      content = "I see what you mean. That makes sense.";
      emotion = { primary: 'trust', intensity: 0.5, valence: 0.5, arousal: 0.3 };
    }
    
    // Empathetic response to user emotion
    if (userEmotion.primary === 'sadness' && userEmotion.intensity > 0.6) {
      content = "I'm here for you. It sounds like you're going through something difficult. Would you like to talk about it? 🤗";
      emotion = { primary: 'love', secondary: ['sympathy'], intensity: 0.8, valence: 0.6, arousal: 0.3 };
    }
    
    return {
      id: `msg-${Date.now()}-ai`,
      conversationId,
      sender: 'ai',
      content,
      timestamp: new Date().toISOString(),
      emotion,
      avatarExpression: mapEmotionToExpression(emotion),
      personality: {
        traits: personality.traits,
        voiceStyle: {
          tone: personality.voice.tone,
          pace: personality.voice.pace,
          vocabulary: personality.voice.vocabulary,
          humor: personality.voice.humor,
        },
        behaviorModifiers: {
          affectionLevel: personality.behaviors.affectionLevel,
          playfulness: personality.behaviors.playfulness,
          assertiveness: personality.behaviors.assertiveness,
          supportiveness: personality.behaviors.supportiveness,
        },
      },
    };
  };

  const mapEmotionToExpression = (emotion: EmotionState): Expression => {
    switch (emotion.primary) {
      case 'joy':
        return avatarConfig.expressions.happy;
      case 'sadness':
        return avatarConfig.expressions.sad;
      case 'love':
        return avatarConfig.expressions.loving;
      case 'surprise':
        return avatarConfig.expressions.surprised;
      case 'anticipation':
        return avatarConfig.expressions.thinking;
      default:
        return avatarConfig.expressions.default;
    }
  };

  const updateExpression = (emotion?: EmotionState) => {
    if (emotion) {
      setCurrentEmotion(emotion);
      setCurrentExpression(mapEmotionToExpression(emotion));
    }
  };

  const checkForMilestones = (messageCount: number) => {
    // Check for conversation milestones
    if (messageCount === 10) {
      setMilestoneMessage("🎉 First real conversation! Our connection is growing!");
      setShowMilestoneAlert(true);
      setTimeout(() => setShowMilestoneAlert(false), 5000);
    } else if (messageCount === 50) {
      setMilestoneMessage("💫 Deep conversations milestone! We're really getting to know each other!");
      setShowMilestoneAlert(true);
      setRelationshipStage('building_connection');
      setTimeout(() => setShowMilestoneAlert(false), 5000);
    }
  };

  const handleActivityClick = (activity: ConversationActivity) => {
    if (onActivitySelect) {
      onActivitySelect(activity);
    }
    // Add activity message to conversation
    const activityMessage: Message = {
      id: `msg-${Date.now()}-activity`,
      conversationId,
      sender: 'ai',
      content: `Let's try something fun! How about: ${activity.title}? ${activity.description}`,
      timestamp: new Date().toISOString(),
      emotion: { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 },
    };
    setMessages(prev => [...prev, activityMessage]);
  };

  const getRelationshipIcon = () => {
    switch (relationshipStage) {
      case 'initial_meeting': return <Psychology />;
      case 'getting_to_know': return <EmojiEmotions />;
      case 'building_connection': return <Favorite />;
      case 'developing_trust': return <SupportAgent />;
      case 'deepening_bond': return <Star />;
      default: return <AutoAwesome />;
    }
  };

  return (
    <Paper 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box 
        sx={{ 
          p: 2, 
          borderBottom: 1, 
          borderColor: 'divider',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {showAvatar && (
            <Box sx={{ position: 'relative' }}>
              <AvatarCanvas
                config={avatarConfig}
                expression={currentExpression}
                size="small"
                animate={true}
                showBackground={false}
              />
              {connectionStatus === 'connected' && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 12,
                    height: 12,
                    bgcolor: 'success.main',
                    borderRadius: '50%',
                    border: '2px solid',
                    borderColor: 'background.paper',
                  }}
                />
              )}
            </Box>
          )}
          
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="h6" fontWeight="bold">
                {personality.name || 'Your Companion'}
              </Typography>
              <Chip
                icon={getRelationshipIcon()}
                label={relationshipStage.replace(/_/g, ' ')}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Stack>
            
            {showEmotions && (
              <Stack direction="row" spacing={1} alignItems="center">
                <EmotionIndicator emotion={currentEmotion} size="small" />
                <Typography variant="caption" color="text.secondary">
                  Feeling {currentEmotion.primary}
                </Typography>
              </Stack>
            )}
          </Box>

          <IconButton size="small">
            <Refresh />
          </IconButton>
        </Stack>
      </Box>

      {/* Milestone Alert */}
      <Zoom in={showMilestoneAlert}>
        <Alert 
          severity="success" 
          icon={<Celebration />}
          sx={{ mx: 2, mt: 2 }}
          onClose={() => setShowMilestoneAlert(false)}
        >
          {milestoneMessage}
        </Alert>
      </Zoom>

      {/* Messages Area */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        <ConversationFlow
          messages={messages}
          personality={personality}
          showAvatar={showAvatar}
          showEmotions={showEmotions}
          onMemoryClick={(memoryId) => console.log('Memory clicked:', memoryId)}
        />
        
        {/* AI Typing Indicator */}
        {isAiTyping && (
          <Fade in>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
              {showAvatar && (
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                  <Psychology />
                </Avatar>
              )}
              <Paper 
                sx={{ 
                  px: 2, 
                  py: 1, 
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <CircularProgress size={12} />
                <Typography variant="body2" color="text.secondary">
                  {personality.name || 'AI'} is typing...
                </Typography>
              </Paper>
            </Box>
          </Fade>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Suggested Topics */}
      {showSuggestions && suggestedTopics.length > 0 && (
        <Box sx={{ px: 2, pb: 1 }}>
          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1 }}>
            <Chip
              icon={<TipsAndUpdates />}
              label="Topics:"
              size="small"
              variant="outlined"
            />
            {suggestedTopics.map((topic, index) => (
              <Chip
                key={index}
                label={topic}
                size="small"
                onClick={() => handleSendMessage(`Tell me about ${topic}`)}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Stack>
        </Box>
      )}

      {/* Message Composer */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <MessageComposer
          onSend={handleSendMessage}
          onTyping={(isTyping) => console.log('User typing:', isTyping)}
          suggestions={[
            "How are you feeling today?",
            "Tell me something interesting",
            "What would you like to do?",
            "Share a memory with me",
          ]}
          placeholder={`Message ${personality.name || 'your companion'}...`}
          showEmotionPicker={true}
          showVoiceInput={false}
        />
      </Box>
    </Paper>
  );
};

export default ChatInterface;