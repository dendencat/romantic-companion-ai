import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Stack,
  Chip,
  Button,
  IconButton,
  Avatar,
  Divider,
  Card,
  CardContent,
  Grid,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  Tooltip,
  useTheme,
  alpha,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Close,
  Edit,
  Delete,
  Share,
  Bookmark,
  BookmarkBorder,
  Memory,
  Psychology,
  People,
  LocationOn,
  Schedule,
  Favorite,
  Star,
  TrendingUp,
  EmojiEmotions,
  Category,
  Visibility,
  Download,
  Link as LinkIcon,
  Analytics,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import {
  MemoryDetailsProps,
  EpisodicMemory,
  SemanticMemory,
  ImportanceLevel,
  MemoryType,
  MemoryInsight,
} from '../types/memory.types';
import MemoryCard from './MemoryCard';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

const MemoryDetails: React.FC<MemoryDetailsProps> = ({
  memory,
  type,
  onEdit,
  onDelete,
  onClose,
  relatedMemories,
  insights,
}) => {
  const theme = useTheme();
  const [currentTab, setCurrentTab] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const episodicMemory = type === 'episodic' ? memory as EpisodicMemory : null;
  const semanticMemory = type === 'semantic' ? memory as SemanticMemory : null;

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

  const getReliabilityScore = () => {
    if (semanticMemory) {
      const total = semanticMemory.evidenceCount + semanticMemory.conflictingEvidence;
      if (total === 0) return 0.5;
      return semanticMemory.evidenceCount / total;
    }
    return memory.confidence;
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  return (
    <Dialog
      open={true}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: { height: '90vh', display: 'flex', flexDirection: 'column' }
      }}
    >
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              sx={{
                bgcolor: getImportanceColor(memory.importance),
                width: 48,
                height: 48,
              }}
            >
              {getMemoryIcon()}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                {getTypeLabel()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {format(parseISO(memory.timestamp), 'PPpp')}
              </Typography>
            </Box>
          </Stack>
          
          <Stack direction="row" spacing={1}>
            <Tooltip title={isBookmarked ? "Remove bookmark" : "Bookmark"}>
              <IconButton onClick={() => setIsBookmarked(!isBookmarked)}>
                {isBookmarked ? <Bookmark /> : <BookmarkBorder />}
              </IconButton>
            </Tooltip>
            <Tooltip title="Share">
              <IconButton>
                <Share />
              </IconButton>
            </Tooltip>
            <Tooltip title="Export">
              <IconButton>
                <Download />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit">
              <IconButton onClick={onEdit}>
                <Edit />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton onClick={onDelete} color="error">
                <Delete />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose}>
              <Close />
            </IconButton>
          </Stack>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ flex: 1, overflow: 'hidden', p: 0 }}>
        <Tabs 
          value={currentTab} 
          onChange={handleTabChange}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}
        >
          <Tab label="Details" />
          <Tab label={`Related (${relatedMemories.length})`} />
          <Tab label={`Insights (${insights.length})`} />
          <Tab label="Timeline" />
        </Tabs>

        <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
          {/* Details Tab */}
          <TabPanel value={currentTab} index={0}>
            <Stack spacing={3}>
              {/* Main Content */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Content
                  </Typography>
                  <Typography variant="body1" paragraph>
                    {memory.content}
                  </Typography>
                  
                  {memory.emotionalContext && (
                    <>
                      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                        Emotional Context
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {memory.emotionalContext}
                      </Typography>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Metadata Grid */}
              <Grid container spacing={3}>
                {/* Basic Information */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Basic Information
                      </Typography>
                      <Stack spacing={2}>
                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">
                            Importance
                          </Typography>
                          <Chip 
                            label={memory.importance.toUpperCase()}
                            color={
                              memory.importance === 'critical' ? 'error' :
                              memory.importance === 'high' ? 'warning' :
                              memory.importance === 'medium' ? 'info' : 'success'
                            }
                            size="small"
                          />
                        </Box>

                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">
                            Access Count
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Visibility sx={{ fontSize: 16 }} />
                            <Typography variant="body2">
                              {memory.accessCount} times
                            </Typography>
                          </Stack>
                        </Box>

                        <Box>
                          <Typography variant="subtitle2" color="text.secondary">
                            Confidence
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <TrendingUp 
                              sx={{ 
                                fontSize: 16,
                                color: memory.confidence > 0.8 
                                  ? theme.palette.success.main 
                                  : memory.confidence > 0.5
                                    ? theme.palette.warning.main
                                    : theme.palette.error.main
                              }} 
                            />
                            <Typography variant="body2">
                              {Math.round(memory.confidence * 100)}%
                            </Typography>
                          </Stack>
                        </Box>

                        {memory.lastAccessed && (
                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Last Accessed
                            </Typography>
                            <Typography variant="body2">
                              {format(parseISO(memory.lastAccessed), 'PPp')}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Type-specific Information */}
                <Grid item xs={12} md={6}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {type === 'episodic' ? 'Event Details' : 'Knowledge Details'}
                      </Typography>
                      
                      {episodicMemory && (
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Event Type
                            </Typography>
                            <Typography variant="body2">
                              {episodicMemory.eventType.replace('_', ' ')}
                            </Typography>
                          </Box>

                          {episodicMemory.participants?.length > 0 && (
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">
                                Participants
                              </Typography>
                              <Stack direction="row" spacing={1} flexWrap="wrap">
                                {episodicMemory.participants.map(participant => (
                                  <Chip key={participant} label={participant} size="small" />
                                ))}
                              </Stack>
                            </Box>
                          )}

                          {episodicMemory.location && (
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">
                                Location
                              </Typography>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <LocationOn sx={{ fontSize: 16 }} />
                                <Typography variant="body2">
                                  {episodicMemory.location}
                                </Typography>
                              </Stack>
                            </Box>
                          )}

                          {episodicMemory.duration && (
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">
                                Duration
                              </Typography>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Schedule sx={{ fontSize: 16 }} />
                                <Typography variant="body2">
                                  {episodicMemory.duration} minutes
                                </Typography>
                              </Stack>
                            </Box>
                          )}

                          {episodicMemory.outcome && (
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">
                                Outcome
                              </Typography>
                              <Typography variant="body2">
                                {episodicMemory.outcome}
                              </Typography>
                            </Box>
                          )}
                        </Stack>
                      )}

                      {semanticMemory && (
                        <Stack spacing={2}>
                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Category
                            </Typography>
                            <Typography variant="body2">
                              {semanticMemory.category}
                              {semanticMemory.subcategory && ` → ${semanticMemory.subcategory}`}
                            </Typography>
                          </Box>

                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Evidence
                            </Typography>
                            <Typography variant="body2">
                              {semanticMemory.evidenceCount} supporting, {semanticMemory.conflictingEvidence} conflicting
                            </Typography>
                          </Box>

                          <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                              Reliability
                            </Typography>
                            <Typography variant="body2">
                              {Math.round(getReliabilityScore() * 100)}%
                            </Typography>
                          </Box>

                          {Object.keys(semanticMemory.relationships).length > 0 && (
                            <Box>
                              <Typography variant="subtitle2" color="text.secondary">
                                Relationships
                              </Typography>
                              <Stack spacing={1}>
                                {Object.entries(semanticMemory.relationships).map(([type, target]) => (
                                  <Stack key={type} direction="row" spacing={1} alignItems="center">
                                    <LinkIcon sx={{ fontSize: 16 }} />
                                    <Typography variant="body2">
                                      {type}: {target}
                                    </Typography>
                                  </Stack>
                                ))}
                              </Stack>
                            </Box>
                          )}
                        </Stack>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Tags */}
              {memory.tags?.length > 0 && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Tags
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {memory.tags.map(tag => (
                        <Chip key={tag} label={tag} variant="outlined" />
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Stack>
          </TabPanel>

          {/* Related Memories Tab */}
          <TabPanel value={currentTab} index={1}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Related Memories
              </Typography>
              {relatedMemories.length > 0 ? (
                <Stack spacing={2}>
                  {relatedMemories.map(relatedMemory => (
                    <MemoryCard
                      key={relatedMemory.id}
                      memory={relatedMemory}
                      type={
                        'eventType' in relatedMemory ? 'episodic' :
                        'category' in relatedMemory ? 'semantic' : 'working'
                      }
                      compact
                      showActions={false}
                    />
                  ))}
                </Stack>
              ) : (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 4,
                    color: 'text.secondary',
                  }}
                >
                  <Memory sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                  <Typography variant="body1">
                    No related memories found
                  </Typography>
                </Box>
              )}
            </Box>
          </TabPanel>

          {/* Insights Tab */}
          <TabPanel value={currentTab} index={2}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Memory Insights
              </Typography>
              {insights.length > 0 ? (
                <Stack spacing={2}>
                  {insights.map(insight => (
                    <Card key={insight.id}>
                      <CardContent>
                        <Stack direction="row" spacing={2} alignItems="flex-start">
                          <Avatar sx={{ bgcolor: 'secondary.main' }}>
                            <Analytics />
                          </Avatar>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                              {insight.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" paragraph>
                              {insight.description}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Chip 
                                label={insight.type} 
                                size="small" 
                                variant="outlined" 
                              />
                              <Typography variant="caption" color="text.secondary">
                                {Math.round(insight.confidence * 100)}% confidence
                              </Typography>
                            </Stack>
                          </Box>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 4,
                    color: 'text.secondary',
                  }}
                >
                  <Analytics sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                  <Typography variant="body1">
                    No insights available for this memory
                  </Typography>
                </Box>
              )}
            </Box>
          </TabPanel>

          {/* Timeline Tab */}
          <TabPanel value={currentTab} index={3}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Memory Timeline
              </Typography>
              <Timeline>
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color="primary">
                      <Memory />
                    </TimelineDot>
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography variant="h6" component="span">
                      Memory Created
                    </Typography>
                    <Typography color="text.secondary">
                      {format(parseISO(memory.timestamp), 'PPpp')}
                    </Typography>
                  </TimelineContent>
                </TimelineItem>

                {memory.lastAccessed && memory.lastAccessed !== memory.timestamp && (
                  <TimelineItem>
                    <TimelineSeparator>
                      <TimelineDot color="secondary">
                        <Visibility />
                      </TimelineDot>
                    </TimelineSeparator>
                    <TimelineContent>
                      <Typography variant="h6" component="span">
                        Last Accessed
                      </Typography>
                      <Typography color="text.secondary">
                        {format(parseISO(memory.lastAccessed), 'PPpp')}
                      </Typography>
                      <Typography variant="body2">
                        Accessed {memory.accessCount} times total
                      </Typography>
                    </TimelineContent>
                  </TimelineItem>
                )}
              </Timeline>
            </Box>
          </TabPanel>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>
          Close
        </Button>
        <Button variant="outlined" onClick={onEdit}>
          Edit Memory
        </Button>
        <Button variant="contained" color="error" onClick={onDelete}>
          Delete Memory
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MemoryDetails;