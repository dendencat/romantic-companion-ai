import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Stack,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  IconButton,
  Grid,
  LinearProgress,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  useTheme,
  alpha,
  Fade,
  Zoom,
} from '@mui/material';
import {
  Star,
  Psychology,
  Favorite,
  People,
  EmojiEmotions,
  Schedule,
  TrendingUp,
  Celebration,
  Close,
  Share,
  BookmarkBorder,
  Bookmark,
  Award,
  FavoriteBorder,
  Face,
  Timeline as TimelineIcon,
  Memory,
  AutoAwesome,
  Groups,
  SupportAgent,
  CalendarToday,
  CardGiftcard,
} from '@mui/icons-material';
import { format, parseISO, differenceInDays } from 'date-fns';
import {
  RelationshipMilestone,
  MilestoneType,
  MemoryAnalytics,
} from '../types/memory.types';

interface RelationshipMilestonesProps {
  milestones: RelationshipMilestone[];
  analytics: MemoryAnalytics;
  onMilestoneClick: (milestone: RelationshipMilestone) => void;
  onCreateCustomMilestone?: () => void;
  showProgress?: boolean;
  compact?: boolean;
}

interface MilestoneDefinition {
  type: MilestoneType;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  requiredFor?: 'basic' | 'advanced' | 'expert';
}

const milestoneDefinitions: MilestoneDefinition[] = [
  {
    type: 'first_conversation',
    title: 'First Hello',
    description: 'Your very first conversation together',
    icon: <Psychology />,
    color: '#4CAF50',
    requiredFor: 'basic',
  },
  {
    type: 'first_week',
    title: 'One Week Together',
    description: 'A week of getting to know each other',
    icon: <CalendarToday />,
    color: '#2196F3',
    requiredFor: 'basic',
  },
  {
    type: 'first_month',
    title: 'One Month Strong',
    description: 'A full month of companionship',
    icon: <Award />,
    color: '#FF9800',
    requiredFor: 'basic',
  },
  {
    type: 'deep_conversation',
    title: 'Deep Connection',
    description: 'Shared meaningful thoughts and feelings',
    icon: <Psychology />,
    color: '#9C27B0',
    requiredFor: 'advanced',
  },
  {
    type: 'conflict_resolution',
    title: 'Working It Out',
    description: 'Successfully resolved a disagreement',
    icon: <Groups />,
    color: '#607D8B',
    requiredFor: 'advanced',
  },
  {
    type: 'personal_sharing',
    title: 'Opening Up',
    description: 'Shared personal stories and experiences',
    icon: <Face />,
    color: '#FF5722',
    requiredFor: 'advanced',
  },
  {
    type: 'favorite_activity',
    title: 'Shared Interests',
    description: 'Discovered activities you both love',
    icon: <Star />,
    color: '#FFC107',
    requiredFor: 'basic',
  },
  {
    type: 'emotional_support',
    title: 'Being There',
    description: 'Provided comfort during difficult times',
    icon: <SupportAgent />,
    color: '#8BC34A',
    requiredFor: 'advanced',
  },
  {
    type: 'anniversary',
    title: 'Anniversary',
    description: 'Celebrating special dates together',
    icon: <Celebration />,
    color: '#E91E63',
    requiredFor: 'expert',
  },
  {
    type: 'growth_moment',
    title: 'Growing Together',
    description: 'Helped each other learn and grow',
    icon: <TrendingUp />,
    color: '#00BCD4',
    requiredFor: 'expert',
  },
  {
    type: 'special_event',
    title: 'Special Occasion',
    description: 'Celebrated holidays or special events',
    icon: <CardGiftcard />,
    color: '#795548',
    requiredFor: 'basic',
  },
];

