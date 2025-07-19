import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Tabs,
  Tab,
  Button,
  IconButton,
  Stack,
  TextField,
  InputAdornment,
  Chip,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  DatePicker,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Alert,
  Snackbar,
  Fade,
  CircularProgress,
  Card,
  CardContent,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Search,
  FilterList,
  Sort,
  ViewList,
  ViewModule,
  Timeline as TimelineIcon,
  CalendarToday,
  Analytics,
  Download,
  Upload,
  Add,
  Refresh,
  Share,
  Settings,
  Memory as MemoryIcon,
  Star,
  TrendingUp,
  EmojiEmotions,
  Close,
} from '@mui/icons-material';
import { LocalizationProvider, DatePicker as MuiDatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useParams } from 'react-router-dom';
import MemoryTimeline from '../components/MemoryTimeline';
import MemoryCard from '../components/MemoryCard';
import MemoryDetails from '../components/MemoryDetails';
import RelationshipMilestones from '../components/RelationshipMilestones';
import { useAppDispatch, useAppSelector } from '../../../store';
import {
  BaseMemory,
  EpisodicMemory,
  SemanticMemory,
  WorkingMemory,
  RelationshipMilestone,
  MemoryFilter,
  MemoryUIState,
  MemoryStats,
  MemoryAnalytics,
  ImportanceLevel,
  MemoryType,
} from '../types/memory.types';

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

