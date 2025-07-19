import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  Stack,
  Tabs,
  Tab,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  Divider,
} from '@mui/material';
import {
  Psychology,
  Save,
  RestartAlt,
  AutoAwesome,
  Edit,
  Preview,
  Download,
  Upload,
  Favorite,
  RecordVoiceOver,
  Palette,
  EmojiEmotions,
  Interests,
  CompareArrows,
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import PersonalityRadar from '../components/PersonalityRadar';
import TraitSlider from '../components/TraitSlider';
import PresetSelector from '../components/PresetSelector';
import VoiceCustomizer from '../components/VoiceCustomizer';
import BehaviorSettings from '../components/BehaviorSettings';
import InterestPicker from '../components/InterestPicker';
import { useAppDispatch, useAppSelector } from '../../../store';
import {
  BigFiveTraits,
  PersonalityProfile,
  VoiceSettings,
  BehaviorPreferences,
  Interest,
} from '../types/personality.types';
import { personalityPresets } from '../personalityPresets';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`personality-tabpanel-${index}`}
      aria-labelledby={`personality-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const PersonalityDashboard: React.FC = () => {
  const { companionId } = useParams<{ companionId: string }>();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  
  const [currentTab, setCurrentTab] = useState(0);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [showPresetDialog, setShowPresetDialog] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  
  // Personality state
  const [traits, setTraits] = useState<BigFiveTraits>({
    openness: 70,
    conscientiousness: 65,
    extraversion: 60,
    agreeableness: 75,
    neuroticism: 40,
  });
  
  const [voice, setVoice] = useState<VoiceSettings>({
    tone: 'warm',
    pace: 'moderate',
    formality: 'balanced',
    vocabulary: 'moderate',
    emotionalExpressiveness: 70,
    humorStyle: 'witty',
  });
  
  const [behaviors, setBehaviors] = useState<BehaviorPreferences>({
    affectionLevel: 75,
    initiativeLevel: 65,
    flirtinessLevel: 60,
    supportiveness: 80,
    independence: 50,
    mysteryLevel: 30,
    jealousyLevel: 40,
    adventurousness: 70,
    emotionalDepth: 75,
    playfulness: 65,
  });
  
  const [interests, setInterests] = useState<Interest[]>([]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleTraitChange = (trait: keyof BigFiveTraits, value: number) => {
    setTraits((prev) => ({ ...prev, [trait]: value }));
    setUnsavedChanges(true);
  };

  const handleVoiceChange = (newVoice: VoiceSettings) => {
    setVoice(newVoice);
    setUnsavedChanges(true);
  };

  const handleBehaviorChange = (newBehaviors: BehaviorPreferences) => {
    setBehaviors(newBehaviors);
    setUnsavedChanges(true);
  };

  const handleInterestsChange = (newInterests: Interest[]) => {
    setInterests(newInterests);
    setUnsavedChanges(true);
  };

  const handlePresetSelect = (presetId: string) => {
    const preset = personalityPresets.find((p) => p.id === presetId);
    if (preset) {
      setTraits(preset.traits);
      setVoice(preset.voice);
      setBehaviors(preset.behaviors);
      setSelectedPreset(presetId);
      setUnsavedChanges(true);
      setShowPresetDialog(false);
    }
  };

  const handleSave = async () => {
    // TODO: Implement save functionality
    console.log('Saving personality profile...');
    setUnsavedChanges(false);
  };

  const handleReset = () => {
    // TODO: Load original profile from backend
    setUnsavedChanges(false);
  };

  const handleExport = () => {
    const profile = {
      traits,
      voice,
      behaviors,
      interests,
    };
    const dataStr = JSON.stringify(profile, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `personality-profile-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const profile = JSON.parse(e.target?.result as string);
          if (profile.traits) setTraits(profile.traits);
          if (profile.voice) setVoice(profile.voice);
          if (profile.behaviors) setBehaviors(profile.behaviors);
          if (profile.interests) setInterests(profile.interests);
          setUnsavedChanges(true);
        } catch (error) {
          console.error('Failed to import profile:', error);
        }
      };
      reader.readAsText(file);
    }
  };

  // Calculate personality type based on traits
  const getPersonalityType = () => {
    const dominantTraits = [];
    if (traits.openness > 70) dominantTraits.push('Creative');
    if (traits.conscientiousness > 70) dominantTraits.push('Organized');
    if (traits.extraversion > 70) dominantTraits.push('Social');
    if (traits.agreeableness > 70) dominantTraits.push('Caring');
    if (traits.neuroticism < 30) dominantTraits.push('Stable');
    
    if (dominantTraits.length === 0) return 'Balanced Personality';
    return `The ${dominantTraits.join(' & ')}`;
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        pt: 3,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box mb={4}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom color="white">
                Personality Customization
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Shape your companion's unique personality and traits
              </Typography>
            </Box>
            
            <Stack direction="row" spacing={2}>
              <Tooltip title="Import profile">
                <IconButton
                  component="label"
                  sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white' }}
                >
                  <Upload />
                  <input
                    type="file"
                    hidden
                    accept=".json"
                    onChange={handleImport}
                  />
                </IconButton>
              </Tooltip>
              <Tooltip title="Export profile">
                <IconButton
                  onClick={handleExport}
                  sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white' }}
                >
                  <Download />
                </IconButton>
              </Tooltip>
              <Button
                variant="outlined"
                startIcon={<RestartAlt />}
                onClick={handleReset}
                disabled={!unsavedChanges}
                sx={{ color: 'white', borderColor: 'white' }}
              >
                Reset
              </Button>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={handleSave}
                disabled={!unsavedChanges}
                sx={{ bgcolor: 'white', color: 'primary.main' }}
              >
                Save Changes
              </Button>
            </Stack>
          </Box>

          {unsavedChanges && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              You have unsaved changes. Don't forget to save before leaving!
            </Alert>
          )}
        </Box>

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Left Panel - Personality Overview */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>
              {/* Personality Type Card */}
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        bgcolor: 'primary.main',
                      }}
                    >
                      <Psychology fontSize="large" />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {getPersonalityType()}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Current Personality Profile
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Divider sx={{ my: 2 }} />
                  
                  {/* Personality Radar */}
                  <Box display="flex" justifyContent="center" mb={2}>
                    <PersonalityRadar
                      traits={traits}
                      comparisonTraits={compareMode && selectedPreset ? 
                        personalityPresets.find(p => p.id === selectedPreset)?.traits : 
                        undefined
                      }
                      size="medium"
                    />
                  </Box>
                  
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button
                      size="small"
                      startIcon={<AutoAwesome />}
                      onClick={() => setShowPresetDialog(true)}
                    >
                      Use Preset
                    </Button>
                    <Button
                      size="small"
                      startIcon={<CompareArrows />}
                      onClick={() => setCompareMode(!compareMode)}
                      variant={compareMode ? 'contained' : 'outlined'}
                    >
                      Compare
                    </Button>
                  </Stack>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Personality Summary
                </Typography>
                <Stack spacing={1}>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Affection Level</Typography>
                    <Chip
                      label={`${behaviors.affectionLevel}%`}
                      size="small"
                      color={behaviors.affectionLevel > 70 ? 'success' : 'default'}
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Emotional Depth</Typography>
                    <Chip
                      label={`${behaviors.emotionalDepth}%`}
                      size="small"
                      color={behaviors.emotionalDepth > 70 ? 'success' : 'default'}
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Playfulness</Typography>
                    <Chip
                      label={`${behaviors.playfulness}%`}
                      size="small"
                      color={behaviors.playfulness > 70 ? 'success' : 'default'}
                    />
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography variant="body2">Independence</Typography>
                    <Chip
                      label={`${behaviors.independence}%`}
                      size="small"
                      color={behaviors.independence > 50 ? 'info' : 'default'}
                    />
                  </Box>
                </Stack>
              </Paper>

              {/* Preview Toggle */}
              <Paper sx={{ p: 2 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Typography variant="subtitle2" fontWeight="bold">
                    Live Preview
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<Preview />}
                    onClick={() => setPreviewMode(!previewMode)}
                    variant={previewMode ? 'contained' : 'outlined'}
                  >
                    {previewMode ? 'Preview On' : 'Preview Off'}
                  </Button>
                </Box>
                {previewMode && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Changes will be reflected in real-time conversations
                  </Typography>
                )}
              </Paper>
            </Stack>
          </Grid>

          {/* Right Panel - Customization Tabs */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ borderRadius: 2 }}>
              <Tabs
                value={currentTab}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                  '& .MuiTab-root': {
                    minHeight: 64,
                  },
                }}
              >
                <Tab
                  label="Personality Traits"
                  icon={<Psychology />}
                  iconPosition="start"
                />
                <Tab
                  label="Voice & Style"
                  icon={<RecordVoiceOver />}
                  iconPosition="start"
                />
                <Tab
                  label="Behaviors"
                  icon={<EmojiEmotions />}
                  iconPosition="start"
                />
                <Tab
                  label="Interests"
                  icon={<Interests />}
                  iconPosition="start"
                />
              </Tabs>

              <Box sx={{ p: 3 }}>
                <TabPanel value={currentTab} index={0}>
                  <Stack spacing={3}>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      Big Five Personality Traits
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Adjust the fundamental traits that shape your companion's personality
                    </Typography>
                    
                    {Object.keys(traits).map((traitKey) => (
                      <TraitSlider
                        key={traitKey}
                        trait={traitKey as keyof BigFiveTraits}
                        value={traits[traitKey as keyof BigFiveTraits]}
                        onChange={(value) => handleTraitChange(traitKey as keyof BigFiveTraits, value)}
                      />
                    ))}
                  </Stack>
                </TabPanel>
                
                <TabPanel value={currentTab} index={1}>
                  <VoiceCustomizer
                    voice={voice}
                    onChange={handleVoiceChange}
                  />
                </TabPanel>
                
                <TabPanel value={currentTab} index={2}>
                  <BehaviorSettings
                    behaviors={behaviors}
                    onChange={handleBehaviorChange}
                  />
                </TabPanel>
                
                <TabPanel value={currentTab} index={3}>
                  <InterestPicker
                    interests={interests}
                    onChange={handleInterestsChange}
                  />
                </TabPanel>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Preset Selection Dialog */}
        <Dialog
          open={showPresetDialog}
          onClose={() => setShowPresetDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Choose a Personality Preset</DialogTitle>
          <DialogContent>
            <PresetSelector
              onSelect={handlePresetSelect}
              currentTraits={traits}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowPresetDialog(false)}>Cancel</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default PersonalityDashboard;