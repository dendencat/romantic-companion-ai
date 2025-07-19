import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Stack,
  Chip,
  IconButton,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  alpha,
  Fade,
} from '@mui/material';
import {
  Memory,
  Psychology,
  People,
  LocationOn,
  Schedule,
  Favorite,
  Star,
  MoreVert,
  Edit,
  Delete,
  Share,
  Bookmark,
  BookmarkBorder,
  Visibility,
  TrendingUp,
  EmojiEmotions,
  Category,
} from '@mui/icons-material';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import {
  MemoryCardProps,
  EpisodicMemory,
  SemanticMemory,
  ImportanceLevel,
  MemoryType,
} from '../types/memory.types';

const MemoryCard: React.FC<MemoryCardProps> = ({
  memory,
  type,
  onClick,
  onEdit,
  onDelete,
  showActions = true,
  highlighted = false,
  compact = false,
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const episodicMemory = type === 'episodic' ? memory as EpisodicMemory : null;
  const semanticMemory = type === 'semantic' ? memory as SemanticMemory : null;

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const getMemoryIcon = () => {
    if (episodicMemory) {
      switch (episodicMemory.eventType) {
        case 'conversation': return <Psychology />;
        case 'date': return <Favorite />;
        case 'shared_activity': return <People />;
        case 'milestone': return <Star />;
        case 'conflict_resolution': return <Psychology />;
        case 'emotional_support': return <EmojiEmotions />;
        default: return <Memory />;
      }
    } else if (semanticMemory) {
      switch (semanticMemory.category) {
        case 'preferences': return <EmojiEmotions />;
        case 'personal_info': return <People />;
        case 'location': return <LocationOn />;
        case 'interests': return <Star />;
        default: return <Category />;
      }
    }
    return <Memory />;
  };

  const getImportanceColor = (importance: ImportanceLevel) => {
    switch (importance) {
      case 'critical': return theme.palette.error.main;
      case 'high': return theme.palette.warning.main;
      case 'medium': return theme.palette.info.main;
      case 'low': return theme.palette.success.main;
      default: return theme.palette.grey[500];
    }
  };

  const getTypeLabel = () => {
    if (episodicMemory) {
      return episodicMemory.eventType.replace('_', ' ').toUpperCase();
    } else if (semanticMemory) {
      return `${semanticMemory.category.toUpperCase()} KNOWLEDGE`;
    }
    return type.toUpperCase();
  };

  const getSubtitle = () => {
    if (episodicMemory) {
      const parts = [];
      if (episodicMemory.participants?.length > 0) {
        parts.push(`${episodicMemory.participants.length} participants`);
      }
      if (episodicMemory.location) {
        parts.push(episodicMemory.location);
      }
      if (episodicMemory.duration) {
        parts.push(`${episodicMemory.duration} min`);
      }
      return parts.join(' • ');
    } else if (semanticMemory) {
      const parts = [];
      if (semanticMemory.subcategory) {
        parts.push(semanticMemory.subcategory);
      }
      if (semanticMemory.evidenceCount > 1) {
        parts.push(`${semanticMemory.evidenceCount} confirmations`);
      }
      const reliability = semanticMemory.evidenceCount / (semanticMemory.evidenceCount + semanticMemory.conflictingEvidence);
      if (reliability < 1) {
        parts.push(`${Math.round(reliability * 100)}% confidence`);
      }
      return parts.join(' • ');
    }
    return '';
  };

  const getTimeDisplay = () => {
    const date = parseISO(memory.timestamp);
    if (compact) {
      return format(date, 'MMM d');
    }
    return {
      date: format(date, 'MMM d, yyyy'),
      time: format(date, 'h:mm a'),
      relative: formatDistanceToNow(date, { addSuffix: true }),
    };
  };

  const timeDisplay = getTimeDisplay();

  return (
    <Fade in timeout={300}>
      <Card
        sx={{
          cursor: onClick ? 'pointer' : 'default',
          transition: 'all 0.3s ease',
          border: highlighted ? `2px solid ${theme.palette.primary.main}` : '1px solid',
          borderColor: highlighted ? theme.palette.primary.main : 'divider',
          background: highlighted 
            ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`
            : 'background.paper',
          '&:hover': onClick ? {
            transform: 'translateY(-2px)',
            boxShadow: 6,
            borderColor: theme.palette.primary.main,
          } : {},
          position: 'relative',
          overflow: 'visible',
        }}
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Importance Indicator */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 4,
            height: '100%',
            bgcolor: getImportanceColor(memory.importance),
            borderRadius: '4px 0 0 4px',
          }}
        />

        <CardContent sx={{ pb: compact ? 1 : 2 }}>
          <Stack direction="row" spacing={2} alignItems="flex-start">
            {/* Avatar Icon */}
            <Avatar
              sx={{
                bgcolor: getImportanceColor(memory.importance),
                width: compact ? 32 : 40,
                height: compact ? 32 : 40,
              }}
            >
              {getMemoryIcon()}
            </Avatar>

            {/* Content */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Header */}
              <Stack 
                direction="row" 
                justifyContent="space-between" 
                alignItems="flex-start"
                sx={{ mb: 1 }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography 
                    variant={compact ? "body2" : "subtitle2"} 
                    fontWeight="bold"
                    color="primary.main"
                    gutterBottom
                  >
                    {getTypeLabel()}
                  </Typography>
                  
                  {!compact && getSubtitle() && (
                    <Typography 
                      variant="caption" 
                      color="text.secondary"
                      display="block"
                      sx={{ mb: 1 }}
                    >
                      {getSubtitle()}
                    </Typography>
                  )}
                </Box>

                {/* Actions Menu */}
                {showActions && (isHovered || anchorEl) && (
                  <IconButton 
                    size="small" 
                    onClick={handleMenuOpen}
                    sx={{ opacity: isHovered || anchorEl ? 1 : 0, transition: 'opacity 0.2s' }}
                  >
                    <MoreVert />
                  </IconButton>
                )}
              </Stack>

              {/* Memory Content */}
              <Typography 
                variant={compact ? "caption" : "body2"}
                color="text.primary"
                sx={{
                  display: '-webkit-box',
                  WebkitLineClamp: compact ? 2 : 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  mb: 1,
                  lineHeight: 1.4,
                }}
              >
                {memory.content}
              </Typography>

              {/* Tags */}
              {memory.tags?.length > 0 && (
                <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mb: 1 }}>
                  {memory.tags.slice(0, compact ? 2 : 4).map(tag => (
                    <Chip 
                      key={tag} 
                      label={tag} 
                      size="small" 
                      variant="outlined"
                      sx={{ 
                        height: compact ? 16 : 20, 
                        fontSize: compact ? '0.6rem' : '0.7rem',
                        '& .MuiChip-label': { px: compact ? 0.5 : 1 }
                      }}
                    />
                  ))}
                  {memory.tags.length > (compact ? 2 : 4) && (
                    <Chip 
                      label={`+${memory.tags.length - (compact ? 2 : 4)}`} 
                      size="small" 
                      variant="outlined"
                      sx={{ 
                        height: compact ? 16 : 20, 
                        fontSize: compact ? '0.6rem' : '0.7rem',
                        '& .MuiChip-label': { px: compact ? 0.5 : 1 }
                      }}
                    />
                  )}
                </Stack>
              )}

              {/* Metadata Footer */}
              <Stack 
                direction="row" 
                justifyContent="space-between" 
                alignItems="center"
                sx={{ mt: 1 }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <Schedule sx={{ fontSize: compact ? 12 : 14 }} />
                  <Typography variant="caption" color="text.secondary">
                    {typeof timeDisplay === 'string' ? timeDisplay : timeDisplay.relative}
                  </Typography>
                  
                  {!compact && typeof timeDisplay === 'object' && (
                    <Typography variant="caption" color="text.secondary">
                      • {timeDisplay.time}
                    </Typography>
                  )}
                </Stack>

                <Stack direction="row" spacing={0.5} alignItems="center">
                  {/* Access Count */}
                  {memory.accessCount > 0 && (
                    <Tooltip title={`Accessed ${memory.accessCount} times`}>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Visibility sx={{ fontSize: 12 }} />
                        <Typography variant="caption" color="text.secondary">
                          {memory.accessCount}
                        </Typography>
                      </Stack>
                    </Tooltip>
                  )}

                  {/* Confidence Indicator for Semantic Memories */}
                  {semanticMemory && semanticMemory.confidence < 1 && (
                    <Tooltip title={`${Math.round(semanticMemory.confidence * 100)}% confidence`}>
                      <TrendingUp 
                        sx={{ 
                          fontSize: 12, 
                          color: semanticMemory.confidence > 0.8 
                            ? theme.palette.success.main 
                            : theme.palette.warning.main 
                        }} 
                      />
                    </Tooltip>
                  )}

                  {/* Emotional Context Indicator */}
                  {memory.emotionalContext && (
                    <Tooltip title={memory.emotionalContext}>
                      <EmojiEmotions 
                        sx={{ 
                          fontSize: 12, 
                          color: theme.palette.secondary.main 
                        }} 
                      />
                    </Tooltip>
                  )}
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </CardContent>

        {/* Actions Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem onClick={() => handleAction(() => onClick?.())}>
            <ListItemIcon>
              <Visibility />
            </ListItemIcon>
            <ListItemText>View Details</ListItemText>
          </MenuItem>

          <MenuItem onClick={() => handleAction(() => setIsBookmarked(!isBookmarked))}>
            <ListItemIcon>
              {isBookmarked ? <Bookmark /> : <BookmarkBorder />}
            </ListItemIcon>
            <ListItemText>{isBookmarked ? 'Unbookmark' : 'Bookmark'}</ListItemText>
          </MenuItem>

          <MenuItem onClick={() => handleAction(() => {})}>
            <ListItemIcon>
              <Share />
            </ListItemIcon>
            <ListItemText>Share</ListItemText>
          </MenuItem>

          {onEdit && (
            <MenuItem onClick={() => handleAction(onEdit)}>
              <ListItemIcon>
                <Edit />
              </ListItemIcon>
              <ListItemText>Edit</ListItemText>
            </MenuItem>
          )}

          {onDelete && (
            <MenuItem onClick={() => handleAction(onDelete)}>
              <ListItemIcon>
                <Delete />
              </ListItemIcon>
              <ListItemText>Delete</ListItemText>
            </MenuItem>
          )}
        </Menu>
      </Card>
    </Fade>
  );
};

export default MemoryCard;