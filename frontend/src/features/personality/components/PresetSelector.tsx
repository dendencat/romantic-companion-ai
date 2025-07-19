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
  Avatar,
  Tooltip,
  IconButton,
  Collapse,
} from '@mui/material';
import {
  Favorite,
  Info,
  Compare,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { personalityPresets } from '../personalityPresets';
import { BigFiveTraits, PersonalityPreset } from '../types/personality.types';
import PersonalityRadar from './PersonalityRadar';

interface PresetSelectorProps {
  onSelect: (presetId: string) => void;
  currentTraits?: BigFiveTraits;
}

const PresetSelector: React.FC<PresetSelectorProps> = ({ onSelect, currentTraits }) => {
  const [expandedPreset, setExpandedPreset] = useState<string | null>(null);
  const [comparePreset, setComparePreset] = useState<string | null>(null);

  const handleToggleExpand = (presetId: string) => {
    setExpandedPreset(expandedPreset === presetId ? null : presetId);
  };

  const getDominantTraits = (preset: PersonalityPreset): string[] => {
    const traits = [];
    if (preset.traits.openness > 75) traits.push('Creative');
    if (preset.traits.conscientiousness > 75) traits.push('Organized');
    if (preset.traits.extraversion > 75) traits.push('Outgoing');
    if (preset.traits.agreeableness > 75) traits.push('Caring');
    if (preset.traits.neuroticism < 25) traits.push('Stable');
    return traits;
  };

  const getCompatibilityScore = (preset: PersonalityPreset): number => {
    if (!currentTraits) return 0;
    
    const traitDiffs = [
      Math.abs(preset.traits.openness - currentTraits.openness),
      Math.abs(preset.traits.conscientiousness - currentTraits.conscientiousness),
      Math.abs(preset.traits.extraversion - currentTraits.extraversion),
      Math.abs(preset.traits.agreeableness - currentTraits.agreeableness),
      Math.abs(preset.traits.neuroticism - currentTraits.neuroticism),
    ];
    
    const avgDiff = traitDiffs.reduce((a, b) => a + b, 0) / traitDiffs.length;
    return Math.round(100 - avgDiff);
  };

  return (
    <Box>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Select a preset personality profile as a starting point, then customize to your preferences
      </Typography>

      <Grid container spacing={2}>
        {personalityPresets.map((preset) => {
          const isExpanded = expandedPreset === preset.id;
          const isComparing = comparePreset === preset.id;
          const compatibility = getCompatibilityScore(preset);
          const dominantTraits = getDominantTraits(preset);

          return (
            <Grid item xs={12} sm={6} key={preset.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s',
                  border: isComparing ? '2px solid' : '1px solid',
                  borderColor: isComparing ? 'primary.main' : 'divider',
                  transform: isComparing ? 'scale(1.02)' : 'scale(1)',
                  '&:hover': {
                    transform: 'scale(1.02)',
                    boxShadow: 3,
                  },
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  <Box display="flex" alignItems="flex-start" justifyContent="space-between" mb={2}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Avatar sx={{ bgcolor: 'primary.light' }}>
                        <Typography variant="h6">{preset.icon}</Typography>
                      </Avatar>
                      <Box>
                        <Typography variant="h6" fontWeight="bold">
                          {preset.name}
                        </Typography>
                        {currentTraits && (
                          <Chip
                            label={`${compatibility}% match`}
                            size="small"
                            color={compatibility > 70 ? 'success' : 'default'}
                          />
                        )}
                      </Box>
                    </Box>
                    <Stack direction="row" spacing={0.5}>
                      <Tooltip title="Compare with current">
                        <IconButton
                          size="small"
                          onClick={() => setComparePreset(isComparing ? null : preset.id)}
                          color={isComparing ? 'primary' : 'default'}
                        >
                          <Compare fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <IconButton
                        size="small"
                        onClick={() => handleToggleExpand(preset.id)}
                      >
                        {isExpanded ? <ExpandLess /> : <ExpandMore />}
                      </IconButton>
                    </Stack>
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {preset.description}
                  </Typography>

                  {/* Dominant Traits */}
                  <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                    {dominantTraits.map((trait) => (
                      <Chip key={trait} label={trait} size="small" variant="outlined" />
                    ))}
                  </Box>

                  {/* Key Characteristics */}
                  <Stack spacing={1}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">
                        Voice
                      </Typography>
                      <Typography variant="caption" fontWeight="bold">
                        {preset.voice.tone}
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">
                        Affection
                      </Typography>
                      <Typography variant="caption" fontWeight="bold">
                        {preset.behaviors.affectionLevel}%
                      </Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="caption" color="text.secondary">
                        Playfulness
                      </Typography>
                      <Typography variant="caption" fontWeight="bold">
                        {preset.behaviors.playfulness}%
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Expanded Details */}
                  <Collapse in={isExpanded}>
                    <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                      {/* Personality Radar */}
                      <Box display="flex" justifyContent="center" mb={2}>
                        <PersonalityRadar
                          traits={preset.traits}
                          comparisonTraits={isComparing && currentTraits ? currentTraits : undefined}
                          size="small"
                          showLabels={false}
                        />
                      </Box>

                      {/* Suggested Interests */}
                      <Typography variant="subtitle2" gutterBottom>
                        Suggested Interests:
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {preset.suggestedInterests.map((interest) => (
                          <Chip
                            key={interest}
                            label={interest}
                            size="small"
                            sx={{ textTransform: 'capitalize' }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </Collapse>
                </CardContent>

                <CardActions>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => onSelect(preset.id)}
                    startIcon={<Favorite />}
                  >
                    Use This Preset
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Create Custom */}
      <Box sx={{ mt: 3, p: 3, border: 1, borderColor: 'divider', borderRadius: 2, borderStyle: 'dashed' }}>
        <Typography variant="h6" textAlign="center" gutterBottom>
          Want something unique?
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          You can also start from scratch and build a completely custom personality profile
        </Typography>
      </Box>
    </Box>
  );
};

export default PresetSelector;