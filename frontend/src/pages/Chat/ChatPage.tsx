import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Paper,
  useTheme,
  useMediaQuery,
  Drawer,
  IconButton,
  Typography,
  Fab,
  Zoom,
  Badge,
  useScrollTrigger,
} from '@mui/material';
import {
  Add as AddIcon,
  Menu as MenuIcon,
  ArrowBack as ArrowBackIcon,
  VideoCall as VideoCallIcon,
  Phone as PhoneIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../../store';
import {
  selectConversations,
  selectActiveConversation,
  selectSocketConnected,
  selectChatError,
  setActiveConversation,
  fetchConversations,
  createConversation,
} from '../../store/slices/chatSlice';
import { useAuth } from '../../hooks/useAuth';
import { websocketService } from '../../services/websocketService';
import { ConversationList } from '../../components/Chat/ConversationList';
import { MessageArea } from '../../components/Chat/MessageArea';
import { NewConversationDialog } from '../../components/Chat/NewConversationDialog';
import { LoadingScreen } from '../../components/Common/LoadingScreen';
import { EmptyState } from '../../components/Common/EmptyState';

const DRAWER_WIDTH = 320;

const ChatPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { conversationId } = useParams<{ conversationId: string }>();
  const dispatch = useAppDispatch();
  
  const { user } = useAuth();
  const conversations = useAppSelector(selectConversations);
  const activeConversation = useAppSelector(selectActiveConversation);
  const isSocketConnected = useAppSelector(selectSocketConnected);
  const chatError = useAppSelector(selectChatError);
  
  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [newConversationOpen, setNewConversationOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 100,
  });

  // Initialize WebSocket connection
  useEffect(() => {
    if (user?.id) {
      websocketService.connect(user.id).catch((error) => {
        console.error('Failed to connect to WebSocket:', error);
      });
    }

    return () => {
      websocketService.disconnect();
    };
  }, [user?.id]);

  // Fetch conversations on component mount
  useEffect(() => {
    const loadConversations = async () => {
      try {
        setIsLoading(true);
        await dispatch(fetchConversations()).unwrap();
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadConversations();
  }, [dispatch]);

  // Set active conversation from URL
  useEffect(() => {
    if (conversationId && conversationId !== activeConversation) {
      dispatch(setActiveConversation(conversationId));
      websocketService.joinConversation(conversationId);
    }
  }, [conversationId, activeConversation, dispatch]);

  // Handle conversation selection
  const handleConversationSelect = useCallback((convId: string) => {
    navigate(`/chat/${convId}`);
    if (isMobile) {
      setDrawerOpen(false);
    }
  }, [navigate, isMobile]);

  // Handle new conversation
  const handleNewConversation = useCallback(async (data: { title: string; type: string }) => {
    try {
      const result = await dispatch(createConversation(data)).unwrap();
      navigate(`/chat/${result.conversation.id}`);
      setNewConversationOpen(false);
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  }, [dispatch, navigate]);

  // Handle drawer toggle
  const handleDrawerToggle = useCallback(() => {
    setDrawerOpen(!drawerOpen);
  }, [drawerOpen]);

  // Handle back to conversations (mobile)
  const handleBackToConversations = useCallback(() => {
    navigate('/chat');
    setDrawerOpen(true);
  }, [navigate]);

  // Render loading state
  if (isLoading) {
    return <LoadingScreen message="Loading conversations..." />;
  }

  // Render empty state for no conversations
  if (conversations.length === 0) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <EmptyState
          title="Start Your First Conversation"
          subtitle="Create a new conversation to begin chatting with your AI companion"
          icon={<AddIcon sx={{ fontSize: 64 }} />}
          action={
            <Fab
              color="primary"
              size="large"
              onClick={() => setNewConversationOpen(true)}
              sx={{
                background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
              }}
            >
              <AddIcon />
            </Fab>
          }
        />
        <NewConversationDialog
          open={newConversationOpen}
          onClose={() => setNewConversationOpen(false)}
          onSubmit={handleNewConversation}
        />
      </Box>
    );
  }

  // Conversation list content
  const conversationListContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: `1px solid ${theme.palette.divider}`,
          background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.secondary.light} 100%)`,
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Conversations
          </Typography>
          <Badge
            color="success"
            variant="dot"
            invisible={!isSocketConnected}
          >
            <IconButton
              color="inherit"
              size="small"
              onClick={() => setNewConversationOpen(true)}
            >
              <AddIcon />
            </IconButton>
          </Badge>
        </Box>
      </Box>

      {/* Conversation List */}
      <ConversationList
        conversations={conversations}
        activeConversation={activeConversation}
        onConversationSelect={handleConversationSelect}
        isConnected={isSocketConnected}
      />
    </Box>
  );

  // Message area content
  const messageAreaContent = activeConversation ? (
    <MessageArea
      conversationId={activeConversation}
      onBack={isMobile ? handleBackToConversations : undefined}
    />
  ) : (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: theme.palette.background.default,
      }}
    >
      <EmptyState
        title="Select a Conversation"
        subtitle="Choose a conversation from the list to start chatting"
        icon={<MessageIcon sx={{ fontSize: 64, color: theme.palette.text.disabled }} />}
      />
    </Box>
  );

  return (
    <Box sx={{ height: '100vh', display: 'flex', overflow: 'hidden' }}>
      {/* Conversation List Drawer */}
      <Drawer
        variant={isMobile ? 'temporary' : 'permanent'}
        open={drawerOpen}
        onClose={handleDrawerToggle}
        sx={{
          width: drawerOpen ? DRAWER_WIDTH : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            position: 'relative',
            height: '100%',
            border: 'none',
            borderRight: `1px solid ${theme.palette.divider}`,
          },
        }}
        ModalProps={{
          keepMounted: true,
        }}
      >
        {conversationListContent}
      </Drawer>

      {/* Main Content Area */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Mobile Header */}
        {isMobile && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              p: 1,
              borderBottom: `1px solid ${theme.palette.divider}`,
              bgcolor: theme.palette.background.paper,
            }}
          >
            {activeConversation ? (
              <>
                <IconButton onClick={handleBackToConversations}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="h6" sx={{ flexGrow: 1, ml: 1 }}>
                  {conversations.find(c => c.id === activeConversation)?.title || 'Chat'}
                </Typography>
                <IconButton>
                  <PhoneIcon />
                </IconButton>
                <IconButton>
                  <VideoCallIcon />
                </IconButton>
                <IconButton>
                  <MoreVertIcon />
                </IconButton>
              </>
            ) : (
              <>
                <IconButton onClick={handleDrawerToggle}>
                  <MenuIcon />
                </IconButton>
                <Typography variant="h6" sx={{ flexGrow: 1, ml: 1 }}>
                  Chat
                </Typography>
              </>
            )}
          </Box>
        )}

        {/* Message Area */}
        <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
          {messageAreaContent}
        </Box>
      </Box>

      {/* Floating Action Button for New Conversation */}
      <Zoom in={!activeConversation && !isMobile}>
        <Fab
          color="primary"
          size="large"
          onClick={() => setNewConversationOpen(true)}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
            '&:hover': {
              background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
            },
          }}
        >
          <AddIcon />
        </Fab>
      </Zoom>

      {/* New Conversation Dialog */}
      <NewConversationDialog
        open={newConversationOpen}
        onClose={() => setNewConversationOpen(false)}
        onSubmit={handleNewConversation}
      />
    </Box>
  );
};

// Message icon component
const MessageIcon: React.FC<{ sx?: any }> = ({ sx }) => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style={sx}>
    <path
      d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"
      fill="currentColor"
    />
  </svg>
);

export default ChatPage;