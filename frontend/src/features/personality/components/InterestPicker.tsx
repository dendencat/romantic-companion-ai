import React, { useState } from 'react';
import {
  Box,
  Typography,
  Stack,
  Paper,
  Chip,
  Grid,
  IconButton,
  Slider,
  Card,
  CardContent,
  Avatar,
  Tooltip,
  TextField,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Collapse,
  Alert,
} from '@mui/material';
import {
  Add,
  Remove,
  Search,
  Favorite,
  FavoriteBorder,
  Palette,
  SportsBasketball,
  Computer,
  Nature,
  MusicNote,
  MenuBook,
  Restaurant,
  FlightTakeoff,
  SportsEsports,
  FitnessCenter,
  Science,
  Psychology,
  Checkroom,
  Movie,
  People,
  Star,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { Interest, InterestCategory } from '../types/personality.types';

interface InterestPickerProps {
  interests: Interest[];
  onChange: (interests: Interest[]) => void;
}

interface InterestOption {
  id: string;
  name: string;
  category: InterestCategory;
  relatedTopics: string[];
}

const categoryIcons: Record<InterestCategory, any> = {
  arts: Palette,
  sports: SportsBasketball,
  technology: Computer,
  nature: Nature,
  music: MusicNote,
  literature: MenuBook,
  cooking: Restaurant,
  travel: FlightTakeoff,
  gaming: SportsEsports,
  fitness: FitnessCenter,
  science: Science,
  philosophy: Psychology,
  fashion: Checkroom,
  movies: Movie,
  social: People,
};

const interestOptions: InterestOption[] = [
  // Arts
  { id: 'painting', name: 'Painting', category: 'arts', relatedTopics: ['watercolor', 'oil painting', 'digital art'] },
  { id: 'photography', name: 'Photography', category: 'arts', relatedTopics: ['portraits', 'landscapes', 'street photography'] },
  { id: 'sculpture', name: 'Sculpture', category: 'arts', relatedTopics: ['clay', 'metal work', '3D printing'] },
  { id: 'drawing', name: 'Drawing', category: 'arts', relatedTopics: ['sketching', 'charcoal', 'illustrations'] },
  
  // Sports
  { id: 'basketball', name: 'Basketball', category: 'sports', relatedTopics: ['NBA', 'streetball', 'coaching'] },
  { id: 'soccer', name: 'Soccer', category: 'sports', relatedTopics: ['World Cup', 'local leagues', 'tactics'] },
  { id: 'tennis', name: 'Tennis', category: 'sports', relatedTopics: ['Grand Slams', 'technique', 'equipment'] },
  { id: 'swimming', name: 'Swimming', category: 'sports', relatedTopics: ['techniques', 'open water', 'competitions'] },
  
  // Technology
  { id: 'programming', name: 'Programming', category: 'technology', relatedTopics: ['web dev', 'AI/ML', 'mobile apps'] },
  { id: 'gadgets', name: 'Gadgets', category: 'technology', relatedTopics: ['smartphones', 'smart home', 'wearables'] },
  { id: 'gaming_tech', name: 'Gaming Tech', category: 'technology', relatedTopics: ['PC building', 'consoles', 'VR'] },
  { id: 'cybersecurity', name: 'Cybersecurity', category: 'technology', relatedTopics: ['privacy', 'hacking', 'protection'] },
  
  // Nature
  { id: 'hiking', name: 'Hiking', category: 'nature', relatedTopics: ['trails', 'mountains', 'camping'] },
  { id: 'gardening', name: 'Gardening', category: 'nature', relatedTopics: ['flowers', 'vegetables', 'landscaping'] },
  { id: 'birdwatching', name: 'Bird Watching', category: 'nature', relatedTopics: ['species', 'migration', 'photography'] },
  { id: 'astronomy', name: 'Astronomy', category: 'nature', relatedTopics: ['stars', 'planets', 'telescopes'] },
  
  // Music
  { id: 'playing_music', name: 'Playing Music', category: 'music', relatedTopics: ['guitar', 'piano', 'drums'] },
  { id: 'concerts', name: 'Concerts', category: 'music', relatedTopics: ['live shows', 'festivals', 'venues'] },
  { id: 'music_production', name: 'Music Production', category: 'music', relatedTopics: ['recording', 'mixing', 'composing'] },
  { id: 'singing', name: 'Singing', category: 'music', relatedTopics: ['karaoke', 'choir', 'vocal training'] },
  
  // Add more interests for other categories...
];

const InterestPicker: React.FC<InterestPickerProps> = ({ interests, onChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<InterestCategory | 'all'>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [customInterest, setCustomInterest] = useState({ name: '', category: 'arts' as InterestCategory });
  const [expandedCategories, setExpandedCategories] = useState<Set<InterestCategory>>(new Set());

  const handleAddInterest = (option: InterestOption) => {
    const newInterest: Interest = {
      id: option.id,
      name: option.name,
      category: option.category,
      proficiencyLevel: 'intermediate',
      enthusiasm: 70,
    };
    onChange([...interests, newInterest]);
  };

  const handleRemoveInterest = (id: string) => {
    onChange(interests.filter(i => i.id !== id));
  };

  const handleUpdateInterest = (id: string, updates: Partial<Interest>) => {
    onChange(interests.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  const handleAddCustom = () => {
    const newInterest: Interest = {
      id: `custom-${Date.now()}`,
      name: customInterest.name,
      category: customInterest.category as InterestCategory,
      proficiencyLevel: 'beginner',
      enthusiasm: 50,
    };
    onChange([...interests, newInterest]);
    setShowAddDialog(false);
    setCustomInterest({ name: '', category: 'arts' });
  };

  const toggleCategory = (category: InterestCategory) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const filteredOptions = interestOptions.filter(option => {
    const matchesSearch = option.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         option.relatedTopics.some(topic => topic.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || option.category === selectedCategory;
    const notAlreadyAdded = !interests.some(i => i.id === option.id);
    return matchesSearch && matchesCategory && notAlreadyAdded;
  });

  const groupedInterests = interests.reduce((acc, interest) => {
    if (!acc[interest.category]) {
      acc[interest.category] = [];
    }
    acc[interest.category].push(interest);
    return acc;
  }, {} as Record<InterestCategory, Interest[]>);

  const getSharedActivities = (): string[] => {
    const activities = [];
    
    if (interests.some(i => i.category === 'movies') && interests.some(i => i.category === 'cooking')) {
      activities.push('Movie night with homemade snacks');
    }
    if (interests.some(i => i.category === 'music') && interests.some(i => i.category === 'travel')) {
      activities.push('Exploring music scenes in different cities');
    }
    if (interests.some(i => i.category === 'fitness') && interests.some(i => i.category === 'nature')) {
      activities.push('Outdoor workout sessions');
    }
    if (interests.some(i => i.category === 'arts') && interests.some(i => i.category === 'philosophy')) {
      activities.push('Deep conversations about art and meaning');
    }
    
    return activities;
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Interests & Hobbies
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select interests to create shared topics and activities
        </Typography>
      </Box>

      {/* Search and Filter */}
      <Paper sx={{ p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search interests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as InterestCategory | 'all')}
                label="Category"
              >
                <MenuItem value="all">All Categories</MenuItem>
                {Object.keys(categoryIcons).map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    <Box display="flex" alignItems="center" gap={1}>
                      {React.createElement(categoryIcons[cat as InterestCategory], { fontSize: 'small' })}
                      <span>{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<Add />}
              onClick={() => setShowAddDialog(true)}
            >
              Custom
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Available Interests */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
          Add Interests
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={1}>
          {filteredOptions.slice(0, 20).map((option) => {
            const Icon = categoryIcons[option.category];
            return (
              <Chip
                key={option.id}
                label={option.name}
                icon={<Icon fontSize="small" />}
                onClick={() => handleAddInterest(option)}
                variant="outlined"
                sx={{
                  '&:hover': {
                    bgcolor: 'action.hover',
                    transform: 'translateY(-1px)',
                  },
                }}
              />
            );
          })}
          {filteredOptions.length > 20 && (
            <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
              +{filteredOptions.length - 20} more
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Selected Interests */}
      {interests.length > 0 && (
        <Box>
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            Selected Interests ({interests.length})
          </Typography>
          <Stack spacing={2}>
            {Object.entries(groupedInterests).map(([category, categoryInterests]) => {
              const Icon = categoryIcons[category as InterestCategory];
              const isExpanded = expandedCategories.has(category as InterestCategory);
              
              return (
                <Paper key={category} sx={{ p: 2 }}>
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ cursor: 'pointer' }}
                    onClick={() => toggleCategory(category as InterestCategory)}
                  >
                    <Box display="flex" alignItems="center" gap={1}>
                      <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
                        <Icon fontSize="small" />
                      </Avatar>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </Typography>
                      <Chip label={categoryInterests.length} size="small" />
                    </Box>
                    <IconButton size="small">
                      {isExpanded ? <ExpandLess /> : <ExpandMore />}
                    </IconButton>
                  </Box>
                  
                  <Collapse in={isExpanded}>
                    <Box sx={{ mt: 2 }}>
                      <Grid container spacing={2}>
                        {categoryInterests.map((interest) => (
                          <Grid item xs={12} md={6} key={interest.id}>
                            <Card variant="outlined">
                              <CardContent sx={{ py: 1.5 }}>
                                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                                  <Typography variant="subtitle2" fontWeight="bold">
                                    {interest.name}
                                  </Typography>
                                  <IconButton
                                    size="small"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveInterest(interest.id);
                                    }}
                                  >
                                    <Remove fontSize="small" />
                                  </IconButton>
                                </Box>
                                
                                <Box sx={{ mb: 1 }}>
                                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Typography variant="caption">Proficiency</Typography>
                                    <Select
                                      size="small"
                                      value={interest.proficiencyLevel}
                                      onChange={(e) => handleUpdateInterest(interest.id, { proficiencyLevel: e.target.value as any })}
                                      sx={{ minWidth: 100, height: 24 }}
                                    >
                                      <MenuItem value="beginner">Beginner</MenuItem>
                                      <MenuItem value="intermediate">Intermediate</MenuItem>
                                      <MenuItem value="expert">Expert</MenuItem>
                                    </Select>
                                  </Box>
                                  
                                  <Box>
                                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                                      <Typography variant="caption">Enthusiasm</Typography>
                                      <Typography variant="caption">{interest.enthusiasm}%</Typography>
                                    </Box>
                                    <Slider
                                      size="small"
                                      value={interest.enthusiasm}
                                      onChange={(_, value) => handleUpdateInterest(interest.id, { enthusiasm: value as number })}
                                      sx={{
                                        '& .MuiSlider-thumb': { width: 12, height: 12 },
                                        '& .MuiSlider-track': { height: 3 },
                                        '& .MuiSlider-rail': { height: 3 },
                                      }}
                                    />
                                  </Box>
                                </Box>
                              </CardContent>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    </Box>
                  </Collapse>
                </Paper>
              );
            })}
          </Stack>
        </Box>
      )}

      {/* Shared Activities Suggestions */}
      {interests.length > 2 && (
        <Alert severity="success" icon={<Star />}>
          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
            Suggested Shared Activities
          </Typography>
          <Stack spacing={0.5}>
            {getSharedActivities().map((activity, index) => (
              <Typography key={index} variant="body2">
                • {activity}
              </Typography>
            ))}
          </Stack>
        </Alert>
      )}

      {/* Custom Interest Dialog */}
      <Dialog open={showAddDialog} onClose={() => setShowAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Custom Interest</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Interest Name"
              value={customInterest.name}
              onChange={(e) => setCustomInterest({ ...customInterest, name: e.target.value })}
            />
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={customInterest.category}
                onChange={(e) => setCustomInterest({ ...customInterest, category: e.target.value as InterestCategory })}
                label="Category"
              >
                {Object.keys(categoryIcons).map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddDialog(false)}>Cancel</Button>
          <Button
            onClick={handleAddCustom}
            variant="contained"
            disabled={!customInterest.name.trim()}
          >
            Add Interest
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default InterestPicker;