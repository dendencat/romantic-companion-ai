import React, { useMemo, useRef, useEffect, useState } from 'react';
import {
  Box,
  Typography,
  useTheme,
  alpha,
  styled,
  Fade,
  Tooltip,
  IconButton,
  useMediaQuery,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Done as DoneIcon,
  DoneAll as DoneAllIcon,
  Schedule as ScheduleIcon,
  Error as ErrorIcon,
  Favorite as FavoriteIcon,
  Reply as ReplyIcon,
} from '@mui/icons-material';
import { format, isToday, isYesterday, isSameDay } from 'date-fns';
import { FixedSizeList as List } from 'react-window';
import { Message } from '../../store/slices/chatSlice';
import { MessageBubble } from './MessageBubble';
import { useAuth } from '../../hooks/useAuth';

interface MessageListProps {
  messages: Message[];
  userId: string;
  conversationId: string;
  onMessageAction: (action: string, messageId: string) => void;
}

const MessageListContainer = styled(Box)(({ theme }) => ({
  height: '100%',
  overflow: 'hidden',
  position: 'relative',
  padding: theme.spacing(1, 0),
}));

const MessageWrapper = styled(Box)<{ isUser: boolean }>(({ theme, isUser }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.spacing(1),
  padding: theme.spacing(0.5, 2),
  marginBottom: theme.spacing(1),
  justifyContent: isUser ? 'flex-end' : 'flex-start',
  '&:hover .message-actions': {
    opacity: 1,
  },
}));

const MessageContent = styled(Box)<{ isUser: boolean }>(({ theme, isUser }) => ({
  maxWidth: '70%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: isUser ? 'flex-end' : 'flex-start',
  gap: theme.spacing(0.5),
}));

const MessageBubbleContainer = styled(Box)<{ isUser: boolean }>(({ theme, isUser }) => ({
  position: 'relative',
  padding: theme.spacing(1.5, 2),
  borderRadius: theme.spacing(2),
  backgroundColor: isUser
    ? theme.palette.primary.main
    : theme.palette.background.paper,
  color: isUser
    ? theme.palette.primary.contrastText
    : theme.palette.text.primary,
  boxShadow: `0 2px 8px ${alpha(theme.palette.common.black, 0.1)}`,
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  wordBreak: 'break-word',
  '&::before': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    [isUser ? 'right' : 'left']: -8,
    width: 0,
    height: 0,
    borderLeft: isUser ? '8px solid transparent' : 'none',
    borderRight: isUser ? 'none' : '8px solid transparent',
    borderTop: `8px solid ${isUser ? theme.palette.primary.main : theme.palette.background.paper}`,
  },
}));

const MessageActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  opacity: 0,
  transition: 'opacity 0.2s ease-in-out',
  '&.message-actions': {
    // Class for hover targeting
  },
}));

const MessageStatus = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  color: theme.palette.text.secondary,
  fontSize: '0.75rem',
}));

const MessageTime = styled(Typography)(({ theme }) => ({
  fontSize: '0.75rem',
  color: theme.palette.text.secondary,
  marginTop: theme.spacing(0.5),
}));

const DateDivider = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: theme.spacing(2, 0),
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: theme.palette.divider,
    zIndex: 0,
  },
}));

const DateLabel = styled(Typography)(({ theme }) => ({
  backgroundColor: theme.palette.background.default,
  padding: theme.spacing(0.5, 2),
  borderRadius: theme.spacing(1),
  fontSize: '0.75rem',
  color: theme.palette.text.secondary,
  border: `1px solid ${theme.palette.divider}`,
  zIndex: 1,
  position: 'relative',
}));

