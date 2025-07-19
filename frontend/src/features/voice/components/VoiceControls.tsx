import React, { useState } from 'react';
import {
  Box,
  Stack,
  IconButton,
  Slider,
  Typography,
  Tooltip,
  Chip,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Mic,
  MicOff,
  PlayArrow,
  Pause,
  Stop,
  VolumeUp,
  VolumeDown,
  VolumeOff,
  VolumeMute,
  FiberManualRecord,
  RadioButtonUnchecked,
  Settings,
  Headset,
} from '@mui/icons-material';
import { VoiceControlsProps } from '../types/voice.types';

const VoiceControls: React.FC<VoiceControlsProps> = ({
  isRecording,
  isPlaying,
  onStartRecording,
  onStopRecording,
  onStartPlayback,
  onStopPlayback,
  volume,
  onVolumeChange,
  disabled = false,
}) => {
  const theme = useTheme();
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(volume);

  /**
   * Toggle recording
   */
  const handleRecordingToggle = () => {
    if (isRecording) {
      onStopRecording();
    } else {
      onStartRecording();
    }
  };

  /**
   * Toggle playback
   */
  const handlePlaybackToggle = () => {
    if (isPlaying) {
      onStopPlayback();
    } else {
      onStartPlayback();
    }
  };

  /**
   * Handle volume change
   */
  const handleVolumeChange = (event: Event, newValue: number | number[]) => {
    const volumeValue = Array.isArray(newValue) ? newValue[0] : newValue;
    onVolumeChange(volumeValue / 100);
  };

  /**
   * Toggle mute
   */
  const handleMuteToggle = () => {
    if (volume > 0) {
      setPreviousVolume(volume);
      onVolumeChange(0);
    } else {
      onVolumeChange(previousVolume);
    }
  };

  /**
   * Get volume icon based on volume level
   */
  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeOff />;
    if (volume < 0.3) return <VolumeDown />;
    return <VolumeUp />;
  };

  /**
   * Get recording button color
   */
  const getRecordingButtonColor = () => {
    if (disabled) return 'default';
    return isRecording ? 'secondary' : 'primary';
  };

  /**
   * Get recording button style
   */
  const getRecordingButtonStyle = () => {
    if (isRecording) {
      return {
        bgcolor: theme.palette.error.main,
        color: 'white',
        '&:hover': {
          bgcolor: theme.palette.error.dark,
        },
        animation: 'pulse 2s infinite',
        '@keyframes pulse': {
          '0%': {
            boxShadow: `0 0 0 0 ${alpha(theme.palette.error.main, 0.7)}`,
          },
          '70%': {
            boxShadow: `0 0 0 10px ${alpha(theme.palette.error.main, 0)}`,
          },
          '100%': {
            boxShadow: `0 0 0 0 ${alpha(theme.palette.error.main, 0)}`,
          },
        },
      };
    }
    return {};
  };

  return (
    <Box
      sx={{
        p: 2,
        bgcolor: alpha(theme.palette.background.paper, 0.8),
        borderRadius: 2,
        border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
      }}
    >
      <Stack spacing={2}>
        {/* Main Controls */}
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
          {/* Recording Control */}
          <Tooltip title={isRecording ? 'Stop Recording' : 'Start Recording'}>
            <span>
              <IconButton
                onClick={handleRecordingToggle}
                disabled={disabled}
                size="large"
                sx={{
                  ...getRecordingButtonStyle(),
                  border: isRecording ? 'none' : `2px solid ${theme.palette.primary.main}`,
                }}
              >
                {isRecording ? <FiberManualRecord /> : <Mic />}
              </IconButton>
            </span>
          </Tooltip>

          {/* Playback Control */}
          <Tooltip title={isPlaying ? 'Stop Playback' : 'Start Playback'}>
            <span>
              <IconButton
                onClick={handlePlaybackToggle}
                disabled={disabled}
                size="large"
                color={isPlaying ? 'secondary' : 'default'}
                sx={{
                  border: `2px solid ${isPlaying ? theme.palette.secondary.main : theme.palette.divider}`,
                }}
              >
                {isPlaying ? <Stop /> : <PlayArrow />}
              </IconButton>
            </span>
          </Tooltip>

          {/* Volume Control */}
          <Tooltip title="Volume Control">
            <span>
              <IconButton
                onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                disabled={disabled}
                color={volume > 0 ? 'primary' : 'default'}
              >
                {getVolumeIcon()}
              </IconButton>
            </span>
          </Tooltip>

          {/* Mute Toggle */}
          <Tooltip title={volume > 0 ? 'Mute' : 'Unmute'}>
            <span>
              <IconButton
                onClick={handleMuteToggle}
                disabled={disabled}
                color={volume === 0 ? 'error' : 'default'}
                size="small"
              >
                {volume === 0 ? <VolumeMute /> : <Headset />}
              </IconButton>
            </span>
          </Tooltip>
        </Stack>

        {/* Volume Slider */}
        <Box
          sx={{
            overflow: 'hidden',
            transition: 'max-height 0.3s ease',
            maxHeight: showVolumeSlider ? 60 : 0,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center" sx={{ pt: showVolumeSlider ? 1 : 0 }}>
            <VolumeDown fontSize="small" color="action" />
            
            <Slider
              value={volume * 100}
              onChange={handleVolumeChange}
              disabled={disabled}
              min={0}
              max={100}
              step={5}
              sx={{
                flex: 1,
                '& .MuiSlider-thumb': {
                  width: 16,
                  height: 16,
                },
                '& .MuiSlider-track': {
                  height: 4,
                },
                '& .MuiSlider-rail': {
                  height: 4,
                },
              }}
            />
            
            <VolumeUp fontSize="small" color="action" />
            
            <Typography variant="caption" sx={{ minWidth: 40, textAlign: 'right' }}>
              {Math.round(volume * 100)}%
            </Typography>
          </Stack>
        </Box>

        {/* Status Indicators */}
        <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
          {/* Recording Status */}
          {isRecording && (
            <Chip
              icon={<FiberManualRecord />}
              label="Recording"
              size="small"
              color="error"
              sx={{
                animation: 'blink 1s infinite',
                '@keyframes blink': {
                  '0%, 50%': { opacity: 1 },
                  '51%, 100%': { opacity: 0.7 },
                },
              }}
            />
          )}

          {/* Playing Status */}
          {isPlaying && (
            <Chip
              icon={<PlayArrow />}
              label="Playing"
              size="small"
              color="secondary"
            />
          )}

          {/* Muted Status */}
          {volume === 0 && (
            <Chip
              icon={<VolumeMute />}
              label="Muted"
              size="small"
              color="default"
              variant="outlined"
            />
          )}

          {/* Disabled Status */}
          {disabled && (
            <Chip
              label="Voice Disabled"
              size="small"
              color="default"
              variant="outlined"
            />
          )}
        </Stack>

        {/* Quick Actions */}
        <Stack direction="row" spacing={1} justifyContent="center">
          <Tooltip title="Quick mute/unmute">
            <span>
              <IconButton
                onClick={handleMuteToggle}
                disabled={disabled}
                size="small"
                sx={{
                  bgcolor: volume === 0 ? alpha(theme.palette.error.main, 0.1) : 'transparent',
                  '&:hover': {
                    bgcolor: volume === 0 
                      ? alpha(theme.palette.error.main, 0.2)
                      : alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                {volume === 0 ? <VolumeMute /> : <VolumeUp />}
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Volume 25%">
            <span>
              <IconButton
                onClick={() => onVolumeChange(0.25)}
                disabled={disabled}
                size="small"
                sx={{
                  bgcolor: Math.abs(volume - 0.25) < 0.05 ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                }}
              >
                <Typography variant="caption">25%</Typography>
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Volume 50%">
            <span>
              <IconButton
                onClick={() => onVolumeChange(0.5)}
                disabled={disabled}
                size="small"
                sx={{
                  bgcolor: Math.abs(volume - 0.5) < 0.05 ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                }}
              >
                <Typography variant="caption">50%</Typography>
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Volume 75%">
            <span>
              <IconButton
                onClick={() => onVolumeChange(0.75)}
                disabled={disabled}
                size="small"
                sx={{
                  bgcolor: Math.abs(volume - 0.75) < 0.05 ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                }}
              >
                <Typography variant="caption">75%</Typography>
              </IconButton>
            </span>
          </Tooltip>

          <Tooltip title="Volume 100%">
            <span>
              <IconButton
                onClick={() => onVolumeChange(1.0)}
                disabled={disabled}
                size="small"
                sx={{
                  bgcolor: Math.abs(volume - 1.0) < 0.05 ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                }}
              >
                <Typography variant="caption">100%</Typography>
              </IconButton>
            </span>
          </Tooltip>
        </Stack>

        {/* Advanced Controls */}
        <Stack direction="row" spacing={1} justifyContent="center">
          <Typography variant="caption" color="text.secondary">
            Voice Controls
          </Typography>
          
          {/* Recording indicator dot */}
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: isRecording 
                ? theme.palette.error.main 
                : isPlaying 
                  ? theme.palette.secondary.main 
                  : theme.palette.grey[400],
              animation: isRecording ? 'pulse 1s infinite' : undefined,
              alignSelf: 'center',
            }}
          />
        </Stack>
      </Stack>
    </Box>
  );
};

export default VoiceControls;