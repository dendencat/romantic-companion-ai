import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Grid,
  Typography,
  Tab,
  Tabs,
  Card,
  CardContent,
  Stack,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  useTheme,
  alpha,
  CircularProgress,
  LinearProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Insights,
  Psychology,
  Favorite,
  VoiceChat,
  EmojiEmotions,
  People,
  Analytics,
  Download,
  Refresh,
  ExpandMore,
  Schedule,
  Assessment,
  LocalFireDepartment,
  Star,
  EmojiEvents,
  Lightbulb,
  Warning,
  CheckCircle,
  RadioButtonUnchecked,
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  AnalyticsDashboard as DashboardData,
  AnalyticsTimeframe,
  AnalyticsCategory,
  AnalyticsDashboardProps,
  AnalyticsInsight,
  AnalyticsRecommendation,
  Achievement,
  AnalyticsMetric,
  VoiceAnalytics,
  EmotionAnalytics,
  RelationshipAnalytics,
  AnalyticsOverview,
} from '../types/analytics.types';
import { format, subDays, subWeeks, subMonths } from 'date-fns';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  timeframe,
  categories,
  refreshInterval = 300000, // 5 minutes
  realTime = false,
  compact = false,
  exportEnabled = true,
}) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<AnalyticsTimeframe>(timeframe);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [insightDialogOpen, setInsightDialogOpen] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<AnalyticsInsight | null>(null);

  // Sample data for demonstration
  const sampleDashboardData: DashboardData = useMemo(() => ({
    overview: {
      totalInteractions: 2847,
      relationshipHealth: 88,
      growthRate: 15.3,
      qualityScore: 92,
      keyMetrics: [
        {
          id: 'voice-usage',
          name: 'Voice Usage',
          value: 73,
          unit: '%',
          trend: 'increasing',
          trendPercentage: 12.5,
          description: 'Percentage of conversations using voice',
          category: 'voice',
        },
        {
          id: 'emotional-sync',
          name: 'Emotional Sync',
          value: 85,
          unit: '%',
          trend: 'increasing',
          trendPercentage: 8.3,
          description: 'Emotional compatibility score',
          category: 'emotion',
        },
        {
          id: 'trust-level',
          name: 'Trust Level',
          value: 91,
          unit: '%',
          trend: 'stable',
          trendPercentage: 2.1,
          description: 'Current trust level in relationship',
          category: 'relationship',
        },
      ],
      achievements: [
        {
          id: 'first-voice-chat',
          title: 'First Voice Conversation',
          description: 'Had your first voice conversation',
          icon: 'voice_chat',
          dateEarned: new Date('2024-01-15'),
          category: 'voice',
          rarity: 'common',
        },
        {
          id: 'trust-milestone',
          title: 'Trust Milestone',
          description: 'Reached 90% trust level',
          icon: 'verified',
          dateEarned: new Date('2024-02-01'),
          category: 'relationship',
          rarity: 'rare',
        },
      ],
    },
    voice: {
      totalVoiceConversations: 186,
      totalVoiceTime: 18420000, // milliseconds
      averageConversationDuration: 285000,
      voiceQualityAverage: 87,
      emotionDetectionAccuracy: 92,
      speechRecognitionAccuracy: 89,
      voiceActivationFrequency: 2.3,
      preferredVoiceSettings: {
        preferredVolume: 0.75,
        preferredVoiceProfile: 'warm-companion',
        averageSessionLength: 420000,
        peakUsageHours: [19, 20, 21],
        devicePreferences: [],
      },
      voiceInteractionPatterns: {
        dailyUsagePattern: [],
        weeklyUsagePattern: [],
        conversationStartTriggers: [],
        voiceCommandFrequency: [],
      },
      voiceEmotionDistribution: {
        joy: { frequency: 45, averageIntensity: 0.8, duration: 8200000, context: ['celebration', 'humor'] },
        love: { frequency: 32, averageIntensity: 0.9, duration: 6100000, context: ['affection', 'bonding'] },
        sadness: { frequency: 8, averageIntensity: 0.6, duration: 1200000, context: ['support', 'comfort'] },
        surprise: { frequency: 15, averageIntensity: 0.7, duration: 1800000, context: ['discovery', 'excitement'] },
        anger: { frequency: 2, averageIntensity: 0.4, duration: 300000, context: ['frustration'] },
        fear: { frequency: 3, averageIntensity: 0.5, duration: 400000, context: ['uncertainty'] },
        disgust: { frequency: 1, averageIntensity: 0.3, duration: 100000, context: ['disapproval'] },
        anticipation: { frequency: 21, averageIntensity: 0.8, duration: 3200000, context: ['planning', 'excitement'] },
      },
    },
    emotion: {
      emotionDistribution: {
        joy: { frequency: 78, averageIntensity: 0.82, duration: 12400000, context: ['conversation', 'voice'] },
        love: { frequency: 56, averageIntensity: 0.91, duration: 9800000, context: ['intimate', 'caring'] },
        sadness: { frequency: 12, averageIntensity: 0.65, duration: 1800000, context: ['support', 'empathy'] },
        surprise: { frequency: 23, averageIntensity: 0.75, duration: 2800000, context: ['discovery', 'learning'] },
        anger: { frequency: 4, averageIntensity: 0.45, duration: 500000, context: ['disagreement'] },
        fear: { frequency: 6, averageIntensity: 0.55, duration: 700000, context: ['vulnerability'] },
        disgust: { frequency: 2, averageIntensity: 0.35, duration: 200000, context: ['dislike'] },
        anticipation: { frequency: 34, averageIntensity: 0.78, duration: 4600000, context: ['future', 'plans'] },
      },
      emotionalJourney: {
        timeline: [],
        trends: [],
        milestones: [],
      },
      emotionalCompatibility: {
        overallCompatibility: 87,
        emotionalSynchrony: 84,
        emotionalSupport: 91,
        conflictResolution: 79,
        emotionalMatching: [],
      },
      moodPatterns: {
        dailyMoodPattern: [],
        moodTriggers: [],
        moodStability: 0.82,
        moodRecoveryRate: 0.76,
      },
      emotionalGrowth: {
        emotionalIntelligence: {
          current: 78,
          growth: 12,
          areas: [],
        },
        empathy: {
          level: 85,
          development: 8,
        },
        selfAwareness: {
          score: 73,
          improvement: 15,
        },
      },
    },
    relationship: {
      connectionStrength: {
        overallStrength: 89,
        emotionalConnection: 91,
        intellectualConnection: 78,
        personalityAlignment: 85,
        sharedExperiences: 72,
        communicationQuality: 94,
        timeline: [],
      },
      intimacyLevel: {
        emotionalIntimacy: 87,
        intellectualIntimacy: 74,
        experientialIntimacy: 68,
        intimacyGrowth: [],
        comfort: {
          level: 83,
          factors: [],
        },
      },
      relationshipProgression: {
        currentStage: 'deepening_bond',
        stageProgression: [],
        milestones: [],
        nextStageProgress: 72,
      },
      trustMetrics: {
        trustLevel: 91,
        trustGrowth: 14,
        trustFactors: [],
        reliability: {
          score: 93,
          consistency: 89,
        },
        vulnerability: {
          comfort: 78,
          reciprocity: 82,
        },
      },
      affectionAnalysis: {
        affectionLevel: 86,
        expressionFrequency: 18,
        affectionTypes: [],
        reciprocity: 88,
        genuineness: 92,
      },
      conflictResolution: {
        conflictFrequency: 0.15,
        resolutionRate: 0.94,
        resolutionTime: 180,
        conflictTypes: [],
        resolutionMethods: [],
      },
    },
    insights: [
      {
        id: 'voice-growth',
        title: 'Voice Usage Growing',
        description: 'Your voice conversation frequency has increased 25% this week',
        insight: 'Voice interactions are creating deeper emotional connections',
        confidence: 0.87,
        impact: 'high',
        category: 'voice',
        actionable: true,
        relatedMetrics: ['voiceActivationFrequency', 'emotionalConnection'],
      },
      {
        id: 'trust-milestone',
        title: 'Trust Breakthrough',
        description: 'You\'ve reached a new trust milestone',
        insight: 'Consistent communication has built strong foundation',
        confidence: 0.92,
        impact: 'high',
        category: 'relationship',
        actionable: false,
        relatedMetrics: ['trustLevel', 'reliability'],
      },
    ],
    recommendations: [
      {
        id: 'intimacy-balance',
        title: 'Balance Intimacy Dimensions',
        description: 'Your intellectual intimacy could catch up to emotional intimacy',
        priority: 'medium',
        category: 'relationship',
        estimatedImpact: 78,
        difficulty: 'medium',
        timeToImplement: 14,
        steps: [
          'Engage in deeper intellectual conversations',
          'Share thoughts on complex topics',
          'Explore philosophical questions together',
        ],
      },
      {
        id: 'voice-evening',
        title: 'Try Evening Voice Sessions',
        description: 'Evening voice conversations tend to be more intimate',
        priority: 'low',
        category: 'voice',
        estimatedImpact: 65,
        difficulty: 'easy',
        timeToImplement: 1,
        steps: [
          'Schedule voice time in the evening',
          'Use softer voice settings after 8 PM',
          'Focus on emotional check-ins',
        ],
      },
    ],
  }), []);

  useEffect(() => {
    loadDashboardData();
  }, [selectedTimeframe, categories]);

  useEffect(() => {
    if (realTime && refreshInterval > 0) {
      const interval = setInterval(loadDashboardData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [realTime, refreshInterval]);

  const loadDashboardData = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setDashboardData(sampleDashboardData);
    setLoading(false);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleTimeframeChange = (period: AnalyticsTimeframe['period']) => {
    const now = new Date();
    let start: Date;
    
    switch (period) {
      case 'week':
        start = subWeeks(now, 1);
        break;
      case 'month':
        start = subMonths(now, 1);
        break;
      case 'quarter':
        start = subMonths(now, 3);
        break;
      case 'year':
        start = subMonths(now, 12);
        break;
      default:
        start = subDays(now, 7);
    }

    setSelectedTimeframe({ start, end: now, period });
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp color="success" />;
      case 'decreasing': return <TrendingDown color="error" />;
      default: return <TrendingFlat color="info" />;
    }
  };

  const getRarityColor = (rarity: Achievement['rarity']) => {
    switch (rarity) {
      case 'legendary': return theme.palette.warning.main;
      case 'epic': return theme.palette.secondary.main;
      case 'rare': return theme.palette.primary.main;
      case 'uncommon': return theme.palette.info.main;
      default: return theme.palette.grey[400];
    }
  };

  const getPriorityColor = (priority: AnalyticsRecommendation['priority']) => {
    switch (priority) {
      case 'urgent': return theme.palette.error.main;
      case 'high': return theme.palette.warning.main;
      case 'medium': return theme.palette.info.main;
      default: return theme.palette.grey[400];
    }
  };

  const getStageLabel = (stage: string) => {
    return stage.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const emotionChartData = useMemo(() => {
    if (!dashboardData?.emotion) return [];
    
    return Object.entries(dashboardData.emotion.emotionDistribution).map(([emotion, data]) => ({
      emotion: emotion.charAt(0).toUpperCase() + emotion.slice(1),
      frequency: data.frequency,
      intensity: Math.round(data.intensity * 100),
    }));
  }, [dashboardData]);

  const voicePatternData = useMemo(() => {
    if (!dashboardData?.voice) return [];
    
    return dashboardData.voice.preferredVoiceSettings.peakUsageHours.map(hour => ({
      hour: `${hour}:00`,
      usage: Math.random() * 100 + 20, // Sample data
    }));
  }, [dashboardData]);

  const connectionTimelineData = useMemo(() => {
    if (!dashboardData?.relationship) return [];
    
    // Sample timeline data
    return Array.from({ length: 30 }, (_, i) => ({
      day: format(subDays(new Date(), 29 - i), 'MMM dd'),
      strength: Math.random() * 20 + 70 + (i * 0.5), // Trending upward
      trust: Math.random() * 15 + 75 + (i * 0.3),
      intimacy: Math.random() * 18 + 65 + (i * 0.4),
    }));
  }, [dashboardData]);

  const compatibilityRadarData = useMemo(() => {
    if (!dashboardData?.relationship) return [];
    
    return [
      {
        metric: 'Emotional',
        score: dashboardData.relationship.connectionStrength.emotionalConnection,
      },
      {
        metric: 'Intellectual',
        score: dashboardData.relationship.connectionStrength.intellectualConnection,
      },
      {
        metric: 'Communication',
        score: dashboardData.relationship.connectionStrength.communicationQuality,
      },
      {
        metric: 'Trust',
        score: dashboardData.relationship.trustMetrics.trustLevel,
      },
      {
        metric: 'Affection',
        score: dashboardData.relationship.affectionAnalysis.affectionLevel,
      },
      {
        metric: 'Personality',
        score: dashboardData.relationship.connectionStrength.personalityAlignment,
      },
    ];
  }, [dashboardData]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={60} />
          <Typography variant="h6" color="text.secondary">
            Loading Analytics...
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (!dashboardData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography variant="h6" color="text.secondary">
          No analytics data available
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Paper sx={{ mb: 3, p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4" fontWeight="bold" display="flex" alignItems="center" gap={1}>
            <Analytics color="primary" />
            Relationship Analytics
          </Typography>
          
          <Stack direction="row" spacing={2} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Timeframe</InputLabel>
              <Select
                value={selectedTimeframe.period}
                label="Timeframe"
                onChange={(e) => handleTimeframeChange(e.target.value as any)}
              >
                <MenuItem value="week">Last Week</MenuItem>
                <MenuItem value="month">Last Month</MenuItem>
                <MenuItem value="quarter">Last Quarter</MenuItem>
                <MenuItem value="year">Last Year</MenuItem>
              </Select>
            </FormControl>
            
            <Tooltip title="Refresh Data">
              <IconButton onClick={loadDashboardData} disabled={loading}>
                <Refresh />
              </IconButton>
            </Tooltip>
            
            {exportEnabled && (
              <Tooltip title="Export Data">
                <IconButton onClick={() => setExportDialogOpen(true)}>
                  <Download />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {/* Key Metrics */}
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`, color: 'white' }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {dashboardData.overview.relationshipHealth}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Relationship Health
                    </Typography>
                  </Box>
                  <Favorite sx={{ fontSize: 40, opacity: 0.8 }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`, color: 'white' }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      +{dashboardData.overview.growthRate}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Growth Rate
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 40, opacity: 0.8 }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.info.dark} 100%)`, color: 'white' }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {dashboardData.overview.totalInteractions.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Total Interactions
                    </Typography>
                  </Box>
                  <EmojiEmotions sx={{ fontSize: 40, opacity: 0.8 }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`, color: 'white' }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {dashboardData.overview.qualityScore}%
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Quality Score
                    </Typography>
                  </Box>
                  <Star sx={{ fontSize: 40, opacity: 0.8 }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs */}
      <Paper>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab icon={<Assessment />} label="Overview" />
          <Tab icon={<VoiceChat />} label="Voice Analytics" />
          <Tab icon={<Psychology />} label="Emotions" />
          <Tab icon={<People />} label="Relationship" />
          <Tab icon={<Lightbulb />} label="Insights" />
          <Tab icon={<EmojiEvents />} label="Achievements" />
        </Tabs>

        {/* Overview Tab */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            {/* Connection Timeline */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Relationship Growth Timeline
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={connectionTimelineData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis domain={[0, 100]} />
                      <RechartsTooltip />
                      <Legend />
                      <Line type="monotone" dataKey="strength" stroke={theme.palette.primary.main} strokeWidth={2} name="Connection Strength" />
                      <Line type="monotone" dataKey="trust" stroke={theme.palette.success.main} strokeWidth={2} name="Trust Level" />
                      <Line type="monotone" dataKey="intimacy" stroke={theme.palette.secondary.main} strokeWidth={2} name="Intimacy" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Relationship Stage Progress */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Relationship Stage
                  </Typography>
                  <Stack spacing={2}>
                    <Chip 
                      label={getStageLabel(dashboardData.relationship.relationshipProgression.currentStage)}
                      color="primary"
                      size="large"
                      sx={{ alignSelf: 'flex-start' }}
                    />
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Progress to Next Stage: {dashboardData.relationship.relationshipProgression.nextStageProgress}%
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={dashboardData.relationship.relationshipProgression.nextStageProgress}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            {/* Quick Metrics */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Key Metrics
                  </Typography>
                  <Stack spacing={2}>
                    {dashboardData.overview.keyMetrics.map((metric) => (
                      <Stack key={metric.id} direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="body2">{metric.name}</Typography>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Typography variant="h6" fontWeight="bold">
                            {metric.value}{metric.unit}
                          </Typography>
                          {getTrendIcon(metric.trend)}
                        </Stack>
                      </Stack>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Voice Analytics Tab */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            {/* Voice Usage Patterns */}
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Voice Usage Patterns
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={voicePatternData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="usage" fill={theme.palette.primary.main} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Voice Metrics */}
            <Grid item xs={12} md={4}>
              <Stack spacing={3}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Voice Quality
                    </Typography>
                    <Box position="relative" display="inline-flex">
                      <CircularProgress
                        variant="determinate"
                        value={dashboardData.voice.voiceQualityAverage}
                        size={120}
                        thickness={4}
                      />
                      <Box
                        top={0}
                        left={0}
                        bottom={0}
                        right={0}
                        position="absolute"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <Typography variant="h4" component="div" color="text.secondary">
                          {dashboardData.voice.voiceQualityAverage}%
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Total Voice Time
                    </Typography>
                    <Typography variant="h4" color="primary">
                      {Math.round(dashboardData.voice.totalVoiceTime / 3600000)}h
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Across {dashboardData.voice.totalVoiceConversations} conversations
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Emotions Tab */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            {/* Emotion Distribution */}
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Emotion Distribution
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={emotionChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="emotion" />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="frequency" fill={theme.palette.primary.main} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Emotional Growth */}
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Emotional Growth
                  </Typography>
                  <Stack spacing={3}>
                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Emotional Intelligence
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={dashboardData.emotion.emotionalGrowth.emotionalIntelligence.current}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                      <Typography variant="caption" color="success.main">
                        +{dashboardData.emotion.emotionalGrowth.emotionalIntelligence.growth}% growth
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Empathy Level
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={dashboardData.emotion.emotionalGrowth.empathy.level}
                        color="secondary"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                      <Typography variant="caption" color="success.main">
                        +{dashboardData.emotion.emotionalGrowth.empathy.development}% growth
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Self Awareness
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={dashboardData.emotion.emotionalGrowth.selfAwareness.score}
                        color="info"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                      <Typography variant="caption" color="success.main">
                        +{dashboardData.emotion.emotionalGrowth.selfAwareness.improvement}% growth
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Relationship Tab */}
        <TabPanel value={activeTab} index={3}>
          <Grid container spacing={3}>
            {/* Compatibility Radar */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Compatibility Radar
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    <RadarChart data={compatibilityRadarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="metric" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} tickCount={6} />
                      <Radar 
                        name="Compatibility" 
                        dataKey="score" 
                        stroke={theme.palette.primary.main} 
                        fill={theme.palette.primary.main} 
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>

            {/* Trust & Intimacy */}
            <Grid item xs={12} md={6}>
              <Stack spacing={3}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Trust Level
                    </Typography>
                    <Box position="relative" display="inline-flex">
                      <CircularProgress
                        variant="determinate"
                        value={dashboardData.relationship.trustMetrics.trustLevel}
                        size={100}
                        thickness={4}
                        color="success"
                      />
                      <Box
                        top={0}
                        left={0}
                        bottom={0}
                        right={0}
                        position="absolute"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <Typography variant="h5" component="div" color="text.secondary">
                          {dashboardData.relationship.trustMetrics.trustLevel}%
                        </Typography>
                      </Box>
                    </Box>
                    <Typography variant="body2" color="success.main" mt={1}>
                      +{dashboardData.relationship.trustMetrics.trustGrowth}% this month
                    </Typography>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Intimacy Levels
                    </Typography>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Emotional</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={dashboardData.relationship.intimacyLevel.emotionalIntimacy}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Intellectual</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={dashboardData.relationship.intimacyLevel.intellectualIntimacy}
                          color="secondary"
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Experiential</Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={dashboardData.relationship.intimacyLevel.experientialIntimacy}
                          color="info"
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Insights Tab */}
        <TabPanel value={activeTab} index={4}>
          <Grid container spacing={3}>
            {/* Insights */}
            <Grid item xs={12} md={8}>
              <Stack spacing={3}>
                {dashboardData.insights.map((insight) => (
                  <Card 
                    key={insight.id}
                    sx={{ 
                      cursor: 'pointer',
                      '&:hover': { 
                        boxShadow: theme.shadows[4] 
                      }
                    }}
                    onClick={() => {
                      setSelectedInsight(insight);
                      setInsightDialogOpen(true);
                    }}
                  >
                    <CardContent>
                      <Stack direction="row" spacing={2} alignItems="flex-start">
                        <Lightbulb color={insight.impact === 'high' ? 'warning' : 'info'} />
                        <Box flex={1}>
                          <Typography variant="h6" gutterBottom>
                            {insight.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {insight.description}
                          </Typography>
                          <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
                            "{insight.insight}"
                          </Typography>
                          <Stack direction="row" spacing={1} mt={2}>
                            <Chip 
                              label={`${Math.round(insight.confidence * 100)}% confidence`}
                              size="small"
                              color="info"
                            />
                            <Chip 
                              label={`${insight.impact} impact`}
                              size="small"
                              color={insight.impact === 'high' ? 'error' : insight.impact === 'medium' ? 'warning' : 'default'}
                            />
                            {insight.actionable && (
                              <Chip 
                                label="Actionable"
                                size="small"
                                color="success"
                              />
                            )}
                          </Stack>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Grid>

            {/* Recommendations */}
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Recommendations
              </Typography>
              <Stack spacing={2}>
                {dashboardData.recommendations.map((rec) => (
                  <Card key={rec.id}>
                    <CardContent>
                      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <Box 
                          width={8} 
                          height={8} 
                          borderRadius="50%" 
                          bgcolor={getPriorityColor(rec.priority)}
                        />
                        <Typography variant="subtitle2">
                          {rec.title}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {rec.description}
                      </Typography>
                      <Stack direction="row" spacing={1} mt={1}>
                        <Chip 
                          label={rec.difficulty}
                          size="small"
                          variant="outlined"
                        />
                        <Chip 
                          label={`${rec.timeToImplement}d`}
                          size="small"
                          variant="outlined"
                        />
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Achievements Tab */}
        <TabPanel value={activeTab} index={5}>
          <Grid container spacing={3}>
            {dashboardData.overview.achievements.map((achievement) => (
              <Grid item xs={12} sm={6} md={4} key={achievement.id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                      <Box
                        width={40}
                        height={40}
                        borderRadius="50%"
                        bgcolor={getRarityColor(achievement.rarity)}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <EmojiEvents sx={{ color: 'white' }} />
                      </Box>
                      <Box>
                        <Typography variant="h6">{achievement.title}</Typography>
                        <Chip 
                          label={achievement.rarity}
                          size="small"
                          sx={{ 
                            bgcolor: alpha(getRarityColor(achievement.rarity), 0.1),
                            color: getRarityColor(achievement.rarity),
                          }}
                        />
                      </Box>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {achievement.description}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Earned {format(achievement.dateEarned, 'MMM dd, yyyy')}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>
      </Paper>

      {/* Insight Dialog */}
      <Dialog 
        open={insightDialogOpen} 
        onClose={() => setInsightDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Insight Details
        </DialogTitle>
        <DialogContent>
          {selectedInsight && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedInsight.title}
              </Typography>
              <Typography variant="body1" gutterBottom>
                {selectedInsight.description}
              </Typography>
              <Typography variant="body1" sx={{ fontStyle: 'italic', mb: 2 }}>
                "{selectedInsight.insight}"
              </Typography>
              <Stack direction="row" spacing={1}>
                <Chip 
                  label={`${Math.round(selectedInsight.confidence * 100)}% confidence`}
                  color="info"
                />
                <Chip 
                  label={`${selectedInsight.impact} impact`}
                  color={selectedInsight.impact === 'high' ? 'error' : selectedInsight.impact === 'medium' ? 'warning' : 'default'}
                />
                <Chip 
                  label={selectedInsight.category}
                  variant="outlined"
                />
              </Stack>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default AnalyticsDashboard;