const MemoryDashboard: React.FC = () => {
  const { companionId } = useParams<{ companionId: string }>();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  // State
  const [currentTab, setCurrentTab] = useState(0);
  const [viewMode, setViewMode] = useState<'timeline' | 'grid' | 'list'>('timeline');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMemory, setSelectedMemory] = useState<BaseMemory | null>(null);
  const [showMemoryDetails, setShowMemoryDetails] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Filter state
  const [activeFilter, setActiveFilter] = useState<MemoryFilter>({
    type: undefined,
    importance: undefined,
    tags: undefined,
    dateRange: undefined,
    participants: undefined,
    eventTypes: undefined,
    categories: undefined,
    emotionalContext: undefined,
  });

  // Mock data - in real app, this would come from API
  const [memories, setMemories] = useState<BaseMemory[]>([]);
  const [milestones, setMilestones] = useState<RelationshipMilestone[]>([]);
  const [stats, setStats] = useState<MemoryStats>({
    totalMemories: 0,
    workingMemorySize: 0,
    episodicMemorySize: 0,
    semanticMemorySize: 0,
    averageImportance: 0,
    memoryDensity: 0,
  });
  const [analytics, setAnalytics] = useState<MemoryAnalytics>({
    memoryCreationTrend: [],
    importanceDistribution: {} as Record<ImportanceLevel, number>,
    typeDistribution: {} as Record<MemoryType, number>,
    topTags: [],
    emotionalPatterns: [],
    milestoneProgress: [],
    relationshipDepth: {
      conversationsCount: 0,
      sharedExperiences: 0,
      conflictsResolved: 0,
      intimacyLevel: 0,
    },
  });

  // Load data on mount
  useEffect(() => {
    loadMemoryData();
  }, [companionId]);

  const loadMemoryData = async () => {
    setIsLoading(true);
    try {
      // Simulate API loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data - replace with actual API calls
      const mockMemories: BaseMemory[] = [
        {
          id: '1',
          content: 'We had our first conversation about your favorite books. You mentioned loving science fiction, especially Isaac Asimov.',
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          importance: 'high',
          accessCount: 5,
          lastAccessed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          tags: ['books', 'preferences', 'science fiction'],
          emotionalContext: 'curious',
          confidence: 0.95,
          eventType: 'conversation',
          participants: ['user', 'ai'],
        } as EpisodicMemory,
        {
          id: '2',
          content: 'User prefers coffee over tea, specifically dark roast with minimal sugar.',
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          importance: 'medium',
          accessCount: 3,
          tags: ['preferences', 'drinks', 'coffee'],
          confidence: 0.9,
          category: 'preferences',
          subcategory: 'beverages',
          relationships: {},
          evidenceCount: 2,
          conflictingEvidence: 0,
        } as SemanticMemory,
      ];

      const mockMilestones: RelationshipMilestone[] = [
        {
          id: 'milestone-1',
          type: 'first_conversation',
          title: 'First Hello',
          description: 'Our very first conversation together',
          timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          significance: 'major',
          relatedMemories: ['1'],
          emotionalTone: 'positive',
          achievement: 'Started your AI companion journey!',
          celebration: true,
        },
      ];

      setMemories(mockMemories);
      setMilestones(mockMilestones);
      setStats({
        totalMemories: mockMemories.length,
        workingMemorySize: 0,
        episodicMemorySize: mockMemories.filter(m => 'eventType' in m).length,
        semanticMemorySize: mockMemories.filter(m => 'category' in m).length,
        averageImportance: 0.7,
        memoryDensity: 2.5,
      });

    } catch (error) {
      setNotification({ message: 'Failed to load memories', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleMemorySelect = (memory: BaseMemory) => {
    setSelectedMemory(memory);
    setShowMemoryDetails(true);
  };

  const handleMilestoneSelect = (milestone: RelationshipMilestone) => {
    // Find related memories and show first one
    const relatedMemory = memories.find(m => milestone.relatedMemories.includes(m.id));
    if (relatedMemory) {
      handleMemorySelect(relatedMemory);
    }
  };

  const handleFilterChange = (newFilter: Partial<MemoryFilter>) => {
    setActiveFilter({ ...activeFilter, ...newFilter });
  };

  const clearFilters = () => {
    setActiveFilter({});
    setSearchQuery('');
  };

  const filteredMemories = memories.filter(memory => {
    // Search query
    if (searchQuery && !memory.content.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Type filter
    if (activeFilter.type?.length) {
      const memoryType = 'eventType' in memory ? 'episodic' : 
                        'category' in memory ? 'semantic' : 'working';
      if (!activeFilter.type.includes(memoryType)) return false;
    }

    // Importance filter
    if (activeFilter.importance?.length && !activeFilter.importance.includes(memory.importance)) {
      return false;
    }

    // Tags filter
    if (activeFilter.tags?.length) {
      const hasMatchingTag = activeFilter.tags.some(tag => 
        memory.tags.some(memoryTag => memoryTag.toLowerCase().includes(tag.toLowerCase()))
      );
      if (!hasMatchingTag) return false;
    }

    return true;
  });

  const getMemoryType = (memory: BaseMemory): MemoryType => {
    if ('eventType' in memory) return 'episodic';
    if ('category' in memory) return 'semantic';
    return 'working';
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          pt: 3,
        }}
      >
        <Container maxWidth="xl">
          {/* Header */}
          <Box mb={3}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="h4" fontWeight="bold" color="white" gutterBottom>
                  Memory & Relationship Dashboard
                </Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Track memories, milestones, and relationship growth
                </Typography>
              </Box>
              
              <Stack direction="row" spacing={2}>
                <Button
                  variant="outlined"
                  startIcon={<Upload />}
                  sx={{ color: 'white', borderColor: 'white' }}
                >
                  Import
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  sx={{ color: 'white', borderColor: 'white' }}
                >
                  Export
                </Button>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => setShowCreateDialog(true)}
                  sx={{ bgcolor: 'white', color: 'primary.main' }}
                >
                  New Memory
                </Button>
              </Stack>
            </Stack>
          </Box>

          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography color="text.secondary" gutterBottom>
                        Total Memories
                      </Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {stats.totalMemories}
                      </Typography>
                    </Box>
                    <MemoryIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography color="text.secondary" gutterBottom>
                        Milestones
                      </Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {milestones.length}
                      </Typography>
                    </Box>
                    <Star sx={{ fontSize: 40, color: 'warning.main' }} />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography color="text.secondary" gutterBottom>
                        Relationship Level
                      </Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {Math.round(analytics.relationshipDepth.intimacyLevel)}%
                      </Typography>
                    </Box>
                    <TrendingUp sx={{ fontSize: 40, color: 'success.main' }} />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography color="text.secondary" gutterBottom>
                        Daily Activity
                      </Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {stats.memoryDensity.toFixed(1)}
                      </Typography>
                    </Box>
                    <Analytics sx={{ fontSize: 40, color: 'info.main' }} />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Main Content */}
          <Paper sx={{ minHeight: '70vh', display: 'flex', flexDirection: 'column' }}>
            {/* Toolbar */}
            <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Tabs value={currentTab} onChange={handleTabChange}>
                  <Tab icon={<TimelineIcon />} label="Timeline" />
                  <Tab icon={<Star />} label="Milestones" />
                  <Tab icon={<ViewModule />} label="Browse" />
                  <Tab icon={<Analytics />} label="Analytics" />
                </Tabs>

                <Stack direction="row" spacing={1} alignItems="center">
                  {/* Search */}
                  <TextField
                    size="small"
                    placeholder="Search memories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ width: 200 }}
                  />

                  {/* Filters */}
                  <IconButton
                    onClick={(e) => setFilterAnchorEl(e.currentTarget)}
                    color={Object.values(activeFilter).some(v => v !== undefined) ? 'primary' : 'default'}
                  >
                    <FilterList />
                  </IconButton>

                  {/* View Mode (for browse tab) */}
                  {currentTab === 2 && (
                    <Stack direction="row">
                      <IconButton
                        onClick={() => setViewMode('timeline')}
                        color={viewMode === 'timeline' ? 'primary' : 'default'}
                      >
                        <TimelineIcon />
                      </IconButton>
                      <IconButton
                        onClick={() => setViewMode('grid')}
                        color={viewMode === 'grid' ? 'primary' : 'default'}
                      >
                        <ViewModule />
                      </IconButton>
                      <IconButton
                        onClick={() => setViewMode('list')}
                        color={viewMode === 'list' ? 'primary' : 'default'}
                      >
                        <ViewList />
                      </IconButton>
                    </Stack>
                  )}

                  <IconButton onClick={loadMemoryData}>
                    <Refresh />
                  </IconButton>
                </Stack>
              </Stack>

              {/* Active Filters */}
              {Object.values(activeFilter).some(v => v !== undefined) && (
                <Box sx={{ mt: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Typography variant="body2" color="text.secondary">
                      Filters:
                    </Typography>
                    {activeFilter.type?.map(type => (
                      <Chip
                        key={type}
                        label={type}
                        size="small"
                        onDelete={() => handleFilterChange({ type: activeFilter.type?.filter(t => t !== type) })}
                      />
                    ))}
                    {activeFilter.importance?.map(imp => (
                      <Chip
                        key={imp}
                        label={imp}
                        size="small"
                        onDelete={() => handleFilterChange({ importance: activeFilter.importance?.filter(i => i !== imp) })}
                      />
                    ))}
                    <Button size="small" onClick={clearFilters}>
                      Clear All
                    </Button>
                  </Stack>
                </Box>
              )}
            </Box>

            {/* Content */}
            <Box sx={{ flex: 1, overflow: 'hidden' }}>
              {isLoading ? (
                <Box display="flex" justifyContent="center" alignItems="center" height="400px">
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  {/* Timeline Tab */}
                  <TabPanel value={currentTab} index={0}>
                    <MemoryTimeline
                      memories={filteredMemories.filter(m => getMemoryType(m) !== 'working') as (EpisodicMemory | SemanticMemory)[]}
                      milestones={milestones}
                      onMemorySelect={handleMemorySelect}
                      onMilestoneSelect={handleMilestoneSelect}
                      filter={activeFilter}
                      groupBy="daily"
                      showMilestones={true}
                      interactive={true}
                    />
                  </TabPanel>

                  {/* Milestones Tab */}
                  <TabPanel value={currentTab} index={1}>
                    <RelationshipMilestones
                      milestones={milestones}
                      analytics={analytics}
                      onMilestoneClick={handleMilestoneSelect}
                      onCreateCustomMilestone={() => setShowCreateDialog(true)}
                      showProgress={true}
                    />
                  </TabPanel>

                  {/* Browse Tab */}
                  <TabPanel value={currentTab} index={2}>
                    <Box sx={{ p: 2 }}>
                      {viewMode === 'grid' ? (
                        <Grid container spacing={2}>
                          {filteredMemories.map(memory => (
                            <Grid item xs={12} sm={6} md={4} key={memory.id}>
                              <MemoryCard
                                memory={memory}
                                type={getMemoryType(memory)}
                                onClick={() => handleMemorySelect(memory)}
                                showActions={true}
                              />
                            </Grid>
                          ))}
                        </Grid>
                      ) : viewMode === 'list' ? (
                        <Stack spacing={1}>
                          {filteredMemories.map(memory => (
                            <MemoryCard
                              key={memory.id}
                              memory={memory}
                              type={getMemoryType(memory)}
                              onClick={() => handleMemorySelect(memory)}
                              compact={true}
                              showActions={true}
                            />
                          ))}
                        </Stack>
                      ) : (
                        <MemoryTimeline
                          memories={filteredMemories.filter(m => getMemoryType(m) !== 'working') as (EpisodicMemory | SemanticMemory)[]}
                          milestones={milestones}
                          onMemorySelect={handleMemorySelect}
                          onMilestoneSelect={handleMilestoneSelect}
                          filter={activeFilter}
                          groupBy="daily"
                          showMilestones={false}
                          interactive={true}
                        />
                      )}
                    </Box>
                  </TabPanel>

                  {/* Analytics Tab */}
                  <TabPanel value={currentTab} index={3}>
                    <Box sx={{ p: 3 }}>
                      <Typography variant="h6" gutterBottom>
                        Memory Analytics
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Analytics and insights coming soon...
                      </Typography>
                    </Box>
                  </TabPanel>
                </>
              )}
            </Box>
          </Paper>

          {/* Filter Menu */}
          <Menu
            anchorEl={filterAnchorEl}
            open={Boolean(filterAnchorEl)}
            onClose={() => setFilterAnchorEl(null)}
          >
            <MenuItem>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  multiple
                  value={activeFilter.type || []}
                  onChange={(e) => handleFilterChange({ type: e.target.value as MemoryType[] })}
                  label="Type"
                >
                  <MenuItem value="episodic">Episodic</MenuItem>
                  <MenuItem value="semantic">Semantic</MenuItem>
                  <MenuItem value="working">Working</MenuItem>
                </Select>
              </FormControl>
            </MenuItem>
            <MenuItem>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Importance</InputLabel>
                <Select
                  multiple
                  value={activeFilter.importance || []}
                  onChange={(e) => handleFilterChange({ importance: e.target.value as ImportanceLevel[] })}
                  label="Importance"
                >
                  <MenuItem value="critical">Critical</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                </Select>
              </FormControl>
            </MenuItem>
          </Menu>

          {/* Memory Details Dialog */}
          {selectedMemory && (
            <MemoryDetails
              memory={selectedMemory}
              type={getMemoryType(selectedMemory)}
              onEdit={() => {
                setShowMemoryDetails(false);
                // Handle edit
              }}
              onDelete={() => {
                setShowMemoryDetails(false);
                // Handle delete
              }}
              onClose={() => setShowMemoryDetails(false)}
              relatedMemories={[]}
              insights={[]}
            />
          )}

          {/* Notification Snackbar */}
          <Snackbar
            open={!!notification}
            autoHideDuration={6000}
            onClose={() => setNotification(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            {notification && (
              <Alert severity={notification.type} onClose={() => setNotification(null)}>
                {notification.message}
              </Alert>
            )}
          </Snackbar>
        </Container>
      </Box>
    </LocalizationProvider>
  );
};

export default MemoryDashboard;