const EmotionIndicator = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  fontSize: '0.8rem',
  color: theme.palette.text.secondary,
  marginTop: theme.spacing(0.5),
}));

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  userId,
  conversationId,
  onMessageAction,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user } = useAuth();
  const listRef = useRef<List>(null);
  const [hoveredMessage, setHoveredMessage] = useState<string | null>(null);

  // Group messages by date
  const groupedMessages = useMemo(() => {
    const groups: Array<{ date: Date; messages: Message[] }> = [];
    let currentDate: Date | null = null;
    let currentGroup: Message[] = [];

    messages.forEach((message) => {
      const messageDate = new Date(message.timestamp);
      const messageDateOnly = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());

      if (!currentDate || !isSameDay(currentDate, messageDateOnly)) {
        if (currentGroup.length > 0) {
          groups.push({ date: currentDate, messages: currentGroup });
        }
        currentDate = messageDateOnly;
        currentGroup = [message];
      } else {
        currentGroup.push(message);
      }
    });

    if (currentGroup.length > 0 && currentDate) {
      groups.push({ date: currentDate, messages: currentGroup });
    }

    return groups;
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollToItem(groupedMessages.length - 1, 'end');
    }
  }, [groupedMessages.length]);

  // Format date for dividers
  const formatDate = (date: Date) => {
    if (isToday(date)) {
      return 'Today';
    } else if (isYesterday(date)) {
      return 'Yesterday';
    } else {
      return format(date, 'MMM d, yyyy');
    }
  };

  // Format message time
  const formatTime = (timestamp: number) => {
    return format(new Date(timestamp), 'HH:mm');
  };

  // Get message status icon
  const getStatusIcon = (status: Message['status']) => {
    switch (status) {
      case 'sending':
        return <ScheduleIcon sx={{ fontSize: 14 }} />;
      case 'sent':
        return <DoneIcon sx={{ fontSize: 14 }} />;
      case 'delivered':
        return <DoneAllIcon sx={{ fontSize: 14 }} />;
      case 'read':
        return <DoneAllIcon sx={{ fontSize: 14, color: 'primary.main' }} />;
      case 'failed':
        return <ErrorIcon sx={{ fontSize: 14, color: 'error.main' }} />;
      default:
        return null;
    }
  };

  // Get emotion emoji
  const getEmotionEmoji = (emotion: string) => {
    const emotionMap: { [key: string]: string } = {
      joy: '😊',
      love: '❤️',
      excitement: '🎉',
      gratitude: '🙏',
      sadness: '😢',
      anger: '😠',
      fear: '😨',
      surprise: '😲',
      playful: '😄',
      romantic: '💕',
      tender: '🥰',
      passionate: '🔥',
    };
    return emotionMap[emotion] || '';
  };

  // Handle message actions
  const handleMessageAction = (action: string, messageId: string) => {
    onMessageAction(action, messageId);
  };

  // Render individual message
  const renderMessage = (message: Message, index: number) => {
    const isUser = message.sender === 'user';
    const isHovered = hoveredMessage === message.id;

    return (
      <MessageWrapper
        key={message.id}
        isUser={isUser}
        onMouseEnter={() => setHoveredMessage(message.id)}
        onMouseLeave={() => setHoveredMessage(null)}
      >
        <MessageContent isUser={isUser}>
          <MessageBubbleContainer isUser={isUser}>
            <MessageBubble
              message={message}
              isUser={isUser}
              userId={userId}
              conversationId={conversationId}
            />
          </MessageBubbleContainer>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MessageTime>
              {formatTime(message.timestamp)}
            </MessageTime>

            {isUser && (
              <MessageStatus>
                {getStatusIcon(message.status)}
              </MessageStatus>
            )}

            {message.metadata?.emotions && message.metadata.emotions.length > 0 && (
              <EmotionIndicator>
                {message.metadata.emotions.slice(0, 3).map((emotion, i) => (
                  <Tooltip key={i} title={emotion}>
                    <span>{getEmotionEmoji(emotion)}</span>
                  </Tooltip>
                ))}
              </EmotionIndicator>
            )}
          </Box>
        </MessageContent>

        {!isMobile && (
          <Fade in={isHovered}>
            <MessageActions className="message-actions">
              <Tooltip title="Reply">
                <IconButton
                  size="small"
                  onClick={() => handleMessageAction('reply', message.id)}
                >
                  <ReplyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="React">
                <IconButton
                  size="small"
                  onClick={() => handleMessageAction('react', message.id)}
                >
                  <FavoriteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="More">
                <IconButton
                  size="small"
                  onClick={() => handleMessageAction('more', message.id)}
                >
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </MessageActions>
          </Fade>
        )}
      </MessageWrapper>
    );
  };

  // Render message group with date divider
  const renderMessageGroup = ({ date, messages }: { date: Date; messages: Message[] }) => {
    return (
      <Box key={date.toISOString()}>
        <DateDivider>
          <DateLabel>{formatDate(date)}</DateLabel>
        </DateDivider>
        {messages.map((message, index) => renderMessage(message, index))}
      </Box>
    );
  };

  if (messages.length === 0) {
    return (
      <MessageListContainer>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'text.secondary',
            textAlign: 'center',
            p: 4,
          }}
        >
          <Typography variant="h6" sx={{ mb: 1 }}>
            No messages yet
          </Typography>
          <Typography variant="body2">
            Start the conversation by sending a message
          </Typography>
        </Box>
      </MessageListContainer>
    );
  }

  return (
    <MessageListContainer>
      <Box
        sx={{
          height: '100%',
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: 6,
          },
          '&::-webkit-scrollbar-track': {
            background: alpha(theme.palette.divider, 0.1),
          },
          '&::-webkit-scrollbar-thumb': {
            background: alpha(theme.palette.primary.main, 0.3),
            borderRadius: 3,
            '&:hover': {
              background: alpha(theme.palette.primary.main, 0.5),
            },
          },
        }}
      >
        {groupedMessages.map(renderMessageGroup)}
      </Box>
    </MessageListContainer>
  );
};

export default MessageList;