const RelationshipMilestones: React.FC<RelationshipMilestonesProps> = ({
  milestones,
  analytics,
  onMilestoneClick,
  onCreateCustomMilestone,
  showProgress = true,
  compact = false,
}) => {
  const theme = useTheme();
  const [selectedMilestone, setSelectedMilestone] = useState<RelationshipMilestone | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  // Calculate milestone progress
  const achievedMilestones = milestones.filter(m => m.type !== 'custom');
  const totalBasicMilestones = milestoneDefinitions.filter(m => m.requiredFor === 'basic').length;
  const totalAdvancedMilestones = milestoneDefinitions.filter(m => m.requiredFor === 'advanced').length;
  const totalExpertMilestones = milestoneDefinitions.filter(m => m.requiredFor === 'expert').length;

  const achievedBasic = achievedMilestones.filter(m => 
    milestoneDefinitions.find(d => d.type === m.type)?.requiredFor === 'basic'
  ).length;
  const achievedAdvanced = achievedMilestones.filter(m => 
    milestoneDefinitions.find(d => d.type === m.type)?.requiredFor === 'advanced'
  ).length;
  const achievedExpert = achievedMilestones.filter(m => 
    milestoneDefinitions.find(d => d.type === m.type)?.requiredFor === 'expert'
  ).length;

  const relationshipLevel = 
    achievedExpert / totalExpertMilestones > 0.5 ? 'Expert' :
    achievedAdvanced / totalAdvancedMilestones > 0.5 ? 'Advanced' :
    achievedBasic / totalBasicMilestones > 0.5 ? 'Developing' : 'Beginning';

  const getMilestoneDefinition = (type: MilestoneType) => {
    return milestoneDefinitions.find(d => d.type === type);
  };

  const getTimeAgo = (timestamp: string) => {
    const days = differenceInDays(new Date(), parseISO(timestamp));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  };

  const handleMilestoneClick = (milestone: RelationshipMilestone) => {
    setSelectedMilestone(milestone);
    setShowDetails(true);
    onMilestoneClick(milestone);
  };

  const upcomingMilestones = milestoneDefinitions.filter(def => 
    !milestones.some(m => m.type === def.type)
  );

  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Relationship Milestones
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" color="text.secondary">
                {achievedMilestones.length} milestones achieved
              </Typography>
              <Chip 
                label={relationshipLevel} 
                size="small" 
                color={
                  relationshipLevel === 'Expert' ? 'success' :
                  relationshipLevel === 'Advanced' ? 'primary' :
                  relationshipLevel === 'Developing' ? 'secondary' : 'default'
                }
              />
            </Stack>
          </Box>
          
          {onCreateCustomMilestone && (
            <Button 
              size="small" 
              startIcon={<AutoAwesome />}
              onClick={onCreateCustomMilestone}
            >
              Custom
            </Button>
          )}
        </Stack>
      </Box>

      {/* Progress Overview */}
      {showProgress && !compact && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="success.main">
                  {achievedBasic}/{totalBasicMilestones}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Basic
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(achievedBasic / totalBasicMilestones) * 100} 
                  color="success"
                  sx={{ mt: 1 }}
                />
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="primary.main">
                  {achievedAdvanced}/{totalAdvancedMilestones}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Advanced
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(achievedAdvanced / totalAdvancedMilestones) * 100} 
                  color="primary"
                  sx={{ mt: 1 }}
                />
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box textAlign="center">
                <Typography variant="h4" fontWeight="bold" color="warning.main">
                  {achievedExpert}/{totalExpertMilestones}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Expert
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(achievedExpert / totalExpertMilestones) * 100} 
                  color="warning"
                  sx={{ mt: 1 }}
                />
              </Box>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Milestones List */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        <Stack spacing={2}>
          {/* Achieved Milestones */}
          {milestones.length > 0 && (
            <>
              <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
                Achieved Milestones
              </Typography>
              {milestones
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .map((milestone, index) => {
                  const definition = getMilestoneDefinition(milestone.type);
                  
                  return (
                    <Fade in timeout={300 + index * 100} key={milestone.id}>
                      <Card
                        sx={{
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          background: `linear-gradient(135deg, ${alpha(definition?.color || theme.palette.primary.main, 0.1)} 0%, ${alpha(definition?.color || theme.palette.primary.main, 0.05)} 100%)`,
                          border: `1px solid ${alpha(definition?.color || theme.palette.primary.main, 0.2)}`,
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: 4,
                          },
                        }}
                        onClick={() => handleMilestoneClick(milestone)}
                      >
                        <CardContent sx={{ p: compact ? 2 : 3 }}>
                          <Stack direction="row" spacing={2} alignItems="flex-start">
                            <Avatar
                              sx={{
                                bgcolor: definition?.color || theme.palette.primary.main,
                                width: compact ? 40 : 48,
                                height: compact ? 40 : 48,
                              }}
                            >
                              {definition?.icon || <Star />}
                            </Avatar>
                            
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box>
                                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                                    {milestone.title}
                                  </Typography>
                                  <Typography 
                                    variant="body2" 
                                    color="text.secondary"
                                    sx={{ 
                                      display: '-webkit-box',
                                      WebkitLineClamp: compact ? 1 : 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                    }}
                                  >
                                    {milestone.description}
                                  </Typography>
                                </Box>
                                
                                <Stack alignItems="flex-end" spacing={1}>
                                  <Chip
                                    label={milestone.significance}
                                    size="small"
                                    color={milestone.significance === 'major' ? 'primary' : 'secondary'}
                                    icon={milestone.significance === 'major' ? <Star /> : undefined}
                                  />
                                  <Typography variant="caption" color="text.secondary">
                                    {getTimeAgo(milestone.timestamp)}
                                  </Typography>
                                </Stack>
                              </Stack>

                              {!compact && milestone.achievement && (
                                <Box sx={{ mt: 2, p: 1, bgcolor: alpha(theme.palette.success.main, 0.1), borderRadius: 1 }}>
                                  <Stack direction="row" spacing={1} alignItems="center">
                                    <Award sx={{ fontSize: 16, color: 'success.main' }} />
                                    <Typography variant="caption" color="success.main" fontWeight="bold">
                                      {milestone.achievement}
                                    </Typography>
                                  </Stack>
                                </Box>
                              )}
                            </Box>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Fade>
                  );
                })}
            </>
          )}

          {/* Upcoming Milestones */}
          {upcomingMilestones.length > 0 && !compact && (
            <>
              <Typography variant="subtitle1" fontWeight="bold" color="text.secondary" sx={{ mt: 2 }}>
                Upcoming Milestones
              </Typography>
              {upcomingMilestones.slice(0, 3).map((definition, index) => (
                <Card
                  key={definition.type}
                  sx={{
                    opacity: 0.7,
                    border: '1px dashed',
                    borderColor: 'divider',
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Avatar
                        sx={{
                          bgcolor: alpha(definition.color, 0.2),
                          color: definition.color,
                          width: 40,
                          height: 40,
                        }}
                      >
                        {definition.icon}
                      </Avatar>
                      
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {definition.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {definition.description}
                        </Typography>
                      </Box>
                      
                      <Chip
                        label={definition.requiredFor}
                        size="small"
                        variant="outlined"
                      />
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </>
          )}

          {/* Empty State */}
          {milestones.length === 0 && (
            <Box
              sx={{
                textAlign: 'center',
                py: 4,
                color: 'text.secondary',
              }}
            >
              <Star sx={{ fontSize: 64, mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" gutterBottom>
                No milestones yet
              </Typography>
              <Typography variant="body2">
                Keep talking and building your relationship to unlock milestones
              </Typography>
            </Box>
          )}
        </Stack>
      </Box>

      {/* Milestone Details Dialog */}
      <Dialog
        open={showDetails}
        onClose={() => setShowDetails(false)}
        maxWidth="sm"
        fullWidth
        TransitionComponent={Zoom}
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                sx={{
                  bgcolor: getMilestoneDefinition(selectedMilestone?.type!)?.color || theme.palette.primary.main,
                  width: 48,
                  height: 48,
                }}
              >
                {getMilestoneDefinition(selectedMilestone?.type!)?.icon || <Star />}
              </Avatar>
              <Box>
                <Typography variant="h6">
                  {selectedMilestone?.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedMilestone && format(parseISO(selectedMilestone.timestamp), 'PPp')}
                </Typography>
              </Box>
            </Stack>
            <IconButton onClick={() => setShowDetails(false)}>
              <Close />
            </IconButton>
          </Stack>
        </DialogTitle>
        
        <DialogContent>
          {selectedMilestone && (
            <Stack spacing={3}>
              <Typography variant="body1">
                {selectedMilestone.description}
              </Typography>

              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Significance
                  </Typography>
                  <Chip
                    label={selectedMilestone.significance}
                    color={selectedMilestone.significance === 'major' ? 'primary' : 'secondary'}
                    icon={selectedMilestone.significance === 'major' ? <Star /> : undefined}
                  />
                </Box>

                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Emotional Tone
                  </Typography>
                  <Chip
                    label={selectedMilestone.emotionalTone}
                    color={
                      selectedMilestone.emotionalTone === 'positive' ? 'success' :
                      selectedMilestone.emotionalTone === 'negative' ? 'error' : 'default'
                    }
                  />
                </Box>

                {selectedMilestone.achievement && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Achievement
                    </Typography>
                    <Typography variant="body2" color="success.main" fontWeight="bold">
                      {selectedMilestone.achievement}
                    </Typography>
                  </Box>
                )}

                {selectedMilestone.relatedMemories.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" gutterBottom>
                      Related Memories
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedMilestone.relatedMemories.length} memories associated with this milestone
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Stack>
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

export default RelationshipMilestones;