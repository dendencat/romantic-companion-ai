import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Typography,
  TextField,
  InputAdornment,
  Badge,
  Chip,
  Menu,
  MenuItem,
  IconButton,
  Divider,
  useTheme,
  alpha,
  styled,
} from '@mui/material';
import {
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Favorite as FavoriteIcon,
  Delete as DeleteIcon,
  Archive as ArchiveIcon,
  Edit as EditIcon,
  VolumeOff as MuteIcon,
  Circle as CircleIcon,
  Heart,
  SmartToy,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { Conversation } from '../../store/slices/chatSlice';
import { useAppDispatch } from '../../store';
import { updateConversationSettings } from '../../store/slices/chatSlice';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversation: string | null;
  onConversationSelect: (conversationId: string) => void;
  isConnected: boolean;
}

const StyledListItem = styled(ListItem)(({ theme }) => ({
  padding: 0,
  '&:not(:last-child)': {
    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  },
}));

const StyledListItemButton = styled(ListItemButton)(({ theme }) => ({
  padding: theme.spacing(1.5),
  borderRadius: theme.spacing(1),
  margin: theme.spacing(0.5),
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    transform: 'translateX(4px)',
  },
  '&.Mui-selected': {
    backgroundColor: alpha(theme.palette.primary.main, 0.12),
    borderLeft: `4px solid ${theme.palette.primary.main}`,
    '&:hover': {
      backgroundColor: alpha(theme.palette.primary.main, 0.16),
    },
  },
}));

const ConversationAvatar = styled(Avatar)(({ theme }) => ({
  width: 48,
  height: 48,
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  '& .MuiSvgIcon-root': {
    fontSize: '1.5rem',
  },
}));

const MessagePreview = styled(Typography)(({ theme }) => ({
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  fontSize: '0.875rem',
  lineHeight: 1.4,
  color: theme.palette.text.secondary,
}));

const ConversationMeta = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginTop: theme.spacing(0.5),
  gap: theme.spacing(1),
}));

const TimeStamp = styled(Typography)(({ theme }) => ({
  fontSize: '0.75rem',
  color: theme.palette.text.disabled,
  flexShrink: 0,
}));

