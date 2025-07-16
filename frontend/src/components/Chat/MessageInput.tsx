import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  TextField,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  LinearProgress,
  Typography,
  useTheme,
  alpha,
  styled,
  InputAdornment,
  Chip,
  Avatar,
  Fab,
  Zoom,
} from '@mui/material';
import {
  Send as SendIcon,
  Mic as MicIcon,
  Stop as StopIcon,
  AttachFile as AttachFileIcon,
  EmojiEmotions as EmojiIcon,
  Image as ImageIcon,
  VideoCall as VideoIcon,
  InsertDriveFile as FileIcon,
  LocationOn as LocationIcon,
  Favorite as FavoriteIcon,
  Close as CloseIcon,
  Add as AddIcon,
  Camera as CameraIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import EmojiPicker from 'emoji-picker-react';
import { formatDuration } from '../../utils/formatters';

interface MessageInputProps {
  onSendMessage: (content: string, type?: 'text' | 'audio' | 'image' | 'file') => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
  placeholder?: string;
}

const InputContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.spacing(1),
  padding: theme.spacing(1),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.spacing(3),
  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
  transition: 'all 0.2s ease-in-out',
  '&:focus-within': {
    borderColor: theme.palette.primary.main,
    boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  flexGrow: 1,
  '& .MuiOutlinedInput-root': {
    border: 'none',
    borderRadius: theme.spacing(2),
    '& fieldset': {
      border: 'none',
    },
    '&:hover fieldset': {
      border: 'none',
    },
    '&.Mui-focused fieldset': {
      border: 'none',
    },
  },
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 0),
    fontSize: '0.95rem',
    lineHeight: 1.4,
  },
}));

const VoiceRecordingOverlay = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: alpha(theme.palette.background.paper, 0.95),
  borderRadius: theme.spacing(3),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(2),
  backdropFilter: 'blur(4px)',
  border: `2px solid ${theme.palette.primary.main}`,
  animation: 'pulse 2s infinite',
  '@keyframes pulse': {
    '0%': {
      borderColor: theme.palette.primary.main,
    },
    '50%': {
      borderColor: theme.palette.primary.light,
    },
    '100%': {
      borderColor: theme.palette.primary.main,
    },
  },
}));

const FilePreviewContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
  padding: theme.spacing(1, 0),
  maxHeight: 120,
  overflowY: 'auto',
}));

const FilePreviewItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  padding: theme.spacing(0.5, 1),
  backgroundColor: alpha(theme.palette.background.default, 0.5),
  borderRadius: theme.spacing(1),
  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
  position: 'relative',
}));

const AttachmentMenu = styled(Menu)(({ theme }) => ({
  '& .MuiPaper-root': {
    borderRadius: theme.spacing(2),
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  },
}));

