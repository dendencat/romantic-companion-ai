import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Stack,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  alpha,
  Tab,
  Tabs,
  TextField,
  InputAdornment,
  Tooltip,
  LinearProgress,
  Avatar,
  Badge,
  Fab,
} from '@mui/material';
import {
  Search,
  FilterList,
  PlayArrow,
  Info,
  Star,
  Schedule,
  People,
  VoiceChat,
  Psychology,
  EmojiEmotions,
  TheaterComedy,
  AutoStories,
  Favorite,
  HelpOutline,
  CompareArrows,
  Close,
  Refresh,
  TrendingUp,
  EmojiEvents,
  Lightbulb,
  MusicNote,
} from '@mui/icons-material';
import {
  GameConfig,
  GameCategory,
  GameDifficulty,
  GameLobbyProps,
  RelationshipImpact,
} from '../types/games.types';
import { PersonalityProfile } from '../../personality/types/personality.types';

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

const VoiceGamesLobby: React.FC<GameLobbyProps> = ({
  onGameSelect,
  personality,
  recommendations = [],
  favoriteGames = [],
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty | 'all'>('all');
  const [selectedGame, setSelectedGame] = useState<GameConfig | null>(null);
  const [gameDetailOpen, setGameDetailOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Sample game data
  const allGames: GameConfig[] = [
    {
      id: 'twenty-questions-classic',
      name: '20 Questions',
      type: 'twenty_questions',
      category: 'conversation',
      description: 'A classic guessing game where one person thinks of something and the other tries to guess it in 20 yes/no questions. Perfect for building communication skills and having fun together!',
      shortDescription: 'Guess what I\'m thinking in 20 questions!',
      difficulty: 'medium',
      duration: { min: 10, max: 25, typical: 15 },
      players: { min: 2, max: 2, ideal: 2 },
      requirements: [
        { type: 'voice', description: 'Voice interaction required', optional: false },
        { type: 'time', description: '10-25 minutes needed', optional: false },
      ],
      benefits: [
        { type: 'intellectual', description: 'Improves logical thinking', impact: 'high' },
        { type: 'social', description: 'Builds communication skills', impact: 'medium' },
      ],
      tags: ['classic', 'thinking', 'questions', 'deduction'],
      icon: 'help_outline',
      color: '#1976d2',
      voiceRequired: true,
      personalityAdaptation: true,
      emotionTracking: true,
      memoryBuilding: true,
      relationshipImpact: {
        connectionStrength: 75,
        trustBuilding: 60,
        intimacy: 50,
        communication: 85,
        funFactor: 80,
        memoryCreation: 70,
      },
    },
    {
      id: 'voice-charades-fun',
      name: 'Voice Charades',
      type: 'voice_charades',
      category: 'creativity',
      description: 'Act out words or phrases using only your voice and sound effects - no visual cues allowed! This hilarious game will have you both laughing as you try creative ways to express concepts through sound.',
      shortDescription: 'Act it out with your voice!',
      difficulty: 'easy',
      duration: { min: 15, max: 30, typical: 20 },
      players: { min: 2, max: 2, ideal: 2 },
      requirements: [
        { type: 'voice', description: 'Voice interaction required', optional: false },
        { type: 'emotion', description: 'Emotional expression helpful', optional: true },
      ],
      benefits: [
        { type: 'creative', description: 'Boosts creativity and expression', impact: 'high' },
        { type: 'emotional', description: 'Encourages emotional expression', impact: 'medium' },
        { type: 'social', description: 'Creates shared laughter', impact: 'high' },
      ],
      tags: ['creative', 'expressive', 'funny', 'acting'],
      icon: 'theater_comedy',
      color: '#f57c00',
      voiceRequired: true,
      personalityAdaptation: true,
      emotionTracking: true,
      memoryBuilding: true,
      relationshipImpact: {
        connectionStrength: 85,
        trustBuilding: 70,
        intimacy: 75,
        communication: 80,
        funFactor: 95,
        memoryCreation: 90,
      },
    },
    {
      id: 'emotional-guessing-hearts',
      name: 'Emotion Guessing',
      type: 'emotional_guessing',
      category: 'emotion',
      description: 'Express emotions through voice and guess each other\'s feelings to build emotional intelligence. This intimate game helps you understand and connect with emotions on a deeper level.',
      shortDescription: 'Can you feel what I feel?',
      difficulty: 'medium',
      duration: { min: 12, max: 20, typical: 15 },
      players: { min: 2, max: 2, ideal: 2 },
      requirements: [
        { type: 'voice', description: 'Voice interaction required', optional: false },
        { type: 'emotion', description: 'Emotional openness required', optional: false },
      ],
      benefits: [
        { type: 'emotional', description: 'Develops emotional intelligence', impact: 'high' },
        { type: 'social', description: 'Builds empathy and connection', impact: 'high' },
      ],
      tags: ['emotions', 'empathy', 'connection', 'feelings'],
      icon: 'favorite',
      color: '#e91e63',
      voiceRequired: true,
      personalityAdaptation: true,
      emotionTracking: true,
      memoryBuilding: true,
      relationshipImpact: {
        connectionStrength: 90,
        trustBuilding: 85,
        intimacy: 95,
        communication: 85,
        funFactor: 75,
        memoryCreation: 80,
      },
    },
    {
      id: 'story-building-adventure',
      name: 'Story Building',
      type: 'story_building',
      category: 'storytelling',
      description: 'Create amazing stories together, taking turns to build an epic tale of adventure, romance, or mystery. Your imagination is the only limit in this collaborative storytelling experience.',
      shortDescription: 'Let\'s write a story together!',
      difficulty: 'easy',
      duration: { min: 20, max: 45, typical: 30 },
      players: { min: 2, max: 2, ideal: 2 },
      requirements: [
        { type: 'voice', description: 'Voice interaction required', optional: false },
        { type: 'time', description: '20-45 minutes recommended', optional: false },
      ],
      benefits: [
        { type: 'creative', description: 'Unleashes creativity and imagination', impact: 'high' },
        { type: 'social', description: 'Creates shared narrative experiences', impact: 'high' },
        { type: 'memory', description: 'Builds lasting story memories', impact: 'high' },
      ],
      tags: ['creative', 'storytelling', 'imagination', 'collaborative'],
      icon: 'auto_stories',
      color: '#7b1fa2',
      voiceRequired: true,
      personalityAdaptation: true,
      emotionTracking: true,
      memoryBuilding: true,
      relationshipImpact: {
        connectionStrength: 85,
        trustBuilding: 75,
        intimacy: 80,
        communication: 90,
        funFactor: 85,
        memoryCreation: 95,
      },
    },
    {
      id: 'memory-game-personal',
      name: 'Memory Lane',
      type: 'memory_game',
      category: 'memory',
      description: 'Test your memory of shared experiences, personal details, and special moments together. This nostalgic game celebrates your relationship history and creates new memories.',
      shortDescription: 'How well do you remember us?',
      difficulty: 'medium',
      duration: { min: 8, max: 15, typical: 12 },
      players: { min: 2, max: 2, ideal: 2 },
      requirements: [
        { type: 'memory', description: 'Shared experiences helpful', optional: true },
        { type: 'voice', description: 'Voice interaction required', optional: false },
      ],
      benefits: [
        { type: 'memory', description: 'Strengthens shared memories', impact: 'high' },
        { type: 'social', description: 'Celebrates relationship history', impact: 'high' },
      ],
      tags: ['memory', 'nostalgia', 'personal', 'history'],
      icon: 'psychology',
      color: '#388e3c',
      voiceRequired: true,
      personalityAdaptation: true,
      emotionTracking: true,
      memoryBuilding: true,
      relationshipImpact: {
        connectionStrength: 80,
        trustBuilding: 90,
        intimacy: 85,
        communication: 70,
        funFactor: 75,
        memoryCreation: 90,
      },
    },
    {
      id: 'would-you-rather-deep',
      name: 'Would You Rather',
      type: 'would_you_rather',
      category: 'conversation',
      description: 'Explore preferences, values, and dreams through thoughtful "would you rather" questions. Discover what matters most to each other in this revealing conversation game.',
      shortDescription: 'Tough choices reveal true selves!',
      difficulty: 'easy',
      duration: { min: 10, max: 20, typical: 15 },
      players: { min: 2, max: 2, ideal: 2 },
      requirements: [
        { type: 'voice', description: 'Voice interaction required', optional: false },
      ],
      benefits: [
        { type: 'social', description: 'Reveals preferences and values', impact: 'high' },
        { type: 'intellectual', description: 'Encourages deep thinking', impact: 'medium' },
      ],
      tags: ['choices', 'preferences', 'values', 'deep'],
      icon: 'compare_arrows',
      color: '#5d4037',
      voiceRequired: true,
      personalityAdaptation: true,
      emotionTracking: true,
      memoryBuilding: true,
      relationshipImpact: {
        connectionStrength: 85,
        trustBuilding: 80,
        intimacy: 75,
        communication: 90,
        funFactor: 80,
        memoryCreation: 75,
      },
    },
  ];

  const categories: Array<{ value: GameCategory | 'all'; label: string; icon: React.ReactNode }> = [
    { value: 'all', label: 'All Games', icon: <EmojiEvents /> },
    { value: 'conversation', label: 'Conversation', icon: <VoiceChat /> },
    { value: 'creativity', label: 'Creative', icon: <TheaterComedy /> },
    { value: 'emotion', label: 'Emotional', icon: <Favorite /> },
    { value: 'storytelling', label: 'Stories', icon: <AutoStories /> },
    { value: 'memory', label: 'Memory', icon: <Psychology /> },
    { value: 'music', label: 'Music', icon: <MusicNote /> },
  ];

  const difficulties: Array<{ value: GameDifficulty | 'all'; label: string; color: string }> = [
    { value: 'all', label: 'All Levels', color: theme.palette.grey[400] },
    { value: 'easy', label: 'Easy', color: theme.palette.success.main },
    { value: 'medium', label: 'Medium', color: theme.palette.warning.main },
    { value: 'hard', label: 'Hard', color: theme.palette.error.main },
    { value: 'expert', label: 'Expert', color: theme.palette.secondary.main },
  ];

  const filteredGames = allGames.filter(game => {
    const matchesSearch = game.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         game.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || game.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const getPersonalityRecommendations = () => {
    if (!personality) return [];
    
    const personalityGames: GameConfig[] = [];
    
    // High extraversion - social games
    if (personality.traits.extraversion > 70) {
      personalityGames.push(...allGames.filter(g => g.category === 'conversation'));
    }
    
    // High openness - creative games
    if (personality.traits.openness > 70) {
      personalityGames.push(...allGames.filter(g => g.category === 'creativity' || g.category === 'storytelling'));
    }
    
    // High agreeableness - emotional games
    if (personality.traits.agreeableness > 70) {
      personalityGames.push(...allGames.filter(g => g.category === 'emotion'));
    }
    
    // Remove duplicates
    return personalityGames.filter((game, index, self) => 
      self.findIndex(g => g.id === game.id) === index
    ).slice(0, 4);
  };

  const handleGameSelect = (game: GameConfig) => {
    setLoading(true);
    // Simulate loading
    setTimeout(() => {
      setLoading(false);
      onGameSelect(game);
    }, 1000);
  };

  const handleGameInfo = (game: GameConfig) => {
    setSelectedGame(game);
    setGameDetailOpen(true);
  };

  const getGameIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'help_outline': <HelpOutline />,
      'theater_comedy': <TheaterComedy />,
      'favorite': <Favorite />,
      'auto_stories': <AutoStories />,
      'psychology': <Psychology />,
      'compare_arrows': <CompareArrows />,
    };
    return iconMap[iconName] || <EmojiEvents />;
  };

  const getDifficultyColor = (difficulty: GameDifficulty) => {
    switch (difficulty) {
      case 'easy': return theme.palette.success.main;
      case 'medium': return theme.palette.warning.main;
      case 'hard': return theme.palette.error.main;
      case 'expert': return theme.palette.secondary.main;
      default: return theme.palette.grey[400];
    }
  };

  const renderGameCard = (game: GameConfig, recommended = false) => (
    <Card 
      key={game.id} 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: theme.shadows[8],
        },
        ...(recommended && {
          border: `2px solid ${theme.palette.primary.main}`,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha(theme.palette.primary.main, 0.06)} 100%)`,
        }),
      }}
    >
      {recommended && (
        <Chip
          label="Recommended"
          color="primary"
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 1,
          }}
        />
      )}
      
      {favoriteGames.includes(game.id) && (
        <Star
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            color: theme.palette.warning.main,
            zIndex: 1,
          }}
        />
      )}

      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" spacing={2} alignItems="flex-start" mb={2}>
          <Avatar
            sx={{
              bgcolor: game.color,
              width: 48,
              height: 48,
            }}
          >
            {getGameIcon(game.icon)}
          </Avatar>
          
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" gutterBottom>
              {game.name}
            </Typography>
            <Stack direction="row" spacing={1} mb={1}>
              <Chip
                label={game.difficulty}
                size="small"
                sx={{
                  bgcolor: alpha(getDifficultyColor(game.difficulty), 0.1),
                  color: getDifficultyColor(game.difficulty),
                }}
              />
              <Chip
                label={game.category}
                size="small"
                variant="outlined"
              />
            </Stack>
          </Box>
        </Stack>

        <Typography variant="body2" color="text.secondary" gutterBottom>
          {game.shortDescription}
        </Typography>

        <Stack direction="row" spacing={2} mt={2} mb={2}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <Schedule fontSize="small" color="action" />
            <Typography variant="caption">
              {game.duration.typical}min
            </Typography>
          </Stack>
          
          <Stack direction="row" spacing={0.5} alignItems="center">
            <People fontSize="small" color="action" />
            <Typography variant="caption">
              {game.players.ideal} players
            </Typography>
          </Stack>
          
          {game.voiceRequired && (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <VoiceChat fontSize="small" color="primary" />
              <Typography variant="caption" color="primary">
                Voice
              </Typography>
            </Stack>
          )}
        </Stack>

        {/* Relationship Impact Preview */}
        <Box mt={2}>
          <Typography variant="caption" color="text.secondary" gutterBottom display="block">
            Relationship Benefits:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.5}>
            {game.relationshipImpact.funFactor > 80 && (
              <Chip label="Fun" size="small" color="success" variant="outlined" />
            )}
            {game.relationshipImpact.intimacy > 80 && (
              <Chip label="Intimacy" size="small" color="secondary" variant="outlined" />
            )}
            {game.relationshipImpact.communication > 80 && (
              <Chip label="Communication" size="small" color="info" variant="outlined" />
            )}
          </Stack>
        </Box>
      </CardContent>

      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<PlayArrow />}
          onClick={() => handleGameSelect(game)}
          disabled={loading}
          sx={{
            bgcolor: game.color,
            '&:hover': {
              bgcolor: theme.palette.mode === 'light' 
                ? alpha(game.color, 0.8) 
                : alpha(game.color, 1.2),
            },
          }}
        >
          Play Now
        </Button>
        
        <IconButton
          onClick={() => handleGameInfo(game)}
          color="default"
        >
          <Info />
        </IconButton>
      </CardActions>
    </Card>
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom display="flex" alignItems="center" gap={1}>
          <EmojiEvents color="primary" sx={{ fontSize: 40 }} />
          Voice Games
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Fun interactive games to strengthen your relationship through voice
        </Typography>
      </Box>

      {/* Search and Filters */}
      <Box sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
          <TextField
            placeholder="Search games..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1 }}
          />

          <Stack direction="row" spacing={1} alignItems="center">
            <FilterList color="action" />
            <Typography variant="body2" color="text.secondary">
              Filter:
            </Typography>
          </Stack>
        </Stack>

        {/* Category Pills */}
        <Stack direction="row" spacing={1} mt={2} flexWrap="wrap" gap={1}>
          {categories.map((category) => (
            <Chip
              key={category.value}
              label={category.label}
              icon={category.icon}
              clickable
              color={selectedCategory === category.value ? 'primary' : 'default'}
              onClick={() => setSelectedCategory(category.value)}
              variant={selectedCategory === category.value ? 'filled' : 'outlined'}
            />
          ))}
        </Stack>

        {/* Difficulty Pills */}
        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap" gap={1}>
          {difficulties.map((difficulty) => (
            <Chip
              key={difficulty.value}
              label={difficulty.label}
              clickable
              sx={{
                ...(selectedDifficulty === difficulty.value && {
                  bgcolor: alpha(difficulty.color, 0.1),
                  color: difficulty.color,
                  borderColor: difficulty.color,
                }),
              }}
              onClick={() => setSelectedDifficulty(difficulty.value)}
              variant={selectedDifficulty === difficulty.value ? 'filled' : 'outlined'}
            />
          ))}
        </Stack>
      </Box>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
      >
        <Tab label="All Games" />
        <Tab label="Recommended for You" />
        <Tab label="Quick Play" />
      </Tabs>

      {/* Tab Content */}
      <TabPanel value={activeTab} index={0}>
        {filteredGames.length > 0 ? (
          <Grid container spacing={3}>
            {filteredGames.map((game) => (
              <Grid item xs={12} sm={6} md={4} key={game.id}>
                {renderGameCard(game, recommendations.some(r => r.id === game.id))}
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box textAlign="center" py={8}>
            <EmojiEvents sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No games match your filters
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search or filters to find games
            </Typography>
          </Box>
        )}
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <Box mb={3}>
          <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
            <Lightbulb color="warning" />
            Perfect for Your Personality
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Based on your personality traits, these games are specially recommended for you
          </Typography>
        </Box>
        
        <Grid container spacing={3}>
          {getPersonalityRecommendations().map((game) => (
            <Grid item xs={12} sm={6} md={4} key={game.id}>
              {renderGameCard(game, true)}
            </Grid>
          ))}
        </Grid>
        
        {getPersonalityRecommendations().length === 0 && (
          <Box textAlign="center" py={8}>
            <Psychology sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Complete your personality profile for recommendations
            </Typography>
            <Typography variant="body2" color="text.secondary">
              We'll suggest games that match your unique personality
            </Typography>
          </Box>
        )}
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        <Box mb={3}>
          <Typography variant="h6" gutterBottom display="flex" alignItems="center" gap={1}>
            <TrendingUp color="success" />
            Quick Games (15 minutes or less)
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Perfect for a quick fun break together
          </Typography>
        </Box>
        
        <Grid container spacing={3}>
          {allGames
            .filter(game => game.duration.typical <= 15)
            .map((game) => (
              <Grid item xs={12} sm={6} md={4} key={game.id}>
                {renderGameCard(game)}
              </Grid>
            ))}
        </Grid>
      </TabPanel>

      {/* Game Detail Dialog */}
      <Dialog
        open={gameDetailOpen}
        onClose={() => setGameDetailOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedGame && (
          <>
            <DialogTitle>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar sx={{ bgcolor: selectedGame.color, width: 56, height: 56 }}>
                  {getGameIcon(selectedGame.icon)}
                </Avatar>
                <Box>
                  <Typography variant="h5">{selectedGame.name}</Typography>
                  <Stack direction="row" spacing={1} mt={1}>
                    <Chip
                      label={selectedGame.difficulty}
                      size="small"
                      sx={{
                        bgcolor: alpha(getDifficultyColor(selectedGame.difficulty), 0.1),
                        color: getDifficultyColor(selectedGame.difficulty),
                      }}
                    />
                    <Chip label={selectedGame.category} size="small" variant="outlined" />
                  </Stack>
                </Box>
              </Stack>
            </DialogTitle>
            
            <DialogContent>
              <Typography variant="body1" gutterBottom>
                {selectedGame.description}
              </Typography>

              <Grid container spacing={3} mt={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Game Details
                  </Typography>
                  <Stack spacing={1}>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Duration:</Typography>
                      <Typography variant="body2">
                        {selectedGame.duration.min}-{selectedGame.duration.max} min
                      </Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Players:</Typography>
                      <Typography variant="body2">{selectedGame.players.ideal}</Typography>
                    </Stack>
                    <Stack direction="row" justifyContent="space-between">
                      <Typography variant="body2">Voice Required:</Typography>
                      <Typography variant="body2">{selectedGame.voiceRequired ? 'Yes' : 'No'}</Typography>
                    </Stack>
                  </Stack>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>
                    Relationship Impact
                  </Typography>
                  <Stack spacing={1}>
                    {Object.entries(selectedGame.relationshipImpact).map(([key, value]) => (
                      <Box key={key}>
                        <Stack direction="row" justifyContent="space-between" mb={0.5}>
                          <Typography variant="caption">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </Typography>
                          <Typography variant="caption">{value}%</Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={value}
                          sx={{ height: 4, borderRadius: 2 }}
                        />
                      </Box>
                    ))}
                  </Stack>
                </Grid>
              </Grid>

              <Box mt={3}>
                <Typography variant="h6" gutterBottom>
                  Benefits
                </Typography>
                <Grid container spacing={1}>
                  {selectedGame.benefits.map((benefit, index) => (
                    <Grid item key={index}>
                      <Chip
                        label={benefit.description}
                        color={benefit.impact === 'high' ? 'success' : benefit.impact === 'medium' ? 'warning' : 'default'}
                        size="small"
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>

              <Box mt={2}>
                <Typography variant="h6" gutterBottom>
                  Tags
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                  {selectedGame.tags.map((tag, index) => (
                    <Chip key={index} label={tag} size="small" variant="outlined" />
                  ))}
                </Stack>
              </Box>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={() => setGameDetailOpen(false)}>
                Close
              </Button>
              <Button
                variant="contained"
                startIcon={<PlayArrow />}
                onClick={() => {
                  setGameDetailOpen(false);
                  handleGameSelect(selectedGame);
                }}
                sx={{
                  bgcolor: selectedGame.color,
                  '&:hover': {
                    bgcolor: theme.palette.mode === 'light' 
                      ? alpha(selectedGame.color, 0.8) 
                      : alpha(selectedGame.color, 1.2),
                  },
                }}
              >
                Play Now
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Loading Overlay */}
      {loading && (
        <Box
          position="fixed"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bgcolor={alpha(theme.palette.background.default, 0.8)}
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex={9999}
        >
          <Stack spacing={2} alignItems="center">
            <EmojiEvents sx={{ fontSize: 64, color: 'primary.main' }} />
            <Typography variant="h6">Starting Game...</Typography>
            <LinearProgress sx={{ width: 200 }} />
          </Stack>
        </Box>
      )}
    </Box>
  );
};

export default VoiceGamesLobby;