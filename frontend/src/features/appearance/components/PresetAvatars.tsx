import React, { useState } from 'react';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Search,
  Favorite,
  FavoriteBorder,
  ContentCopy,
  Edit,
  Check,
} from '@mui/icons-material';
import AvatarCanvas from './AvatarCanvas';
import { AvatarPreset, AvatarConfig } from '../types/appearance.types';
import { avatarPresets } from '../utils/presetLibrary';

interface PresetAvatarsProps {
  onSelect: (preset: AvatarPreset) => void;
  currentConfig?: AvatarConfig;
  favorites?: string[];
  onToggleFavorite?: (presetId: string) => void;
}

const PresetAvatars: React.FC<PresetAvatarsProps> = ({
  onSelect,
  currentConfig,
  favorites = [],
  onToggleFavorite,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPreset, setSelectedPreset] = useState<AvatarPreset | null>(null);
  const [showDialog, setShowDialog] = useState(false);

  const categories = ['all', 'romantic', 'playful', 'elegant', 'mysterious', 'cute', 'cool', 'unique'];

  const filteredPresets = avatarPresets.filter((preset) => {
    const matchesSearch = preset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         preset.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         preset.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || preset.tags.includes(selectedCategory);
    return matchesSearch && matchesCategory;
  });

  const handleSelect = (preset: AvatarPreset) => {
    setSelectedPreset(preset);
    setShowDialog(true);
  };

  const handleConfirmSelect = () => {
    if (selectedPreset) {
      onSelect(selectedPreset);
      setShowDialog(false);
    }
  };

  const isCurrentPreset = (preset: AvatarPreset): boolean => {
    if (!currentConfig) return false;
    // Simple comparison - could be more sophisticated
    return JSON.stringify(preset.config) === JSON.stringify({
      style: currentConfig.style,
      base: currentConfig.base,
      hair: currentConfig.hair,
      eyes: currentConfig.eyes,
      face: currentConfig.face,
    });
  };

  return (
    <Box>
      {/* Search and Filter */}
      <Stack spacing={2} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search presets..."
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
        
        <Box display="flex" gap={1} flexWrap="wrap">
          {categories.map((category) => (
            <Chip
              key={category}
              label={category.charAt(0).toUpperCase() + category.slice(1)}
              onClick={() => setSelectedCategory(category)}
              color={selectedCategory === category ? 'primary' : 'default'}
              variant={selectedCategory === category ? 'filled' : 'outlined'}
            />
          ))}
        </Box>
      </Stack>

      {/* Preset Grid */}
      <Grid container spacing={2}>
        {filteredPresets.map((preset) => {
          const isFavorite = favorites.includes(preset.id);
          const isCurrent = isCurrentPreset(preset);
          
          return (
            <Grid item xs={12} sm={6} md={4} lg={3} key={preset.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  transition: 'all 0.3s',
                  border: isCurrent ? '2px solid' : '1px solid',
                  borderColor: isCurrent ? 'primary.main' : 'divider',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  },
                }}
              >
                {/* Current Badge */}
                {isCurrent && (
                  <Chip
                    label="Current"
                    size="small"
                    color="primary"
                    icon={<Check />}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      zIndex: 1,
                    }}
                  />
                )}

                {/* Avatar Preview */}
                <Box
                  sx={{
                    position: 'relative',
                    height: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'background.default',
                    cursor: 'pointer',
                  }}
                  onClick={() => handleSelect(preset)}
                >
                  <AvatarCanvas
                    config={preset.config as AvatarConfig}
                    size="small"
                    animate={false}
                    showBackground={false}
                  />
                </Box>

                <CardContent sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    {preset.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {preset.description}
                  </Typography>
                  <Box display="flex" gap={0.5} flexWrap="wrap">
                    {preset.tags.slice(0, 3).map((tag) => (
                      <Chip key={tag} label={tag} size="small" variant="outlined" />
                    ))}
                    {preset.tags.length > 3 && (
                      <Chip label={`+${preset.tags.length - 3}`} size="small" variant="outlined" />
                    )}
                  </Box>
                </CardContent>

                <CardActions sx={{ justifyContent: 'space-between' }}>
                  <IconButton
                    size="small"
                    onClick={() => onToggleFavorite?.(preset.id)}
                    color={isFavorite ? 'error' : 'default'}
                  >
                    {isFavorite ? <Favorite /> : <FavoriteBorder />}
                  </IconButton>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => handleSelect(preset)}
                  >
                    Use This
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Empty State */}
      {filteredPresets.length === 0 && (
        <Box
          sx={{
            textAlign: 'center',
            py: 8,
            color: 'text.secondary',
          }}
        >
          <Typography variant="h6" gutterBottom>
            No presets found
          </Typography>
          <Typography variant="body2">
            Try adjusting your search or filters
          </Typography>
        </Box>
      )}

      {/* Preview Dialog */}
      <Dialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {selectedPreset?.name}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" justifyContent="center" mb={3}>
            <AvatarCanvas
              config={selectedPreset?.config as AvatarConfig}
              size="medium"
              animate={true}
            />
          </Box>
          <Typography variant="body1" gutterBottom>
            {selectedPreset?.description}
          </Typography>
          <Box display="flex" gap={0.5} flexWrap="wrap" mt={2}>
            {selectedPreset?.tags.map((tag) => (
              <Chip key={tag} label={tag} size="small" />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDialog(false)}>
            Cancel
          </Button>
          <Tooltip title="Create a copy to customize">
            <Button startIcon={<ContentCopy />}>
              Duplicate
            </Button>
          </Tooltip>
          <Button
            variant="contained"
            onClick={handleConfirmSelect}
            startIcon={<Check />}
          >
            Use This Preset
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PresetAvatars;