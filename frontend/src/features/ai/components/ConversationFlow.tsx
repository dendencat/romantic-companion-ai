import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Stack,
  Typography,
  Divider,
  Chip,
  Paper,
  Fade,
  Zoom,
  Alert,
  LinearProgress,
  useTheme,
  alpha,
} from '@mui/material';
import {
  AutoAwesome,
  Celebration,
  Schedule,
  TrendingUp,
  Memory as MemoryIcon,
  Psychology,
  FavoriteBorder,
  Star,
} from '@mui/icons-material';
import ResponseDisplay from './ResponseDisplay';
import { 
  Message, 
  RelationshipStage, 
  PersonalityProfile,
  ConversationMetrics 
} from '../types/ai.types';
import { format, isSameDay, startOfDay } from 'date-fns';

interface ConversationFlowProps {
  messages: Message[];
  personality: PersonalityProfile;
  showAvatar?: boolean;
  showEmotions?: boolean;
  onMemoryClick?: (memoryId: string) => void;
}

interface ConversationDay {
  date: Date;
  messages: Message[];
  messageCount: number;
  emotionalRange: number;
  topics: string[];
}

const ConversationFlow: React.FC<ConversationFlowProps> = ({
  messages,
  personality,
  showAvatar = true,
  showEmotions = true,
  onMemoryClick,
}) => {
  const theme = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [conversationMetrics, setConversationMetrics] = useState<ConversationMetrics | null>(null);
  const [currentRelationshipStage, setCurrentRelationshipStage] = useState<RelationshipStage>('getting_to_know');
  const [showDayDividers, setShowDayDividers] = useState(true);
  const [showMilestoneAlert, setShowMilestoneAlert] = useState(false);
  const [milestoneMessage, setMilestoneMessage] = useState('');

  // Group messages by day
  const messagesByDay = useMemo(() => {
    const grouped: ConversationDay[] = [];
    let currentDay: ConversationDay | null = null;

    messages.forEach(message => {
      const messageDate = new Date(message.timestamp);
      const dayStart = startOfDay(messageDate);

      if (!currentDay || !isSameDay(currentDay.date, messageDate)) {
        if (currentDay) {
          grouped.push(currentDay);
        }
        currentDay = {
          date: dayStart,
          messages: [message],
          messageCount: 1,
          emotionalRange: 0,
          topics: [],
        };
      } else {
        currentDay.messages.push(message);
        currentDay.messageCount++;
      }
    });

    if (currentDay) {
      grouped.push(currentDay);
    }

    // Calculate metrics for each day
    return grouped.map(day => {
      const emotions = day.messages
        .filter(m => m.emotion)
        .map(m => m.emotion!.valence);
      
      const emotionalRange = emotions.length > 0 
        ? Math.max(...emotions) - Math.min(...emotions)
        : 0;

      // Extract topics from message content (simple keyword extraction)
      const topics = Array.from(new Set(
        day.messages
          .map(m => extractTopics(m.content))
          .flat()
      ));

      return {
        ...day,
        emotionalRange,
        topics,
      };
    });
  }, [messages]);

  // Calculate overall conversation metrics
  useEffect(() => {
    if (messages.length === 0) {
      setConversationMetrics(null);
      return;
    }

    const aiMessages = messages.filter(m => m.sender === 'ai');
    const userMessages = messages.filter(m => m.sender === 'user');
    
    const responseTimes = aiMessages
      .map((msg, index) => {
        const userMsg = userMessages[index];
        if (userMsg) {
          return new Date(msg.timestamp).getTime() - new Date(userMsg.timestamp).getTime();
        }
        return 0;
      })
      .filter(time => time > 0);

    const averageResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 0;

    const emotions = messages
      .filter(m => m.emotion)
      .map(m => m.emotion!.valence);
    
    const emotionalRange = emotions.length > 0 
      ? Math.max(...emotions) - Math.min(...emotions)
      : 0;

    const allTopics = Array.from(new Set(
      messages.map(m => extractTopics(m.content)).flat()
    ));

    const topicDiversity = allTopics.length;
    
    // Simple engagement score based on message length and emotion intensity
    const engagementScore = messages.reduce((score, msg) => {
      const lengthScore = Math.min(msg.content.length / 100, 1);
      const emotionScore = msg.emotion ? msg.emotion.intensity : 0.5;
      return score + (lengthScore * 0.5 + emotionScore * 0.5);
    }, 0) / messages.length;

    // Relationship progress based on message count and emotional depth
    const relationshipProgress = Math.min(
      (messages.length / 100) * 50 + (emotionalRange * 25) + (topicDiversity * 2),
      100
    );

    setConversationMetrics({
      messageCount: messages.length,
      averageResponseTime,
      emotionalRange,
      topicDiversity,
      engagementScore,
      relationshipProgress,
    });

    // Update relationship stage based on progress
    if (relationshipProgress > 80) {
      setCurrentRelationshipStage('intimate_partnership');
    } else if (relationshipProgress > 60) {
      setCurrentRelationshipStage('deepening_bond');
    } else if (relationshipProgress > 40) {
      setCurrentRelationshipStage('developing_trust');
    } else if (relationshipProgress > 20) {
      setCurrentRelationshipStage('building_connection');
    }

    // Check for milestones
    checkForConversationMilestones(messages.length, relationshipProgress);
  }, [messages]);

  const extractTopics = (content: string): string[] => {
    // Simple topic extraction based on keywords
    const keywords = [
      'love', 'relationship', 'future', 'dreams', 'work', 'family',
      'travel', 'music', 'movies', 'books', 'food', 'art', 'nature',
      'memories', 'feelings', 'thoughts', 'plans', 'goals', 'hopes'
    ];

    const lowerContent = content.toLowerCase();
    return keywords.filter(keyword => lowerContent.includes(keyword));
  };

  const checkForConversationMilestones = (messageCount: number, progress: number) => {
    let milestone = '';
    
    if (messageCount === 50 && progress > 30) {
      milestone = '🎉 Meaningful Connection! You\'ve shared 50 messages and built real rapport!';
    } else if (messageCount === 100) {
      milestone = '💫 Deep Conversations! 100 messages of growing connection!';
    } else if (progress > 75 && messageCount > 80) {
      milestone = '💕 Intimate Bond! Your relationship has reached a beautiful depth!';
    }

    if (milestone && milestone !== milestoneMessage) {
      setMilestoneMessage(milestone);
      setShowMilestoneAlert(true);
      setTimeout(() => setShowMilestoneAlert(false), 5000);
    }
  };

  const getRelationshipStageColor = (stage: RelationshipStage) => {
    switch (stage) {
      case 'initial_meeting': return theme.palette.grey[500];
      case 'getting_to_know': return theme.palette.info.main;
      case 'building_connection': return theme.palette.primary.main;
      case 'developing_trust': return theme.palette.secondary.main;
      case 'deepening_bond': return theme.palette.warning.main;
      case 'intimate_partnership': return theme.palette.error.main;
      case 'long_term_commitment': return theme.palette.success.main;
      default: return theme.palette.primary.main;
    }
  };

  const getRelationshipStageIcon = (stage: RelationshipStage) => {
    switch (stage) {
      case 'initial_meeting': return <Psychology />;
      case 'getting_to_know': return <AutoAwesome />;
      case 'building_connection': return <TrendingUp />;
      case 'developing_trust': return <Star />;
      case 'deepening_bond': return <FavoriteBorder />;
      case 'intimate_partnership': return <Celebration />;
      case 'long_term_commitment': return <Star />;
      default: return <AutoAwesome />;
    }
  };

  if (messages.length === 0) {
    return (
      <Box 
        sx={{ 
          textAlign: 'center', 
          py: 8,
          color: 'text.secondary',
        }}
      >
        <Psychology sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
        <Typography variant="h6" gutterBottom>
          Start your conversation with {personality.name}
        </Typography>
        <Typography variant="body2">
          Every message builds your connection and creates lasting memories
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Milestone Alert */}
      <Zoom in={showMilestoneAlert}>
        <Alert 
          severity="success" 
          icon={<Celebration />}
          sx={{ mb: 2 }}
          onClose={() => setShowMilestoneAlert(false)}
        >
          {milestoneMessage}
        </Alert>
      </Zoom>

      {/* Conversation Progress */}
      {conversationMetrics && (
        <Paper 
          sx={{ 
            p: 2, 
            mb: 2, 
            bgcolor: alpha(theme.palette.primary.main, 0.05),
          }}
          elevation={1}
        >
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Chip
              icon={getRelationshipStageIcon(currentRelationshipStage)}
              label={currentRelationshipStage.replace(/_/g, ' ')}
              color="primary"
              sx={{ 
                bgcolor: getRelationshipStageColor(currentRelationshipStage),
                color: 'white',
              }}
            />
            
            <Box sx={{ minWidth: 100 }}>
              <Typography variant="caption" color="text.secondary">
                Relationship Progress
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={conversationMetrics.relationshipProgress} 
                sx={{ mt: 0.5 }}
              />
            </Box>
            
            <Typography variant="caption" color="text.secondary">
              {conversationMetrics.messageCount} messages • 
              {conversationMetrics.topicDiversity} topics • 
              {Math.round(conversationMetrics.engagementScore * 100)}% engagement
            </Typography>
          </Stack>
        </Paper>
      )}

      {/* Messages grouped by day */}
      {messagesByDay.map((day, dayIndex) => (
        <Box key={dayIndex}>
          {/* Day Divider */}
          {showDayDividers && (
            <Fade in={true}>
              <Box sx={{ textAlign: 'center', my: 3 }}>
                <Divider>
                  <Chip
                    icon={<Schedule />}
                    label={format(day.date, 'EEEE, MMMM d, yyyy')}
                    size="small"
                    variant="outlined"
                    sx={{ 
                      bgcolor: 'background.paper',
                      px: 2,
                    }}
                  />
                </Divider>
                
                {/* Day Summary */}
                {day.messageCount > 5 && (
                  <Typography 
                    variant="caption" 
                    color="text.secondary"
                    sx={{ 
                      display: 'block', 
                      mt: 1,
                      fontStyle: 'italic',
                    }}
                  >
                    {day.messageCount} messages • 
                    Topics: {day.topics.slice(0, 3).join(', ')}
                    {day.topics.length > 3 && ` +${day.topics.length - 3} more`}
                  </Typography>
                )}
              </Box>
            </Fade>
          )}

          {/* Messages for this day */}
          {day.messages.map((message, messageIndex) => (
            <Fade 
              key={message.id} 
              in={true} 
              timeout={{ enter: 300 + messageIndex * 100 }}
            >
              <div>
                <ResponseDisplay
                  message={message}
                  personality={{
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
                  }}
                  showAvatar={showAvatar}
                  showEmotion={showEmotions}
                  showTimestamp={true}
                  onMemoryClick={onMemoryClick}
                />
              </div>
            </Fade>
          ))}
        </Box>
      ))}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </Box>
  );
};

export default ConversationFlow;