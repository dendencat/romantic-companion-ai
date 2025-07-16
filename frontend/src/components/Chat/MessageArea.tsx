import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  useTheme,
  alpha,
  styled,
  Fade,
  Toolbar,
  Chip,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Phone as PhoneIcon,
  VideoCall as VideoCallIcon,
  MoreVert as MoreVertIcon,
  Info as InfoIcon,
  Search as SearchIcon,
  Block as BlockIcon,
  Report as ReportIcon,
  Heart,
  SmartToy,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../store';
import {
  selectMessages,
  selectConversations,
  selectTypingIndicators,
  selectSocketConnected,
  fetchMessages,
  markMessagesAsRead,
} from '../../store/slices/chatSlice';
import { useAuth } from '../../hooks/useAuth';
import { websocketService } from '../../services/websocketService';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';
import { LoadingScreen } from '../Common/LoadingScreen';
import { EmptyState } from '../Common/EmptyState';

interface MessageAreaProps {
  conversationId: string;
  onBack?: () => void;
}

const MessageAreaContainer = styled(Box)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  backgroundColor: theme.palette.background.default,
  position: 'relative',
}));

const ConversationHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1, 2),
  borderBottom: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  minHeight: 64,
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
    pointerEvents: 'none',
  },
}));

const ConversationInfo = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexGrow: 1,
  gap: theme.spacing(1.5),
  position: 'relative',
  zIndex: 1,
}));

const ConversationAvatar = styled(Avatar)(({ theme }) => ({
  width: 40,
  height: 40,
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  '& .MuiSvgIcon-root': {
    fontSize: '1.2rem',
  },
}));

const MessagesContainer = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  overflow: 'hidden',
  position: 'relative',
  backgroundColor: theme.palette.background.default,
}));

const MessageInputContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1, 2, 2),
  borderTop: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
    pointerEvents: 'none',
  },
}));

const ConnectionStatus = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  color: theme.palette.text.secondary,
  fontSize: '0.75rem',
}));

