import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Button,
  IconButton,
  Chip,
  Stack,
  Divider,
  Tooltip,
  Grid,
  ToggleButton,
  ToggleButtonGroup,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import {
  Face,
  Palette,
  Checkroom,
  AutoAwesome,
  Shuffle,
  Undo,
  Redo,
  Save,
  Visibility,
  VisibilityOff,
  ColorLens,
  Brush,
} from '@mui/icons-material';
import { ChromePicker } from 'react-color';
import {
  AvatarConfig,
  AvatarStyle,
  FaceShape,
  BodyType,
  HairStyle,
  HairLength,
  EyeShape,
  ClothingStyle,
} from '../types/appearance.types';

interface CustomizationPanelProps {
  config: AvatarConfig;
  onChange: (config: AvatarConfig) => void;
  onSave?: () => void;
  onRandomize?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
};

const CustomizationPanel: React.FC<CustomizationPanelProps> = ({
  config,
  onChange,
  onSave,
  onRandomize,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
}) => {
  const [currentTab, setCurrentTab] = useState(0);
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);
  const [tempColor, setTempColor] = useState('');

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const updateConfig = (updates: Partial<AvatarConfig>) => {
    onChange({ ...config, ...updates });
  };

  const updateBase = (key: string, value: any) => {
    updateConfig({ base: { ...config.base, [key]: value } });
  };

  const updateHair = (key: string, value: any) => {
    updateConfig({ hair: { ...config.hair, [key]: value } });
  };

  const updateEyes = (key: string, value: any) => {
    updateConfig({ eyes: { ...config.eyes, [key]: value } });
  };

  const updateFace = (key: string, value: any) => {
    updateConfig({ face: { ...config.face, [key]: value } });
  };

  const updateClothing = (key: string, value: any) => {
    updateConfig({ clothing: { ...config.clothing, [key]: value } });
  };

  const handleColorChange = (color: any) => {
    setTempColor(color.hex);
  };

  const applyColor = (target: string) => {
    switch (target) {
      case 'skin':
        updateBase('skinTone', tempColor);
        break;
      case 'hair':
        updateHair('color', tempColor);
        break;
      case 'eyes':
        updateEyes('color', tempColor);
        break;
      case 'lips':
        updateFace('lips', { ...config.face.lips, color: tempColor });
        break;
      case 'clothing':
        updateClothing('top', { ...config.clothing.top, color: tempColor });
        break;
    }
    setShowColorPicker(null);
  };

  const skinTones = [
    '#FDBCB4', '#F5DEB3', '#E5B887', '#D2691E',
    '#A0522D', '#8B4513', '#654321', '#3D2314',
  ];

  const hairColors = [
    '#000000', '#1C1C1C', '#4B0082', '#800080',
    '#8B4513', '#A0522D', '#D2691E', '#FFD700',
    '#FF0000', '#00FF00', '#0000FF', '#FF1493',
  ];

  const eyeColors = [
    '#8B4513', '#0000FF', '#008000', '#D2691E',
    '#808080', '#000000', '#FF0000', '#9400D3',
  ];

  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header Actions */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight="bold">
            Customize Appearance
          </Typography>
          <Stack direction="row" spacing={1}>
            <Tooltip title="Undo">
              <span>
                <IconButton
                  size="small"
                  onClick={onUndo}
                  disabled={!canUndo}
                >
                  <Undo />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Redo">
              <span>
                <IconButton
                  size="small"
                  onClick={onRedo}
                  disabled={!canRedo}
                >
                  <Redo />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Randomize">
              <IconButton
                size="small"
                onClick={onRandomize}
              >
                <Shuffle />
              </IconButton>
            </Tooltip>
            {onSave && (
              <Button
                size="small"
                variant="contained"
                startIcon={<Save />}
                onClick={onSave}
              >
                Save
              </Button>
            )}
          </Stack>
        </Stack>
      </Box>

      {/* Style Selector */}
      <Box sx={{ px: 2, pt: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Art Style
        </Typography>
        <ToggleButtonGroup
          value={config.style}
          exclusive
          onChange={(_, value) => value && updateConfig({ style: value })}
          size="small"
          fullWidth
        >
          <ToggleButton value="realistic">Realistic</ToggleButton>
          <ToggleButton value="anime">Anime</ToggleButton>
          <ToggleButton value="cartoon">Cartoon</ToggleButton>
          <ToggleButton value="minimalist">Minimal</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Customization Tabs */}
      <Tabs
        value={currentTab}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
      >
        <Tab icon={<Face />} label="Base" />
        <Tab icon={<Brush />} label="Hair" />
        <Tab icon={<Visibility />} label="Face" />
        <Tab icon={<Checkroom />} label="Clothing" />
        <Tab icon={<AutoAwesome />} label="Extras" />
      </Tabs>

      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {/* Base Tab */}
        <TabPanel value={currentTab} index={0}>
          <Stack spacing={3}>
            {/* Skin Tone */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Skin Tone
              </Typography>
              <Box display="flex" gap={1} flexWrap="wrap" mb={1}>
                {skinTones.map((tone) => (
                  <Box
                    key={tone}
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: tone,
                      borderRadius: 1,
                      border: config.base.skinTone === tone ? '3px solid' : '1px solid',
                      borderColor: config.base.skinTone === tone ? 'primary.main' : 'divider',
                      cursor: 'pointer',
                      '&:hover': { transform: 'scale(1.1)' },
                    }}
                    onClick={() => updateBase('skinTone', tone)}
                  />
                ))}
                <IconButton
                  size="small"
                  onClick={() => {
                    setTempColor(config.base.skinTone);
                    setShowColorPicker('skin');
                  }}
                >
                  <ColorLens />
                </IconButton>
              </Box>
            </Box>

            {/* Face Shape */}
            <FormControl fullWidth size="small">
              <InputLabel>Face Shape</InputLabel>
              <Select
                value={config.base.faceShape}
                onChange={(e) => updateBase('faceShape', e.target.value)}
                label="Face Shape"
              >
                <MenuItem value="oval">Oval</MenuItem>
                <MenuItem value="round">Round</MenuItem>
                <MenuItem value="square">Square</MenuItem>
                <MenuItem value="heart">Heart</MenuItem>
                <MenuItem value="diamond">Diamond</MenuItem>
                <MenuItem value="oblong">Oblong</MenuItem>
              </Select>
            </FormControl>

            {/* Body Type */}
            <FormControl fullWidth size="small">
              <InputLabel>Body Type</InputLabel>
              <Select
                value={config.base.bodyType}
                onChange={(e) => updateBase('bodyType', e.target.value)}
                label="Body Type"
              >
                <MenuItem value="slim">Slim</MenuItem>
                <MenuItem value="athletic">Athletic</MenuItem>
                <MenuItem value="average">Average</MenuItem>
                <MenuItem value="curvy">Curvy</MenuItem>
                <MenuItem value="muscular">Muscular</MenuItem>
                <MenuItem value="soft">Soft</MenuItem>
                <MenuItem value="petite">Petite</MenuItem>
              </Select>
            </FormControl>

            {/* Height */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Height
              </Typography>
              <ToggleButtonGroup
                value={config.base.height}
                exclusive
                onChange={(_, value) => value && updateBase('height', value)}
                size="small"
                fullWidth
              >
                <ToggleButton value="short">Short</ToggleButton>
                <ToggleButton value="average">Average</ToggleButton>
                <ToggleButton value="tall">Tall</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Stack>
        </TabPanel>

        {/* Hair Tab */}
        <TabPanel value={currentTab} index={1}>
          <Stack spacing={3}>
            {/* Hair Style */}
            <FormControl fullWidth size="small">
              <InputLabel>Hair Style</InputLabel>
              <Select
                value={config.hair.style}
                onChange={(e) => updateHair('style', e.target.value)}
                label="Hair Style"
              >
                <MenuItem value="straight">Straight</MenuItem>
                <MenuItem value="wavy">Wavy</MenuItem>
                <MenuItem value="curly">Curly</MenuItem>
                <MenuItem value="braided">Braided</MenuItem>
                <MenuItem value="ponytail">Ponytail</MenuItem>
                <MenuItem value="bun">Bun</MenuItem>
                <MenuItem value="bob">Bob</MenuItem>
                <MenuItem value="pixie">Pixie</MenuItem>
                <MenuItem value="long_flowing">Long Flowing</MenuItem>
                <MenuItem value="messy">Messy</MenuItem>
              </Select>
            </FormControl>

            {/* Hair Length */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Hair Length
              </Typography>
              <ToggleButtonGroup
                value={config.hair.length}
                exclusive
                onChange={(_, value) => value && updateHair('length', value)}
                size="small"
                fullWidth
              >
                <ToggleButton value="very_short">XS</ToggleButton>
                <ToggleButton value="short">S</ToggleButton>
                <ToggleButton value="medium">M</ToggleButton>
                <ToggleButton value="long">L</ToggleButton>
                <ToggleButton value="very_long">XL</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Hair Color */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Hair Color
              </Typography>
              <Box display="flex" gap={1} flexWrap="wrap" mb={1}>
                {hairColors.map((color) => (
                  <Box
                    key={color}
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: color,
                      borderRadius: 1,
                      border: config.hair.color === color ? '3px solid' : '1px solid',
                      borderColor: config.hair.color === color ? 'primary.main' : 'divider',
                      cursor: 'pointer',
                      '&:hover': { transform: 'scale(1.1)' },
                    }}
                    onClick={() => updateHair('color', color)}
                  />
                ))}
                <IconButton
                  size="small"
                  onClick={() => {
                    setTempColor(config.hair.color);
                    setShowColorPicker('hair');
                  }}
                >
                  <ColorLens />
                </IconButton>
              </Box>
            </Box>

            {/* Hair Texture */}
            <FormControl fullWidth size="small">
              <InputLabel>Hair Texture</InputLabel>
              <Select
                value={config.hair.texture}
                onChange={(e) => updateHair('texture', e.target.value)}
                label="Hair Texture"
              >
                <MenuItem value="silky">Silky</MenuItem>
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="coarse">Coarse</MenuItem>
                <MenuItem value="fluffy">Fluffy</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </TabPanel>

        {/* Face Tab */}
        <TabPanel value={currentTab} index={2}>
          <Stack spacing={3}>
            {/* Eye Shape */}
            <FormControl fullWidth size="small">
              <InputLabel>Eye Shape</InputLabel>
              <Select
                value={config.eyes.shape}
                onChange={(e) => updateEyes('shape', e.target.value)}
                label="Eye Shape"
              >
                <MenuItem value="almond">Almond</MenuItem>
                <MenuItem value="round">Round</MenuItem>
                <MenuItem value="hooded">Hooded</MenuItem>
                <MenuItem value="monolid">Monolid</MenuItem>
                <MenuItem value="upturned">Upturned</MenuItem>
                <MenuItem value="downturned">Downturned</MenuItem>
              </Select>
            </FormControl>

            {/* Eye Color */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Eye Color
              </Typography>
              <Box display="flex" gap={1} flexWrap="wrap" mb={1}>
                {eyeColors.map((color) => (
                  <Box
                    key={color}
                    sx={{
                      width: 40,
                      height: 40,
                      bgcolor: color,
                      borderRadius: '50%',
                      border: config.eyes.color === color ? '3px solid' : '1px solid',
                      borderColor: config.eyes.color === color ? 'primary.main' : 'divider',
                      cursor: 'pointer',
                      '&:hover': { transform: 'scale(1.1)' },
                    }}
                    onClick={() => updateEyes('color', color)}
                  />
                ))}
                <IconButton
                  size="small"
                  onClick={() => {
                    setTempColor(config.eyes.color);
                    setShowColorPicker('eyes');
                  }}
                >
                  <ColorLens />
                </IconButton>
              </Box>
            </Box>

            {/* Eye Size */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Eye Size
              </Typography>
              <ToggleButtonGroup
                value={config.eyes.size}
                exclusive
                onChange={(_, value) => value && updateEyes('size', value)}
                size="small"
                fullWidth
              >
                <ToggleButton value="small">Small</ToggleButton>
                <ToggleButton value="medium">Medium</ToggleButton>
                <ToggleButton value="large">Large</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Nose Type */}
            <FormControl fullWidth size="small">
              <InputLabel>Nose Type</InputLabel>
              <Select
                value={config.face.nose}
                onChange={(e) => updateFace('nose', e.target.value)}
                label="Nose Type"
              >
                <MenuItem value="button">Button</MenuItem>
                <MenuItem value="straight">Straight</MenuItem>
                <MenuItem value="roman">Roman</MenuItem>
                <MenuItem value="upturned">Upturned</MenuItem>
                <MenuItem value="wide">Wide</MenuItem>
                <MenuItem value="narrow">Narrow</MenuItem>
              </Select>
            </FormControl>

            {/* Lip Shape */}
            <FormControl fullWidth size="small">
              <InputLabel>Lip Shape</InputLabel>
              <Select
                value={config.face.lips.shape}
                onChange={(e) => updateFace('lips', { ...config.face.lips, shape: e.target.value })}
                label="Lip Shape"
              >
                <MenuItem value="heart">Heart</MenuItem>
                <MenuItem value="round">Round</MenuItem>
                <MenuItem value="wide">Wide</MenuItem>
                <MenuItem value="thin">Thin</MenuItem>
                <MenuItem value="cupid_bow">Cupid's Bow</MenuItem>
              </Select>
            </FormControl>

            {/* Lip Color */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Lip Color
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Box
                  sx={{
                    width: 60,
                    height: 30,
                    bgcolor: config.face.lips.color,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setTempColor(config.face.lips.color);
                    setShowColorPicker('lips');
                  }}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={config.face.lips.gloss}
                      onChange={(e) => updateFace('lips', { ...config.face.lips, gloss: e.target.checked })}
                    />
                  }
                  label="Lip Gloss"
                />
              </Box>
            </Box>
          </Stack>
        </TabPanel>

        {/* Clothing Tab */}
        <TabPanel value={currentTab} index={3}>
          <Stack spacing={3}>
            {/* Clothing Style */}
            <FormControl fullWidth size="small">
              <InputLabel>Style</InputLabel>
              <Select
                value={config.clothing.style}
                onChange={(e) => updateClothing('style', e.target.value)}
                label="Style"
              >
                <MenuItem value="casual">Casual</MenuItem>
                <MenuItem value="elegant">Elegant</MenuItem>
                <MenuItem value="sporty">Sporty</MenuItem>
                <MenuItem value="professional">Professional</MenuItem>
                <MenuItem value="alternative">Alternative</MenuItem>
                <MenuItem value="romantic">Romantic</MenuItem>
                <MenuItem value="trendy">Trendy</MenuItem>
                <MenuItem value="vintage">Vintage</MenuItem>
              </Select>
            </FormControl>

            {/* Top Color */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Top Color
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Box
                  sx={{
                    width: 80,
                    height: 40,
                    bgcolor: config.clothing.top.color,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setTempColor(config.clothing.top.color);
                    setShowColorPicker('clothing');
                  }}
                />
                <Typography variant="body2">{config.clothing.top.color}</Typography>
              </Box>
            </Box>

            {/* Color Palette */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Color Palette
              </Typography>
              <Stack direction="row" spacing={1}>
                <Chip
                  label="Primary"
                  sx={{ bgcolor: config.clothing.colors.primary }}
                  size="small"
                />
                <Chip
                  label="Secondary"
                  sx={{ bgcolor: config.clothing.colors.secondary }}
                  size="small"
                />
                <Chip
                  label="Accent"
                  sx={{ bgcolor: config.clothing.colors.accent }}
                  size="small"
                />
              </Stack>
            </Box>
          </Stack>
        </TabPanel>

        {/* Extras Tab */}
        <TabPanel value={currentTab} index={4}>
          <Stack spacing={3}>
            {/* Accessories */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Accessories
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {['glasses', 'earrings', 'necklace', 'hat'].map((acc) => (
                  <Chip
                    key={acc}
                    label={acc}
                    variant={config.accessories.some(a => a.type === acc) ? 'filled' : 'outlined'}
                    onClick={() => {
                      // Toggle accessory
                      const hasAccessory = config.accessories.some(a => a.type === acc as any);
                      if (hasAccessory) {
                        updateConfig({
                          accessories: config.accessories.filter(a => a.type !== acc),
                        });
                      } else {
                        updateConfig({
                          accessories: [...config.accessories, {
                            type: acc as any,
                            style: 'default',
                            color: '#000000',
                          }],
                        });
                      }
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Complexion */}
            <FormControl fullWidth size="small">
              <InputLabel>Complexion</InputLabel>
              <Select
                value={config.face.complexion}
                onChange={(e) => updateFace('complexion', e.target.value)}
                label="Complexion"
              >
                <MenuItem value="clear">Clear</MenuItem>
                <MenuItem value="freckled">Freckled</MenuItem>
                <MenuItem value="beauty_marks">Beauty Marks</MenuItem>
                <MenuItem value="rosy">Rosy</MenuItem>
              </Select>
            </FormControl>

            {/* Blush Intensity */}
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Blush Intensity
              </Typography>
              <Slider
                value={config.face.blush?.intensity || 0}
                onChange={(_, value) => updateFace('blush', {
                  ...config.face.blush,
                  intensity: value as number,
                  color: '#FFB6C1',
                  style: 'natural',
                })}
                min={0}
                max={100}
                valueLabelDisplay="auto"
              />
            </Box>
          </Stack>
        </TabPanel>
      </Box>

      {/* Color Picker Dialog */}
      {showColorPicker && (
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 2,
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle2" gutterBottom>
            Choose Color
          </Typography>
          <ChromePicker
            color={tempColor}
            onChange={handleColorChange}
          />
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Button
              size="small"
              onClick={() => setShowColorPicker(null)}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => applyColor(showColorPicker)}
            >
              Apply
            </Button>
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default CustomizationPanel;