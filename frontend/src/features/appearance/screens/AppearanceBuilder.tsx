import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Stack,
  Tabs,
  Tab,
  Alert,
  Snackbar,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import {
  Save,
  Preview,
  Download,
  Upload,
  History,
  AutoAwesome,
  Close,
  Share,
  Camera,
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import AvatarCanvas from '../components/AvatarCanvas';
import CustomizationPanel from '../components/CustomizationPanel';
import PresetAvatars from '../components/PresetAvatars';
import ExpressionTester from '../components/ExpressionTester';
import { useAppDispatch, useAppSelector } from '../../../store';
import {
  AvatarConfig,
  AvatarPreset,
  Expression,
  AvatarStyle,
} from '../types/appearance.types';
import { generateDefaultAvatar, randomizeAvatar } from '../utils/avatarGenerator';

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

const AppearanceBuilder: React.FC = () => {
  const { companionId } = useParams<{ companionId: string }>();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  
  const [currentTab, setCurrentTab] = useState(0);
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(generateDefaultAvatar());
  const [currentExpression, setCurrentExpression] = useState<Expression | undefined>();
  const [history, setHistory] = useState<AvatarConfig[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load existing avatar config on mount
  useEffect(() => {
    // TODO: Load from API
    const savedConfig = localStorage.getItem(`avatar-${companionId}`);
    if (savedConfig) {
      try {
        const parsed = JSON.parse(savedConfig);
        setAvatarConfig(parsed);
        addToHistory(parsed);
      } catch (err) {
        console.error('Failed to load saved avatar:', err);
      }
    }
  }, [companionId]);

  // History management
  const addToHistory = (config: AvatarConfig) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(config);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleConfigChange = (newConfig: AvatarConfig) => {
    setAvatarConfig(newConfig);
    addToHistory(newConfig);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setAvatarConfig(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setAvatarConfig(history[historyIndex + 1]);
    }
  };

  const handleRandomize = () => {
    const randomized = randomizeAvatar(avatarConfig.style);
    handleConfigChange(randomized);
  };

  const handlePresetSelect = (preset: AvatarPreset) => {
    const newConfig: AvatarConfig = {
      ...avatarConfig,
      ...preset.config,
      id: avatarConfig.id, // Keep the same ID
      userId: avatarConfig.userId,
      companionId: avatarConfig.companionId,
      createdAt: avatarConfig.createdAt,
      updatedAt: new Date().toISOString(),
    };
    handleConfigChange(newConfig);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    
    try {
      // TODO: Save to API
      localStorage.setItem(`avatar-${companionId}`, JSON.stringify(avatarConfig));
      setSaveSuccess(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (err) {
      setError('Failed to save avatar. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(avatarConfig, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `avatar-${new Date().toISOString().split('T')[0]}.json`;
    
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
          const imported = JSON.parse(e.target?.result as string);
          handleConfigChange({
            ...imported,
            id: avatarConfig.id,
            userId: avatarConfig.userId,
            companionId: avatarConfig.companionId,
          });
        } catch (err) {
          setError('Failed to import avatar configuration');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleScreenshot = () => {
    // TODO: Implement avatar screenshot functionality
    console.log('Screenshot feature coming soon');
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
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
                Appearance Builder
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                Design your companion's unique appearance
              </Typography>
            </Box>
            
            <Stack direction="row" spacing={2}>
              <Tooltip title="Import">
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
              <Tooltip title="Export">
                <IconButton
                  onClick={handleExport}
                  sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white' }}
                >
                  <Download />
                </IconButton>
              </Tooltip>
              <Tooltip title="Screenshot">
                <IconButton
                  onClick={handleScreenshot}
                  sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)', color: 'white' }}
                >
                  <Camera />
                </IconButton>
              </Tooltip>
              <Button
                variant="contained"
                startIcon={saving ? <CircularProgress size={20} /> : <Save />}
                onClick={handleSave}
                disabled={saving}
                sx={{ bgcolor: 'white', color: 'primary.main' }}
              >
                Save Avatar
              </Button>
            </Stack>
          </Stack>
        </Box>

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Avatar Preview */}
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Avatar Preview
              </Typography>
              
              {/* Main Avatar Display */}
              <Box display="flex" justifyContent="center" mb={3}>
                <AvatarCanvas
                  config={avatarConfig}
                  expression={currentExpression}
                  size="large"
                  animate={true}
                  onClick={() => setShowPreview(true)}
                />
              </Box>

              {/* Expression Previews */}
              <Typography variant="subtitle2" gutterBottom>
                Expressions
              </Typography>
              <Grid container spacing={1}>
                {Object.entries(avatarConfig.expressions).slice(0, 6).map(([key, expression]) => (
                  <Grid item xs={4} key={key}>
                    <Paper
                      sx={{
                        p: 1,
                        cursor: 'pointer',
                        border: currentExpression === expression ? '2px solid' : '1px solid',
                        borderColor: currentExpression === expression ? 'primary.main' : 'divider',
                        '&:hover': { borderColor: 'primary.main' },
                      }}
                      onClick={() => setCurrentExpression(expression)}
                    >
                      <AvatarCanvas
                        config={avatarConfig}
                        expression={expression}
                        size="small"
                        animate={false}
                        showBackground={false}
                      />
                      <Typography variant="caption" align="center" display="block" sx={{ mt: 0.5 }}>
                        {key}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              {/* Quick Actions */}
              <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<AutoAwesome />}
                  onClick={handleRandomize}
                >
                  Randomize
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Preview />}
                  onClick={() => setShowPreview(true)}
                >
                  Full Preview
                </Button>
              </Stack>
            </Paper>
          </Grid>

          {/* Customization Panel */}
          <Grid item xs={12} md={7}>
            <Paper sx={{ height: '100%' }}>
              <Tabs
                value={currentTab}
                onChange={(_, value) => setCurrentTab(value)}
                variant="fullWidth"
                sx={{ borderBottom: 1, borderColor: 'divider' }}
              >
                <Tab label="Customize" />
                <Tab label="Presets" />
                <Tab label="Expressions" />
              </Tabs>

              <Box sx={{ height: 'calc(100vh - 350px)', overflow: 'hidden' }}>
                <TabPanel value={currentTab} index={0}>
                  <CustomizationPanel
                    config={avatarConfig}
                    onChange={handleConfigChange}
                    onRandomize={handleRandomize}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                  />
                </TabPanel>
                
                <TabPanel value={currentTab} index={1}>
                  <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                    <PresetAvatars
                      onSelect={handlePresetSelect}
                      currentConfig={avatarConfig}
                      favorites={favorites}
                      onToggleFavorite={(id) => {
                        setFavorites(prev =>
                          prev.includes(id)
                            ? prev.filter(f => f !== id)
                            : [...prev, id]
                        );
                      }}
                    />
                  </Box>
                </TabPanel>
                
                <TabPanel value={currentTab} index={2}>
                  <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                    <ExpressionTester
                      config={avatarConfig}
                      onChange={(expressions) => handleConfigChange({ ...avatarConfig, expressions })}
                    />
                  </Box>
                </TabPanel>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Full Preview Dialog */}
        <Dialog
          open={showPreview}
          onClose={() => setShowPreview(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6">Full Avatar Preview</Typography>
              <IconButton onClick={() => setShowPreview(false)}>
                <Close />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box display="flex" justifyContent="center" py={3}>
              <AvatarCanvas
                config={avatarConfig}
                expression={currentExpression}
                size="full"
                animate={true}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button startIcon={<Share />}>Share</Button>
            <Button startIcon={<Camera />} onClick={handleScreenshot}>
              Screenshot
            </Button>
            <Button variant="contained" onClick={() => setShowPreview(false)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success Snackbar */}
        <Snackbar
          open={saveSuccess}
          autoHideDuration={3000}
          onClose={() => setSaveSuccess(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={() => setSaveSuccess(false)} severity="success" sx={{ width: '100%' }}>
            Avatar saved successfully!
          </Alert>
        </Snackbar>

        {/* Error Snackbar */}
        <Snackbar
          open={!!error}
          autoHideDuration={5000}
          onClose={() => setError('')}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={() => setError('')} severity="error" sx={{ width: '100%' }}>
            {error}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default AppearanceBuilder;