export const MessageArea: React.FC<MessageAreaProps> = ({
  conversationId,
  onBack,
}) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  
  const conversation = useAppSelector(selectConversations).find(c => c.id === conversationId);
  const messages = useAppSelector(selectMessages)(conversationId);
  const typingIndicators = useAppSelector(selectTypingIndicators).filter(t => t.conversationId === conversationId);
  const isConnected = useAppSelector(selectSocketConnected);
  
  const [isLoading, setIsLoading] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageContainerRef = useRef<HTMLDivElement>(null);

  // Fetch messages when conversation changes
  useEffect(() => {
    if (conversationId && !hasInitialized) {
      const loadMessages = async () => {
        try {
          setIsLoading(true);
          await dispatch(fetchMessages({ conversationId })).unwrap();
          setHasInitialized(true);
        } catch (error) {
          console.error('Failed to fetch messages:', error);
        } finally {
          setIsLoading(false);
        }
      };

      loadMessages();
    }
  }, [conversationId, dispatch, hasInitialized]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Mark messages as read when conversation is active
  useEffect(() => {
    if (conversationId && messages.length > 0) {
      const unreadMessages = messages.filter(m => m.sender === 'ai' && m.status !== 'read');
      if (unreadMessages.length > 0) {
        unreadMessages.forEach(message => {
          websocketService.markMessageAsRead(conversationId, message.id);
        });
        
        dispatch(markMessagesAsRead({
          conversationId,
          messageIds: unreadMessages.map(m => m.id),
        }));
      }
    }
  }, [conversationId, messages, dispatch]);

  // Handle message sending
  const handleSendMessage = useCallback(async (content: string, type: 'text' | 'audio' | 'image' | 'file' = 'text') => {
    if (!content.trim() || !conversationId) return;

    const messageData = {
      conversationId,
      content: content.trim(),
      type,
      sender: 'user' as const,
    };

    websocketService.sendMessage(messageData);
  }, [conversationId]);

  // Handle typing indicators
  const handleTyping = useCallback((isTyping: boolean) => {
    if (conversationId && user?.id) {
      websocketService.sendTyping(conversationId, isTyping);
    }
  }, [conversationId, user?.id]);

  // Handle menu actions
  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  }, []);

  const handleMenuClose = useCallback(() => {
    setMenuAnchor(null);
  }, []);

  // Get conversation type icon
  const getConversationIcon = useCallback(() => {
    if (!conversation) return <SmartToy />;
    
    switch (conversation.type) {
      case 'romantic':
        return <Heart />;
      case 'casual':
        return <SmartToy />;
      case 'support':
        return <InfoIcon />;
      default:
        return <SmartToy />;
    }
  }, [conversation]);

  // Get conversation type color
  const getConversationTypeColor = useCallback(() => {
    if (!conversation) return theme.palette.primary.main;
    
    switch (conversation.type) {
      case 'romantic':
        return theme.palette.error.main;
      case 'casual':
        return theme.palette.primary.main;
      case 'support':
        return theme.palette.warning.main;
      default:
        return theme.palette.primary.main;
    }
  }, [conversation, theme]);

  // Show loading state
  if (isLoading) {
    return (
      <MessageAreaContainer>
        <LoadingScreen 
          message="Loading messages..." 
          fullscreen={false}
          showLogo={false}
        />
      </MessageAreaContainer>
    );
  }

  // Show error state if no conversation
  if (!conversation) {
    return (
      <MessageAreaContainer>
        <EmptyState
          title="Conversation Not Found"
          subtitle="This conversation may have been deleted or moved"
          icon={<InfoIcon sx={{ fontSize: 64 }} />}
        />
      </MessageAreaContainer>
    );
  }

  return (
    <MessageAreaContainer>
      {/* Conversation Header */}
      <ConversationHeader>
        {onBack && (
          <IconButton onClick={onBack} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
        )}
        
        <ConversationInfo>
          <ConversationAvatar>
            {getConversationIcon()}
          </ConversationAvatar>
          
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
              {conversation.title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
              <Chip
                label={conversation.type}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.7rem',
                  backgroundColor: alpha(getConversationTypeColor(), 0.1),
                  color: getConversationTypeColor(),
                  '& .MuiChip-label': { px: 1 },
                }}
              />
              <ConnectionStatus>
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: isConnected ? 'success.main' : 'error.main',
                  }}
                />
                {isConnected ? 'Online' : 'Offline'}
              </ConnectionStatus>
            </Box>
          </Box>
        </ConversationInfo>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, position: 'relative', zIndex: 1 }}>
          <IconButton color="primary">
            <SearchIcon />
          </IconButton>
          <IconButton color="primary">
            <PhoneIcon />
          </IconButton>
          <IconButton color="primary">
            <VideoCallIcon />
          </IconButton>
          <IconButton color="primary" onClick={handleMenuOpen}>
            <MoreVertIcon />
          </IconButton>
        </Box>
      </ConversationHeader>

      {/* Messages Container */}
      <MessagesContainer ref={messageContainerRef}>
        {messages.length === 0 ? (
          <EmptyState
            title="Start the Conversation"
            subtitle="Send a message to begin chatting with your AI companion"
            icon={getConversationIcon()}
          />
        ) : (
          <MessageList
            messages={messages}
            userId={user?.id || ''}
            conversationId={conversationId}
            onMessageAction={(action, messageId) => {
              console.log('Message action:', action, messageId);
            }}
          />
        )}
        
        {/* Typing Indicators */}
        {typingIndicators.length > 0 && (
          <Fade in timeout={300}>
            <Box sx={{ px: 2, py: 1 }}>
              <TypingIndicator indicators={typingIndicators} />
            </Box>
          </Fade>
        )}
        
        {/* Auto-scroll anchor */}
        <div ref={messagesEndRef} />
      </MessagesContainer>

      {/* Message Input */}
      <MessageInputContainer>
        <MessageInput
          onSendMessage={handleSendMessage}
          onTyping={handleTyping}
          disabled={!isConnected}
          placeholder={
            isConnected 
              ? "Type a message..." 
              : "Reconnecting..."
          }
        />
      </MessageInputContainer>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleMenuClose}>
          <SearchIcon sx={{ mr: 1 }} />
          Search in conversation
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <InfoIcon sx={{ mr: 1 }} />
          Conversation info
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleMenuClose}>
          <BlockIcon sx={{ mr: 1 }} />
          Block conversation
        </MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <ReportIcon sx={{ mr: 1 }} />
          Report conversation
        </MenuItem>
      </Menu>
    </MessageAreaContainer>
  );
};

export default MessageArea;