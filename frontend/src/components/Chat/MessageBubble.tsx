import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  useTheme,
  alpha,
  styled,
  Chip,
  Link,
  LinearProgress,
  Card,
  CardMedia,
  CardContent,
  Dialog,
  DialogContent,
  Paper,
  Tooltip,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Download as DownloadIcon,
  InsertDriveFile as FileIcon,
  Image as ImageIcon,
  Audiotrack as AudioIcon,
  VideoLibrary as VideoIcon,
  LocationOn as LocationIcon,
  EmojiEmotions as EmojiIcon,
  Close as CloseIcon,
  ZoomIn as ZoomInIcon,
  GetApp as GetAppIcon,
} from '@mui/icons-material';
import { Message } from '../../store/slices/chatSlice';
import { formatBytes, formatDuration } from '../../utils/formatters';

interface MessageBubbleProps {
  message: Message;
  isUser: boolean;
  userId: string;
  conversationId: string;
}

const MessageText = styled(Typography)<{ isUser: boolean }>(({ theme, isUser }) => ({
  fontSize: '0.95rem',
  lineHeight: 1.4,
  color: isUser ? theme.palette.primary.contrastText : theme.palette.text.primary,
  wordBreak: 'break-word',
  '& a': {
    color: isUser ? theme.palette.primary.contrastText : theme.palette.primary.main,
    textDecoration: 'underline',
  },
}));

const MediaContainer = styled(Box)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  overflow: 'hidden',
  maxWidth: '100%',
  position: 'relative',
}));

const AudioContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(1),
  borderRadius: theme.spacing(1),
  backgroundColor: alpha(theme.palette.background.default, 0.1),
  minWidth: 200,
}));

const FileContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(1.5),
  borderRadius: theme.spacing(1),
  backgroundColor: alpha(theme.palette.background.default, 0.1),
  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
  cursor: 'pointer',
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    backgroundColor: alpha(theme.palette.background.default, 0.2),
  },
}));

const ImageOverlay = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 100%)',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'flex-end',
  padding: theme.spacing(1),
  opacity: 0,
  transition: 'opacity 0.2s ease-in-out',
}));

const StyledCard = styled(Card)(({ theme }) => ({
  maxWidth: 300,
  '&:hover .image-overlay': {
    opacity: 1,
  },
}));

const LocationContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  padding: theme.spacing(1),
  borderRadius: theme.spacing(1),
  backgroundColor: alpha(theme.palette.background.default, 0.1),
  minWidth: 200,
}));

const EmojiContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  marginTop: theme.spacing(0.5),
}));

