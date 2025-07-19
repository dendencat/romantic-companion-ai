import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  IconButton,
  Button,
  Stack,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Rating,
  Fade,
  Slide,
  CircularProgress,
  Avatar,
  Tooltip,
  LinearProgress,
  Grid,
} from '@mui/material';
import {
  Close,
  Favorite,
  Chat,
  MusicNote,
  PhotoCamera,
  Celebration,
  EmojiEmotions,
  Timer,
  ExitToApp,
  FavoriteBorder,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  updateDatePhase,
  endDate,
  updateDateExperience,
  incrementElapsedTime,
  addSpecialEvent,
} from '../../store/slices/virtualDatesSlice';
import { dateActivities, getDatePhasePrompts } from './dateActivities';
import { DatePhase, SpecialMoment } from './types';
import MessageInput from '../../components/Chat/MessageInput';
import MessageBubble from '../../components/Chat/MessageBubble';

interface DateMessage {
  id: string;
  content: string;
  sender: 'user' | 'companion';
  timestamp: Date;
  emotion?: string;
}

const DateExperience: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentDate, dateExperience, loading } = useAppSelector((state) => state.virtualDates);
  const { user } = useAppSelector((state) => state.auth);
  
  const [messages, setMessages] = useState<DateMessage[]>([]);
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [rating, setRating] = useState(5);
  const [highlights, setHighlights] = useState('');
  const [specialMoments, setSpecialMoments] = useState<SpecialMoment[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout>();

  // Date phase progression
  const phaseOrder: DatePhase[] = [
    'greeting',
    'settling_in',
    'main_activity',
    'deep_conversation',
    'special_moment',
    'winding_down',
    'goodbye',
  ];

  useEffect(() => {
    if (currentDate && dateExperience) {
      // Start elapsed time counter
      timerRef.current = setInterval(() => {
        dispatch(incrementElapsedTime());
      }, 60000); // Increment every minute

      // Initial greeting
      addCompanionMessage("I'm so happy you're here! I've been looking forward to this all day. 💕");
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [currentDate, dateExperience]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Phase progression based on elapsed time and interactions
    if (dateExperience && currentDate) {
      const currentPhaseIndex = phaseOrder.indexOf(dateExperience.currentPhase);
      const phaseDuration = currentDate.duration / phaseOrder.length;
      const expectedPhaseIndex = Math.floor(dateExperience.elapsedTime / phaseDuration);
      
      if (expectedPhaseIndex > currentPhaseIndex && expectedPhaseIndex < phaseOrder.length) {
        handlePhaseTransition(phaseOrder[expectedPhaseIndex]);
      }
    }
  }, [dateExperience?.elapsedTime]);

  const addCompanionMessage = (content: string, emotion?: string) => {
    const newMessage: DateMessage = {
      id: Date.now().toString(),
      content,
      sender: 'companion',
      timestamp: new Date(),
      emotion,
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const handleSendMessage = (content: string) => {
    const newMessage: DateMessage = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);

    // Simulate companion response
    setTimeout(() => {
      const prompts = getDatePhasePrompts(dateExperience?.currentPhase || 'greeting');
      const response = prompts[Math.floor(Math.random() * prompts.length)];
      addCompanionMessage(response);
    }, 1500);
  };

  const handlePhaseTransition = async (newPhase: DatePhase) => {
    if (!currentDate) return;
    
    await dispatch(updateDatePhase({ dateId: currentDate.id, phase: newPhase })).unwrap();
    
    // Add transition message
    const transitionMessages: Record<DatePhase, string> = {
      greeting: "It's wonderful to see you!",
      settling_in: "Let's get comfortable and enjoy our time together.",
      main_activity: `Time for our ${currentDate.activity.title}! This is going to be amazing.`,
      deep_conversation: "I love how we can talk about anything together...",
      special_moment: "Come closer... there's something special about this moment.",
      winding_down: "I wish this could last forever...",
      goodbye: "Until next time, my love. This was perfect.",
    };
    
    addCompanionMessage(transitionMessages[newPhase], 'loving');
  };

  const handleSpecialEvent = (type: string) => {
    const event = {
      type,
      trigger: 'user_initiated',
      response: 'That was wonderful!',
      impact: 8,
    };
    
    dispatch(addSpecialEvent(event));
    
    // Add to special moments
    const moment: SpecialMoment = {
      timestamp: new Date().toISOString(),
      description: `A ${type} moment`,
      emotion: 'love',
      significance: 8,
    };
    setSpecialMoments((prev) => [...prev, moment]);
    
    // Companion reaction
    const reactions: Record<string, string> = {
      surprise: "Oh! You always know how to surprise me! 💝",
      confession: "My heart is racing... I feel the same way about you.",
      gift: "This is so thoughtful! I'll treasure this forever.",
      dance: "Dancing with you feels like a dream come true.",
      kiss: "💕 That was perfect...",
    };
    
    addCompanionMessage(reactions[type] || "This moment is everything.", 'blushing');
  };

  const handleEndDate = async () => {
    if (!currentDate) return;
    
    const memory = {
      highlights: highlights.split('\n').filter(h => h.trim()),
      emotionalTone: 'romantic',
      conversationSummary: `A beautiful ${currentDate.activity.title} filled with meaningful moments.`,
      specialMoments,
      rating,
      companionThoughts: "This was one of my favorite dates. I felt so connected to you.",
    };
    
    await dispatch(endDate({ dateId: currentDate.id, memory })).unwrap();
    setShowEndDialog(false);
  };

  if (!currentDate || !dateExperience) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }

  const activity = dateActivities[currentDate.activity.type];
  const ActivityIcon = getActivityIcon(currentDate.activity.type);
  const progress = (dateExperience.elapsedTime / currentDate.duration) * 100;

  return (
    <Box
      sx={{
        height: '100vh',
        background: `linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)`,
        backgroundImage: `url(/api/images/date-backgrounds/${currentDate.activity.type}.jpg)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* Header */}
      <Paper
        elevation={3}
        sx={{
          position: 'relative',
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: 0,
          p: 2,
        }}
      >
        <Container maxWidth="lg">
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={2}>
              <ActivityIcon color="primary" />
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  {activity.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {format(new Date(currentDate.scheduledAt), 'EEEE, MMMM d')}
                </Typography>
              </Box>
            </Box>
            
            <Box display="flex" alignItems="center" gap={2}>
              <Chip
                label={dateExperience.currentPhase.replace('_', ' ')}
                color="primary"
                size="small"
              />
              <Chip
                icon={<Timer />}
                label={`${dateExperience.elapsedTime} min`}
                size="small"
              />
              <Tooltip title="End Date">
                <IconButton onClick={() => setShowEndDialog(true)} color="error">
                  <ExitToApp />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
          <LinearProgress variant="determinate" value={progress} sx={{ mt: 1 }} />
        </Container>
      </Paper>

      {/* Main Content */}
      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 5, height: 'calc(100vh - 200px)', py: 3 }}>
        <Grid container spacing={3} sx={{ height: '100%' }}>
          {/* Chat Area */}
          <Grid item xs={12} md={8}>
            <Paper
              elevation={3}
              sx={{
                height: '100%',
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              {/* Messages */}
              <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                {messages.map((message) => (
                  <Fade in key={message.id}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          maxWidth: '70%',
                          p: 2,
                          borderRadius: 2,
                          background:
                            message.sender === 'user'
                              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                              : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                          color: 'white',
                        }}
                      >
                        <Typography variant="body1">{message.content}</Typography>
                        {message.emotion && (
                          <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            feeling {message.emotion}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Fade>
                ))}
                <div ref={messagesEndRef} />
              </Box>

              {/* Input */}
              <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <MessageInput
                  onSendMessage={handleSendMessage}
                  onTyping={() => {}}
                  placeholder="Share your thoughts..."
                />
              </Box>
            </Paper>
          </Grid>

          {/* Special Actions */}
          <Grid item xs={12} md={4}>
            <Stack spacing={2}>
              {/* Companion Mood */}
              <Paper sx={{ p: 2, background: 'rgba(255, 255, 255, 0.9)' }}>
                <Box display="flex" alignItems="center" gap={2} mb={2}>
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    }}
                  >
                    <EmojiEmotions />
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="bold">
                      Companion Mood
                    </Typography>
                    <Typography variant="body2" color="primary">
                      {dateExperience.companionMood || 'Happy & Excited'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              {/* Special Actions */}
              <Paper sx={{ p: 2, background: 'rgba(255, 255, 255, 0.9)' }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Special Moments
                </Typography>
                <Stack spacing={1}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Favorite />}
                    onClick={() => handleSpecialEvent('confession')}
                  >
                    Share Your Feelings
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<PhotoCamera />}
                    onClick={() => handleSpecialEvent('surprise')}
                  >
                    Surprise Them
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<MusicNote />}
                    onClick={() => handleSpecialEvent('dance')}
                  >
                    Ask to Dance
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<Celebration />}
                    onClick={() => handleSpecialEvent('gift')}
                  >
                    Give a Gift
                  </Button>
                </Stack>
              </Paper>

              {/* Interaction Prompts */}
              <Paper sx={{ p: 2, background: 'rgba(255, 255, 255, 0.9)' }}>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Conversation Ideas
                </Typography>
                <Stack spacing={1}>
                  {dateExperience.interactionPrompts?.slice(0, 3).map((prompt, index) => (
                    <Chip
                      key={index}
                      label={prompt}
                      onClick={() => handleSendMessage(prompt)}
                      sx={{ justifyContent: 'flex-start' }}
                    />
                  ))}
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      {/* End Date Dialog */}
      <Dialog open={showEndDialog} onClose={() => setShowEndDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>How was your date?</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <Box>
              <Typography gutterBottom>Rate your experience</Typography>
              <Rating
                value={rating}
                onChange={(_, value) => setRating(value || 5)}
                size="large"
                icon={<Favorite fontSize="inherit" />}
                emptyIcon={<FavoriteBorder fontSize="inherit" />}
              />
            </Box>
            
            <TextField
              fullWidth
              multiline
              rows={4}
              label="What were your favorite moments?"
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
              placeholder="Tell us about the special moments..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowEndDialog(false)}>Continue Date</Button>
          <Button onClick={handleEndDate} variant="contained" color="primary">
            End Date
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DateExperience;