const StatusIndicator = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
}));

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  activeConversation,
  onConversationSelect,
  isConnected,
}) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);

  // Filter conversations based on search query
  const filteredConversations = useMemo(() => {
    if (!searchQuery) return conversations;
    
    const query = searchQuery.toLowerCase();
    return conversations.filter(
      (conversation) =>
        conversation.title.toLowerCase().includes(query) ||
        conversation.lastMessage?.content.toLowerCase().includes(query)
    );
  }, [conversations, searchQuery]);

  // Sort conversations by last activity
  const sortedConversations = useMemo(() => {
    return [...filteredConversations].sort((a, b) => b.lastActivity - a.lastActivity);
  }, [filteredConversations]);

  // Handle conversation context menu
  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, conversationId: string) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
    setSelectedConversation(conversationId);
  }, []);

  const handleMenuClose = useCallback(() => {
    setMenuAnchor(null);
    setSelectedConversation(null);
  }, []);

  // Handle conversation actions
  const handleMuteConversation = useCallback((conversationId: string) => {
    dispatch(updateConversationSettings({
      conversationId,
      settings: { notificationsEnabled: false },
    }));
    handleMenuClose();
  }, [dispatch, handleMenuClose]);

  const handleArchiveConversation = useCallback((conversationId: string) => {
    // TODO: Implement archive functionality
    console.log('Archive conversation:', conversationId);
    handleMenuClose();
  }, [handleMenuClose]);

  const handleDeleteConversation = useCallback((conversationId: string) => {
    // TODO: Implement delete functionality
    console.log('Delete conversation:', conversationId);
    handleMenuClose();
  }, [handleMenuClose]);

  // Get conversation type icon
  const getConversationIcon = useCallback((conversation: Conversation) => {
    switch (conversation.type) {
      case 'romantic':
        return <Heart />;
      case 'casual':
        return <SmartToy />;
      case 'support':
        return <FavoriteIcon />;
      default:
        return <SmartToy />;
    }
  }, []);

  // Get conversation type color
  const getConversationTypeColor = useCallback((type: string) => {
    switch (type) {
      case 'romantic':
        return theme.palette.error.main;
      case 'casual':
        return theme.palette.primary.main;
      case 'support':
        return theme.palette.warning.main;
      default:
        return theme.palette.primary.main;
    }
  }, [theme]);

  // Format last message time
  const formatLastMessageTime = useCallback((timestamp: number) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return 'Unknown';
    }
  }, []);

  // Get message preview
  const getMessagePreview = useCallback((conversation: Conversation) => {
    if (!conversation.lastMessage) {
      return 'No messages yet';
    }

    const { content, type, sender } = conversation.lastMessage;
    const prefix = sender === 'user' ? 'You: ' : '';

    switch (type) {
      case 'text':
        return `${prefix}${content}`;
      case 'image':
        return `${prefix}📷 Image`;
      case 'audio':
        return `${prefix}🎵 Voice message`;
      case 'video':
        return `${prefix}🎥 Video`;
      case 'file':
        return `${prefix}📎 File`;
      default:
        return `${prefix}${content}`;
    }
  }, []);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Search Bar */}
      <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              backgroundColor: alpha(theme.palette.background.default, 0.5),
            },
          }}
        />
      </Box>

      {/* Connection Status */}
      <Box sx={{ px: 2, py: 1 }}>
        <StatusIndicator>
          <CircleIcon
            sx={{
              fontSize: 8,
              color: isConnected ? theme.palette.success.main : theme.palette.error.main,
            }}
          />
          <Typography variant="caption" color="text.secondary">
            {isConnected ? 'Connected' : 'Disconnected'}
          </Typography>
        </StatusIndicator>
      </Box>

      {/* Conversations List */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {sortedConversations.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {sortedConversations.map((conversation) => (
              <StyledListItem key={conversation.id} disablePadding>
                <StyledListItemButton
                  selected={conversation.id === activeConversation}
                  onClick={() => onConversationSelect(conversation.id)}
                >
                  <ListItemAvatar>
                    <ConversationAvatar>
                      {getConversationIcon(conversation)}
                    </ConversationAvatar>
                  </ListItemAvatar>
                  
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: conversation.unreadCount > 0 ? 600 : 400,
                            flexGrow: 1,
                          }}
                        >
                          {conversation.title}
                        </Typography>
                        <Chip
                          label={conversation.type}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.7rem',
                            backgroundColor: alpha(getConversationTypeColor(conversation.type), 0.1),
                            color: getConversationTypeColor(conversation.type),
                            '& .MuiChip-label': {
                              px: 1,
                            },
                          }}
                        />
                      </Box>
                    }
                    secondary={
                      <Box>
                        <MessagePreview>
                          {getMessagePreview(conversation)}
                        </MessagePreview>
                        <ConversationMeta>
                          <TimeStamp>
                            {conversation.lastMessage
                              ? formatLastMessageTime(conversation.lastMessage.timestamp)
                              : 'New conversation'
                            }
                          </TimeStamp>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            {conversation.isTyping && (
                              <Typography variant="caption" color="primary">
                                Typing...
                              </Typography>
                            )}
                            {conversation.unreadCount > 0 && (
                              <Badge
                                badgeContent={conversation.unreadCount}
                                color="primary"
                                max={99}
                                sx={{
                                  '& .MuiBadge-badge': {
                                    fontSize: '0.7rem',
                                    height: 18,
                                    minWidth: 18,
                                  },
                                }}
                              />
                            )}
                            {!conversation.settings.notificationsEnabled && (
                              <MuteIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                            )}
                          </Box>
                        </ConversationMeta>
                      </Box>
                    }
                  />
                  
                  <IconButton
                    size="small"
                    onClick={(e) => handleMenuOpen(e, conversation.id)}
                    sx={{ ml: 1 }}
                  >
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </StyledListItemButton>
              </StyledListItem>
            ))}
          </List>
        )}
      </Box>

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
        <MenuItem onClick={() => handleMuteConversation(selectedConversation!)}>
          <MuteIcon sx={{ mr: 1 }} />
          Mute notifications
        </MenuItem>
        <MenuItem onClick={() => console.log('Edit conversation')}>
          <EditIcon sx={{ mr: 1 }} />
          Edit conversation
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleArchiveConversation(selectedConversation!)}>
          <ArchiveIcon sx={{ mr: 1 }} />
          Archive
        </MenuItem>
        <MenuItem 
          onClick={() => handleDeleteConversation(selectedConversation!)}
          sx={{ color: 'error.main' }}
        >
          <DeleteIcon sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ConversationList;