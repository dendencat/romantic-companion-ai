import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  Chip,
  IconButton,
  Button,
  Stack,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Card,
  CardContent,
  Fade,
  Zoom,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Memory,
  Favorite,
  Star,
  Psychology,
  Schedule,
  LocationOn,
  People,
  Insights,
  FilterList,
  Search,
  ZoomIn,
  ZoomOut,
  Today,
  CalendarToday,
  Bookmark,
  Share,
  Download,
  EmojiEmotions,
  TrendingUp,
  Close,
} from '@mui/icons-material';
import { format, parseISO, isToday, isYesterday, isThisWeek, isThisMonth } from 'date-fns';
import {
  MemoryTimelineProps,
  EpisodicMemory,
  SemanticMemory,
  RelationshipMilestone,
  BaseMemory,
  ImportanceLevel,
} from '../types/memory.types';

const MemoryTimeline: React.FC<MemoryTimelineProps> = ({
  memories,
  milestones,
  onMemorySelect,
  onMilestoneSelect,
  filter,
  groupBy = 'daily',
  showMilestones = true,
  interactive = true,
}) => {
  const theme = useTheme();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedItem, setSelectedItem] = useState<BaseMemory | RelationshipMilestone | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Group memories and milestones by date
  const timelineData = useMemo(() => {
    const allItems = [
      ...memories.map(m => ({ ...m, itemType: 'memory' as const })),
      ...(showMilestones ? milestones.map(m => ({ ...m, itemType: 'milestone' as const })) : [])
    ];

    // Sort by timestamp
    allItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Group by specified period
    const grouped = allItems.reduce((acc, item) => {
      const date = parseISO(item.timestamp);
      let groupKey: string;

      switch (groupBy) {
        case 'weekly':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          groupKey = format(weekStart, 'yyyy-MM-dd');
          break;
        case 'monthly':
          groupKey = format(date, 'yyyy-MM');
          break;
        case 'yearly':
          groupKey = format(date, 'yyyy');
          break;
        default:
          groupKey = format(date, 'yyyy-MM-dd');
      }

      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push(item);
      return acc;
    }, {} as Record<string, Array<(BaseMemory | RelationshipMilestone) & { itemType: 'memory' | 'milestone' }>>);

    return Object.entries(grouped).map(([date, items]) => ({
      date,
      items,
      memoryCount: items.filter(i => i.itemType === 'memory').length,
      milestoneCount: items.filter(i => i.itemType === 'milestone').length,
    }));
  }, [memories, milestones, groupBy, showMilestones]);

  const getMemoryIcon = (memory: BaseMemory) => {
    if ('eventType' in memory) {
      const episodic = memory as EpisodicMemory;
      switch (episodic.eventType) {
        case 'conversation': return <Psychology />;
        case 'date': return <Favorite />;
        case 'shared_activity': return <People />;
        case 'milestone': return <Star />;
        default: return <Memory />;
      }
    } else {
      const semantic = memory as SemanticMemory;
      switch (semantic.category) {
        case 'preferences': return <EmojiEmotions />;
        case 'personal_info': return <People />;
        case 'location': return <LocationOn />;
        default: return <Psychology />;
      }
    }
  };

  const getMilestoneIcon = (milestone: RelationshipMilestone) => {
    switch (milestone.type) {
      case 'first_conversation': return <Psychology />;
      case 'anniversary': return <Favorite />;
      case 'deep_conversation': return <Psychology />;
      case 'personal_sharing': return <People />;
      case 'emotional_support': return <EmojiEmotions />;
      default: return <Star />;
    }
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

  const getMilestoneColor = (significance: 'major' | 'minor') => {
    return significance === 'major' ? theme.palette.primary.main : theme.palette.secondary.main;
  };

  const getDateDisplayText = (dateString: string) => {
    const date = parseISO(dateString);
    
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    if (isThisWeek(date)) return format(date, 'EEEE');
    if (isThisMonth(date)) return format(date, 'MMM d');
    return format(date, 'MMM d, yyyy');
  };

  const handleItemClick = (item: BaseMemory | RelationshipMilestone) => {
    if (!interactive) return;
    
    setSelectedItem(item);
    setShowDetails(true);
    
    if ('itemType' in item) {
      if (item.itemType === 'memory') {
        onMemorySelect(item as BaseMemory);
      } else {
        onMilestoneSelect(item as RelationshipMilestone);
      }
    }
  };

  const scrollToToday = () => {
    const todayElement = document.querySelector('[data-today="true"]');
    if (todayElement) {
      todayElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.2, 2));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.2, 0.5));

  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Memory Timeline
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {memories.length} memories, {milestones.length} milestones
            </Typography>
          </Box>
          
          <Stack direction="row" spacing={1}>
            <Tooltip title="Zoom Out">
              <IconButton size="small" onClick={handleZoomOut} disabled={zoomLevel <= 0.5}>
                <ZoomOut />
              </IconButton>
            </Tooltip>
            <Tooltip title="Zoom In">
              <IconButton size="small" onClick={handleZoomIn} disabled={zoomLevel >= 2}>
                <ZoomIn />
              </IconButton>
            </Tooltip>
            <Tooltip title="Go to Today">
              <IconButton size="small" onClick={scrollToToday}>
                <Today />
              </IconButton>
            </Tooltip>
            <Button size="small" startIcon={<Download />}>
              Export
            </Button>
          </Stack>
        </Stack>
      </Box>

      {/* Timeline */}
      <Box 
        ref={timelineRef}
        sx={{ 
          flex: 1, 
          overflow: 'auto', 
          transform: `scale(${zoomLevel})`,
          transformOrigin: 'top center',
          transition: 'transform 0.3s ease'
        }}
      >
        <Timeline sx={{ py: 2 }}>
          {timelineData.map(({ date, items, memoryCount, milestoneCount }, groupIndex) => {
            const isToday = date === format(new Date(), 'yyyy-MM-dd');
            
            return (
              <TimelineItem key={date} data-today={isToday}>
                <TimelineSeparator>
                  <TimelineDot
                    sx={{
                      bgcolor: isToday ? theme.palette.primary.main : theme.palette.grey[400],
                      border: isToday ? `3px solid ${alpha(theme.palette.primary.main, 0.3)}` : 'none',
                      width: 16,
                      height: 16,
                    }}
                  />
                  {groupIndex < timelineData.length - 1 && <TimelineConnector />}
                </TimelineSeparator>
                
                <TimelineContent sx={{ pb: 3 }}>
                  {/* Date Header */}
                  <Card 
                    sx={{ 
                      mb: 2,
                      background: isToday 
                        ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`
                        : 'transparent',
                      border: isToday ? `1px solid ${alpha(theme.palette.primary.main, 0.2)}` : '1px solid transparent'
                    }}
                  >
                    <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6" fontWeight="bold">
                          {getDateDisplayText(date)}
                        </Typography>
                        <Stack direction="row" spacing={1}>
                          {memoryCount > 0 && (
                            <Chip 
                              label={`${memoryCount} memories`} 
                              size="small" 
                              variant="outlined"
                              icon={<Memory />}
                            />
                          )}
                          {milestoneCount > 0 && (
                            <Chip 
                              label={`${milestoneCount} milestones`} 
                              size="small" 
                              variant="outlined"
                              icon={<Star />}
                              color="primary"
                            />
                          )}
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>

                  {/* Items for this date */}
                  <Stack spacing={2}>
                    {items.map((item, itemIndex) => (
                      <Fade in timeout={300 + itemIndex * 100} key={item.id}>
                        <Card
                          sx={{
                            cursor: interactive ? 'pointer' : 'default',
                            transition: 'all 0.2s ease',
                            '&:hover': interactive ? {
                              transform: 'translateY(-2px)',
                              boxShadow: 4,
                            } : {},
                          }}
                          onClick={() => handleItemClick(item)}
                        >
                          <CardContent sx={{ p: 2 }}>
                            <Stack direction="row" spacing={2} alignItems="flex-start">
                              {/* Icon */}
                              <Avatar
                                sx={{
                                  bgcolor: 'itemType' in item && item.itemType === 'milestone'
                                    ? getMilestoneColor((item as RelationshipMilestone).significance)
                                    : getImportanceColor((item as BaseMemory).importance),
                                  width: 40,
                                  height: 40,
                                }}
                              >
                                {'itemType' in item && item.itemType === 'milestone'
                                  ? getMilestoneIcon(item as RelationshipMilestone)
                                  : getMemoryIcon(item as BaseMemory)
                                }
                              </Avatar>

                              {/* Content */}
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                {/* Title/Type */}
                                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                                  {'itemType' in item && item.itemType === 'milestone'
                                    ? (item as RelationshipMilestone).title
                                    : 'eventType' in item
                                      ? `${(item as EpisodicMemory).eventType.replace('_', ' ')}`
                                      : `${(item as SemanticMemory).category} knowledge`
                                  }
                                </Typography>

                                {/* Content */}
                                <Typography 
                                  variant="body2" 
                                  color="text.secondary"
                                  sx={{
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                  }}
                                >
                                  {item.content || ('description' in item ? item.description : '')}
                                </Typography>

                                {/* Metadata */}
                                <Stack direction="row" spacing={1} sx={{ mt: 1 }} flexWrap="wrap">
                                  <Typography variant="caption" color="text.secondary">
                                    {format(parseISO(item.timestamp), 'h:mm a')}
                                  </Typography>
                                  
                                  {item.tags?.length > 0 && (
                                    <>
                                      {item.tags.slice(0, 3).map(tag => (
                                        <Chip 
                                          key={tag} 
                                          label={tag} 
                                          size="small" 
                                          variant="outlined"
                                          sx={{ height: 20, fontSize: '0.7rem' }}
                                        />
                                      ))}
                                      {item.tags.length > 3 && (
                                        <Chip 
                                          label={`+${item.tags.length - 3}`} 
                                          size="small" 
                                          variant="outlined"
                                          sx={{ height: 20, fontSize: '0.7rem' }}
                                        />
                                      )}
                                    </>
                                  )}

                                  {/* Participants for episodic memories */}
                                  {'participants' in item && item.participants?.length > 0 && (
                                    <Chip
                                      label={`${item.participants.length} participants`}
                                      size="small"
                                      variant="outlined"
                                      icon={<People />}
                                      sx={{ height: 20, fontSize: '0.7rem' }}
                                    />
                                  )}

                                  {/* Location for episodic memories */}
                                  {'location' in item && item.location && (
                                    <Chip
                                      label={item.location}
                                      size="small"
                                      variant="outlined"
                                      icon={<LocationOn />}
                                      sx={{ height: 20, fontSize: '0.7rem' }}
                                    />
                                  )}
                                </Stack>
                              </Box>

                              {/* Action */}
                              {interactive && (
                                <IconButton size="small" sx={{ mt: 0.5 }}>
                                  <ZoomIn />
                                </IconButton>
                              )}
                            </Stack>
                          </CardContent>
                        </Card>
                      </Fade>
                    ))}
                  </Stack>
                </TimelineContent>
              </TimelineItem>
            );
          })}
        </Timeline>

        {/* Empty State */}
        {timelineData.length === 0 && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: 300,
              color: 'text.secondary',
            }}
          >
            <Memory sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" gutterBottom>
              No memories found
            </Typography>
            <Typography variant="body2">
              Start creating memories by having conversations and activities
            </Typography>
          </Box>
        )}
      </Box>

      {/* Details Dialog */}
      <Dialog
        open={showDetails}
        onClose={() => setShowDetails(false)}
        maxWidth="md"
        fullWidth
        TransitionComponent={Zoom}
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">
              {'itemType' in selectedItem && selectedItem?.itemType === 'milestone'
                ? (selectedItem as RelationshipMilestone)?.title
                : 'Memory Details'
              }
            </Typography>
            <IconButton onClick={() => setShowDetails(false)}>
              <Close />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          {selectedItem && (
            <Box sx={{ py: 1 }}>
              <Typography variant="body1" paragraph>
                {selectedItem.content || ('description' in selectedItem ? selectedItem.description : '')}
              </Typography>
              
              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Timestamp
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {format(parseISO(selectedItem.timestamp), 'PPpp')}
                  </Typography>
                </Box>

                {selectedItem.tags?.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Tags
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {selectedItem.tags.map(tag => (
                        <Chip key={tag} label={tag} size="small" />
                      ))}
                    </Stack>
                  </Box>
                )}

                {selectedItem.emotionalContext && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Emotional Context
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedItem.emotionalContext}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDetails(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default MemoryTimeline;