const ReactionButton = styled(IconButton)(({ theme }) => ({
  padding: theme.spacing(0.25),
  fontSize: '0.75rem',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.1),
  },
}));

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isUser,
  userId,
  conversationId,
}) => {
  const theme = useTheme();
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);

  // Handle audio playback
  const handleAudioPlay = useCallback(() => {
    if (message.type === 'audio') {
      setIsPlaying(!isPlaying);
      // TODO: Implement actual audio playback
    }
  }, [message.type, isPlaying]);

  // Handle file download
  const handleFileDownload = useCallback(() => {
    if (message.metadata?.attachments?.[0]) {
      const attachment = message.metadata.attachments[0];
      const link = document.createElement('a');
      link.href = attachment.url;
      link.download = attachment.name;
      link.click();
    }
  }, [message.metadata?.attachments]);

  // Handle image zoom
  const handleImageZoom = useCallback(() => {
    setImageDialogOpen(true);
  }, []);

  // Auto-link URLs in text
  const linkifyText = useCallback((text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  }, []);

  // Render text message
  const renderTextMessage = () => {
    return (
      <MessageText isUser={isUser}>
        <span dangerouslySetInnerHTML={{ __html: linkifyText(message.content) }} />
      </MessageText>
    );
  };

  // Render image message
  const renderImageMessage = () => {
    const attachment = message.metadata?.attachments?.[0];
    if (!attachment) return null;

    return (
      <StyledCard>
        <CardMedia
          component="img"
          image={attachment.url}
          alt={attachment.name}
          sx={{
            maxHeight: 300,
            objectFit: 'cover',
            cursor: 'pointer',
          }}
          onClick={handleImageZoom}
        />
        <ImageOverlay className="image-overlay">
          <Tooltip title="View full size">
            <IconButton
              size="small"
              onClick={handleImageZoom}
              sx={{ color: 'white' }}
            >
              <ZoomInIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Download">
            <IconButton
              size="small"
              onClick={handleFileDownload}
              sx={{ color: 'white' }}
            >
              <GetAppIcon />
            </IconButton>
          </Tooltip>
        </ImageOverlay>
        {message.content && (
          <CardContent sx={{ pt: 1 }}>
            <MessageText isUser={isUser}>
              {message.content}
            </MessageText>
          </CardContent>
        )}
      </StyledCard>
    );
  };

  // Render audio message
  const renderAudioMessage = () => {
    const attachment = message.metadata?.attachments?.[0];
    if (!attachment) return null;

    return (
      <Box>
        <AudioContainer>
          <IconButton
            size="small"
            onClick={handleAudioPlay}
            sx={{ color: isUser ? 'primary.contrastText' : 'primary.main' }}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
          </IconButton>
          
          <Box sx={{ flexGrow: 1 }}>
            <LinearProgress
              variant="determinate"
              value={audioProgress}
              sx={{
                height: 4,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.background.default, 0.3),
                '& .MuiLinearProgress-bar': {
                  backgroundColor: isUser ? theme.palette.primary.contrastText : theme.palette.primary.main,
                },
              }}
            />
            <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.7 }}>
              {formatDuration(attachment.metadata?.duration || 0)}
            </Typography>
          </Box>
          
          <IconButton
            size="small"
            onClick={handleFileDownload}
            sx={{ color: isUser ? 'primary.contrastText' : 'primary.main' }}
          >
            <DownloadIcon />
          </IconButton>
        </AudioContainer>
        
        {message.content && (
          <MessageText isUser={isUser} sx={{ mt: 1 }}>
            {message.content}
          </MessageText>
        )}
      </Box>
    );
  };

  // Render video message
  const renderVideoMessage = () => {
    const attachment = message.metadata?.attachments?.[0];
    if (!attachment) return null;

    return (
      <Box>
        <MediaContainer>
          <video
            controls
            style={{
              width: '100%',
              maxWidth: 300,
              height: 'auto',
              borderRadius: theme.spacing(1),
            }}
          >
            <source src={attachment.url} type={attachment.mimeType} />
            Your browser does not support the video tag.
          </video>
        </MediaContainer>
        
        {message.content && (
          <MessageText isUser={isUser} sx={{ mt: 1 }}>
            {message.content}
          </MessageText>
        )}
      </Box>
    );
  };

  // Render file message
  const renderFileMessage = () => {
    const attachment = message.metadata?.attachments?.[0];
    if (!attachment) return null;

    const getFileIcon = (mimeType: string) => {
      if (mimeType.startsWith('image/')) return <ImageIcon />;
      if (mimeType.startsWith('audio/')) return <AudioIcon />;
      if (mimeType.startsWith('video/')) return <VideoIcon />;
      return <FileIcon />;
    };

    return (
      <Box>
        <FileContainer onClick={handleFileDownload}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              bgcolor: isUser ? 'primary.contrastText' : 'primary.main',
              color: isUser ? 'primary.main' : 'primary.contrastText',
            }}
          >
            {getFileIcon(attachment.mimeType)}
          </Avatar>
          
          <Box sx={{ flexGrow: 1 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: isUser ? 'primary.contrastText' : 'text.primary',
              }}
            >
              {attachment.name}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: isUser ? 'primary.contrastText' : 'text.secondary',
                opacity: 0.7,
              }}
            >
              {formatBytes(attachment.size)}
            </Typography>
          </Box>
          
          <IconButton
            size="small"
            sx={{ color: isUser ? 'primary.contrastText' : 'primary.main' }}
          >
            <DownloadIcon />
          </IconButton>
        </FileContainer>
        
        {message.content && (
          <MessageText isUser={isUser} sx={{ mt: 1 }}>
            {message.content}
          </MessageText>
        )}
      </Box>
    );
  };

  // Render location message
  const renderLocationMessage = () => {
    // TODO: Implement location message rendering
    return (
      <LocationContainer>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <LocationIcon sx={{ color: isUser ? 'primary.contrastText' : 'primary.main' }} />
          <Typography
            variant="body2"
            sx={{ color: isUser ? 'primary.contrastText' : 'text.primary' }}
          >
            Location shared
          </Typography>
        </Box>
        
        {message.content && (
          <MessageText isUser={isUser}>
            {message.content}
          </MessageText>
        )}
      </LocationContainer>
    );
  };

  // Render sticker message
  const renderStickerMessage = () => {
    return (
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h1" sx={{ fontSize: '4rem', lineHeight: 1 }}>
          {message.content}
        </Typography>
      </Box>
    );
  };

  // Render message content based on type
  const renderMessageContent = () => {
    switch (message.type) {
      case 'text':
        return renderTextMessage();
      case 'image':
        return renderImageMessage();
      case 'audio':
        return renderAudioMessage();
      case 'video':
        return renderVideoMessage();
      case 'file':
        return renderFileMessage();
      case 'location':
        return renderLocationMessage();
      case 'sticker':
        return renderStickerMessage();
      default:
        return renderTextMessage();
    }
  };

  // Render message reactions
  const renderReactions = () => {
    if (!message.reactions || message.reactions.length === 0) return null;

    return (
      <EmojiContainer>
        {message.reactions.map((reaction, index) => (
          <Chip
            key={index}
            label={`${reaction.emoji} ${reaction.count}`}
            size="small"
            variant={reaction.userReacted ? 'filled' : 'outlined'}
            sx={{
              height: 24,
              fontSize: '0.75rem',
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
              },
            }}
          />
        ))}
      </EmojiContainer>
    );
  };

  return (
    <Box>
      {renderMessageContent()}
      {renderReactions()}
      
      {/* Image zoom dialog */}
      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          <IconButton
            onClick={() => setImageDialogOpen(false)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'white',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
              },
              zIndex: 1,
            }}
          >
            <CloseIcon />
          </IconButton>
          {message.metadata?.attachments?.[0] && (
            <img
              src={message.metadata.attachments[0].url}
              alt={message.metadata.attachments[0].name}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default MessageBubble;