const QuickActionButton = styled(IconButton)(({ theme }) => ({
  width: 48,
  height: 48,
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
  '& .MuiSvgIcon-root': {
    fontSize: '1.2rem',
  },
}));

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  onTyping,
  disabled = false,
  placeholder = 'Type a message...',
}) => {
  const theme = useTheme();
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [attachMenuAnchor, setAttachMenuAnchor] = useState<null | HTMLElement>(null);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [typingTimer, setTypingTimer] = useState<NodeJS.Timeout | null>(null);
  const [lastTypingTime, setLastTypingTime] = useState(0);
  
  const textFieldRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // Setup file drop zone
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: useCallback((acceptedFiles: File[]) => {
      setFiles(prev => [...prev, ...acceptedFiles]);
    }, []),
    noClick: true,
    noKeyboard: true,
  });

  // Handle typing indicators
  useEffect(() => {
    const handleTyping = () => {
      const now = Date.now();
      setLastTypingTime(now);
      
      if (!typingTimer) {
        onTyping(true);
        setTypingTimer(
          setInterval(() => {
            if (Date.now() - lastTypingTime > 1000) {
              onTyping(false);
              setTypingTimer(null);
            }
          }, 1000)
        );
      }
    };

    if (message.length > 0) {
      handleTyping();
    }

    return () => {
      if (typingTimer) {
        clearInterval(typingTimer);
        setTypingTimer(null);
        onTyping(false);
      }
    };
  }, [message, onTyping, typingTimer, lastTypingTime]);

  // Handle message input change
  const handleMessageChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(event.target.value);
  }, []);

  // Handle message send
  const handleSendMessage = useCallback(() => {
    if (message.trim() || files.length > 0) {
      if (files.length > 0) {
        // TODO: Handle file upload
        console.log('Sending files:', files);
        onSendMessage(message, 'file');
        setFiles([]);
      } else {
        onSendMessage(message.trim());
      }
      setMessage('');
      textFieldRef.current?.focus();
    }
  }, [message, files, onSendMessage]);

  // Handle enter key press
  const handleKeyPress = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  // Handle voice recording
  const handleVoiceRecording = useCallback(async () => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setIsRecording(false);
      setRecordingDuration(0);
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        const chunks: BlobPart[] = [];
        mediaRecorder.ondataavailable = (event) => {
          chunks.push(event.data);
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          // TODO: Handle audio blob
          console.log('Audio recorded:', blob);
          onSendMessage('Voice message', 'audio');
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
        setRecordingDuration(0);

        recordingTimerRef.current = setInterval(() => {
          setRecordingDuration(prev => prev + 1);
        }, 1000);
      } catch (error) {
        console.error('Error accessing microphone:', error);
      }
    }
  }, [isRecording, onSendMessage]);

  // Handle attachment menu
  const handleAttachMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setAttachMenuAnchor(event.currentTarget);
  }, []);

  const handleAttachMenuClose = useCallback(() => {
    setAttachMenuAnchor(null);
  }, []);

  // Handle emoji picker
  const handleEmojiClick = useCallback((emojiObject: any) => {
    const emoji = emojiObject.emoji;
    const cursorPosition = textFieldRef.current?.selectionStart || 0;
    const newMessage = message.slice(0, cursorPosition) + emoji + message.slice(cursorPosition);
    setMessage(newMessage);
    setEmojiPickerOpen(false);
    textFieldRef.current?.focus();
  }, [message]);

  // Handle file attachment
  const handleFileAttachment = useCallback((type: 'image' | 'video' | 'file' | 'camera') => {
    const input = document.createElement('input');
    input.type = 'file';
    
    switch (type) {
      case 'image':
        input.accept = 'image/*';
        break;
      case 'video':
        input.accept = 'video/*';
        break;
      case 'camera':
        input.accept = 'image/*';
        input.capture = 'environment';
        break;
      default:
        input.accept = '*/*';
    }
    
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        setFiles(prev => [...prev, file]);
      }
    };
    
    input.click();
    handleAttachMenuClose();
  }, [handleAttachMenuClose]);

  // Remove file from preview
  const handleRemoveFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box sx={{ position: 'relative' }} {...getRootProps()}>
      <input {...getInputProps()} />
      
      {/* File previews */}
      {files.length > 0 && (
        <FilePreviewContainer>
          {files.map((file, index) => (
            <FilePreviewItem key={index}>
              <Avatar
                sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}
              >
                {file.type.startsWith('image/') ? (
                  <ImageIcon sx={{ fontSize: 14 }} />
                ) : file.type.startsWith('video/') ? (
                  <VideoIcon sx={{ fontSize: 14 }} />
                ) : (
                  <FileIcon sx={{ fontSize: 14 }} />
                )}
              </Avatar>
              <Box>
                <Typography variant="caption" noWrap sx={{ maxWidth: 100 }}>
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  {formatFileSize(file.size)}
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => handleRemoveFile(index)}
                sx={{ ml: 1 }}
              >
                <CloseIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </FilePreviewItem>
          ))}
        </FilePreviewContainer>
      )}

      <InputContainer
        sx={{
          opacity: disabled ? 0.6 : 1,
          borderColor: isDragActive ? theme.palette.primary.main : undefined,
          backgroundColor: isDragActive ? alpha(theme.palette.primary.main, 0.05) : undefined,
        }}
      >
        {/* Attachment button */}
        <Tooltip title="Attach file">
          <IconButton
            size="small"
            onClick={handleAttachMenuOpen}
            disabled={disabled}
            sx={{ color: 'text.secondary' }}
          >
            <AttachFileIcon />
          </IconButton>
        </Tooltip>

        {/* Message input */}
        <StyledTextField
          ref={textFieldRef}
          multiline
          maxRows={4}
          value={message}
          onChange={handleMessageChange}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          disabled={disabled}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title="Emoji">
                  <IconButton
                    size="small"
                    onClick={() => setEmojiPickerOpen(!emojiPickerOpen)}
                    disabled={disabled}
                    sx={{ color: 'text.secondary' }}
                  >
                    <EmojiIcon />
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          }}
        />

        {/* Voice recording button */}
        <Tooltip title={isRecording ? 'Stop recording' : 'Record voice message'}>
          <IconButton
            size="small"
            onClick={handleVoiceRecording}
            disabled={disabled}
            sx={{
              color: isRecording ? 'error.main' : 'text.secondary',
              '&:hover': {
                backgroundColor: isRecording ? 'error.light' : 'action.hover',
              },
            }}
          >
            {isRecording ? <StopIcon /> : <MicIcon />}
          </IconButton>
        </Tooltip>

        {/* Send button */}
        <Zoom in={message.trim().length > 0 || files.length > 0}>
          <Fab
            size="small"
            color="primary"
            onClick={handleSendMessage}
            disabled={disabled}
            sx={{
              minHeight: 32,
              width: 32,
              height: 32,
              boxShadow: 'none',
              '&:hover': {
                boxShadow: theme.shadows[2],
              },
            }}
          >
            <SendIcon sx={{ fontSize: 16 }} />
          </Fab>
        </Zoom>
      </InputContainer>

      {/* Voice recording overlay */}
      {isRecording && (
        <VoiceRecordingOverlay>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <MicIcon color="primary" />
            <Typography variant="body2" color="primary">
              Recording... {formatDuration(recordingDuration)}
            </Typography>
            <IconButton
              onClick={handleVoiceRecording}
              sx={{ color: 'error.main' }}
            >
              <StopIcon />
            </IconButton>
          </Box>
        </VoiceRecordingOverlay>
      )}

      {/* Attachment menu */}
      <AttachmentMenu
        anchorEl={attachMenuAnchor}
        open={Boolean(attachMenuAnchor)}
        onClose={handleAttachMenuClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
      >
        <MenuItem onClick={() => handleFileAttachment('image')}>
          <ImageIcon sx={{ mr: 1, color: 'primary.main' }} />
          Photo
        </MenuItem>
        <MenuItem onClick={() => handleFileAttachment('camera')}>
          <CameraIcon sx={{ mr: 1, color: 'primary.main' }} />
          Camera
        </MenuItem>
        <MenuItem onClick={() => handleFileAttachment('video')}>
          <VideoIcon sx={{ mr: 1, color: 'primary.main' }} />
          Video
        </MenuItem>
        <MenuItem onClick={() => handleFileAttachment('file')}>
          <FileIcon sx={{ mr: 1, color: 'primary.main' }} />
          Document
        </MenuItem>
        <MenuItem onClick={handleAttachMenuClose}>
          <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />
          Location
        </MenuItem>
      </AttachmentMenu>

      {/* Emoji picker */}
      {emojiPickerOpen && (
        <Box
          ref={emojiPickerRef}
          sx={{
            position: 'absolute',
            bottom: '100%',
            right: 0,
            zIndex: 1000,
            mb: 1,
          }}
        >
          <EmojiPicker
            onEmojiClick={handleEmojiClick}
            autoFocusSearch={false}
            theme={theme.palette.mode}
          />
        </Box>
      )}

      {/* Drag overlay */}
      {isDragActive && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
            borderRadius: theme.spacing(3),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `2px dashed ${theme.palette.primary.main}`,
            zIndex: 1,
          }}
        >
          <Typography variant="body2" color="primary">
            Drop files here to attach
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default MessageInput;