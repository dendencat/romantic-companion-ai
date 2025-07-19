import React, { useRef, useEffect, useState } from 'react';
import {
  Box,
  useTheme,
  alpha,
  Typography,
  Stack,
  Chip,
} from '@mui/material';
import {
  AudioVisualizerProps,
  AudioVisualizationData,
} from '../types/voice.types';
import { EmotionState, PrimaryEmotion } from '../../ai/types/ai.types';

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  audioData,
  type = 'waveform',
  color,
  responsive = true,
  showEmotion = false,
  animate = true,
  size = 'medium',
}) => {
  const theme = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [dimensions, setDimensions] = useState({ width: 400, height: 100 });
  
  // Size configurations
  const sizeConfig = {
    small: { width: 300, height: 60 },
    medium: { width: 400, height: 100 },
    large: { width: 600, height: 150 },
  };

  // Color configurations
  const visualizerColor = color || theme.palette.primary.main;
  const backgroundColor = alpha(visualizerColor, 0.1);
  const gradientColor = alpha(visualizerColor, 0.8);

  /**
   * Update dimensions based on container size
   */
  useEffect(() => {
    if (responsive && canvasRef.current) {
      const updateDimensions = () => {
        const container = canvasRef.current?.parentElement;
        if (container) {
          const containerWidth = container.clientWidth;
          const aspectRatio = sizeConfig[size].width / sizeConfig[size].height;
          setDimensions({
            width: Math.min(containerWidth - 32, sizeConfig[size].width),
            height: Math.min((containerWidth - 32) / aspectRatio, sizeConfig[size].height),
          });
        }
      };

      updateDimensions();
      window.addEventListener('resize', updateDimensions);
      return () => window.removeEventListener('resize', updateDimensions);
    } else {
      setDimensions(sizeConfig[size]);
    }
  }, [responsive, size]);

  /**
   * Main rendering effect
   */
  useEffect(() => {
    if (!canvasRef.current || !audioData) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    if (audioData.isActive) {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, alpha(visualizerColor, 0.05));
      gradient.addColorStop(0.5, alpha(visualizerColor, 0.1));
      gradient.addColorStop(1, alpha(visualizerColor, 0.05));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Render based on type
    switch (type) {
      case 'waveform':
        renderWaveform(ctx, audioData, canvas.width, canvas.height);
        break;
      case 'frequency':
        renderFrequencyBars(ctx, audioData, canvas.width, canvas.height);
        break;
      case 'circular':
        renderCircularVisualization(ctx, audioData, canvas.width, canvas.height);
        break;
      case 'bars':
        renderVerticalBars(ctx, audioData, canvas.width, canvas.height);
        break;
      default:
        renderWaveform(ctx, audioData, canvas.width, canvas.height);
    }

    // Animation loop
    if (animate && audioData.isActive) {
      animationRef.current = requestAnimationFrame(() => {
        // Trigger re-render for animation
        setDimensions(prev => ({ ...prev }));
      });
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioData, dimensions, type, animate, visualizerColor]);

  /**
   * Render waveform visualization
   */
  const renderWaveform = (
    ctx: CanvasRenderingContext2D,
    data: AudioVisualizationData,
    width: number,
    height: number
  ) => {
    const waveform = data.waveform || [];
    const centerY = height / 2;
    const amplitude = height * 0.4;
    
    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, visualizerColor);
    gradient.addColorStop(0.5, alpha(visualizerColor, 0.8));
    gradient.addColorStop(1, visualizerColor);
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    
    for (let i = 0; i < waveform.length; i++) {
      const x = (i / waveform.length) * width;
      const y = centerY + (waveform[i] - 0.5) * amplitude * (data.isActive ? 1 : 0.3);
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    
    ctx.stroke();
    
    // Add glow effect if active
    if (data.isActive && data.volume > 0.1) {
      ctx.shadowColor = visualizerColor;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  };

  /**
   * Render frequency bars visualization
   */
  const renderFrequencyBars = (
    ctx: CanvasRenderingContext2D,
    data: AudioVisualizationData,
    width: number,
    height: number
  ) => {
    const frequency = data.frequency || [];
    const barCount = Math.min(frequency.length, 64);
    const barWidth = width / barCount;
    const maxHeight = height * 0.8;
    
    // Create gradient
    const gradient = ctx.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, alpha(visualizerColor, 0.6));
    gradient.addColorStop(0.5, visualizerColor);
    gradient.addColorStop(1, alpha(visualizerColor, 0.9));
    
    for (let i = 0; i < barCount; i++) {
      const barHeight = frequency[i] * maxHeight * (data.isActive ? 1 : 0.2);
      const x = i * barWidth;
      const y = height - barHeight;
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth - 1, barHeight);
      
      // Add reflection effect
      if (data.isActive && barHeight > height * 0.3) {
        const reflectionGradient = ctx.createLinearGradient(0, height, 0, height + barHeight * 0.3);
        reflectionGradient.addColorStop(0, alpha(visualizerColor, 0.3));
        reflectionGradient.addColorStop(1, 'transparent');
        
        ctx.fillStyle = reflectionGradient;
        ctx.fillRect(x, height, barWidth - 1, barHeight * 0.3);
      }
    }
  };

  /**
   * Render circular visualization
   */
  const renderCircularVisualization = (
    ctx: CanvasRenderingContext2D,
    data: AudioVisualizationData,
    width: number,
    height: number
  ) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.3;
    const frequency = data.frequency || [];
    const barCount = Math.min(frequency.length, 32);
    
    // Draw center circle
    const centerRadius = radius * 0.3;
    const centerGradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, centerRadius
    );
    centerGradient.addColorStop(0, alpha(visualizerColor, 0.8));
    centerGradient.addColorStop(1, alpha(visualizerColor, 0.3));
    
    ctx.fillStyle = centerGradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, centerRadius * (data.isActive ? 1 + data.volume : 1), 0, Math.PI * 2);
    ctx.fill();
    
    // Draw frequency bars in circle
    for (let i = 0; i < barCount; i++) {
      const angle = (i / barCount) * Math.PI * 2;
      const barHeight = frequency[i] * radius * 0.8 * (data.isActive ? 1 : 0.3);
      
      const startX = centerX + Math.cos(angle) * radius;
      const startY = centerY + Math.sin(angle) * radius;
      const endX = centerX + Math.cos(angle) * (radius + barHeight);
      const endY = centerY + Math.sin(angle) * (radius + barHeight);
      
      ctx.strokeStyle = visualizerColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }
  };

  /**
   * Render vertical bars visualization
   */
  const renderVerticalBars = (
    ctx: CanvasRenderingContext2D,
    data: AudioVisualizationData,
    width: number,
    height: number
  ) => {
    const frequency = data.frequency || [];
    const barCount = Math.min(frequency.length, 32);
    const barWidth = (width * 0.8) / barCount;
    const spacing = (width * 0.2) / (barCount + 1);
    const maxHeight = height * 0.7;
    
    for (let i = 0; i < barCount; i++) {
      const barHeight = frequency[i] * maxHeight * (data.isActive ? 1 : 0.2);
      const x = spacing + i * (barWidth + spacing / barCount);
      const y = (height - barHeight) / 2;
      
      // Create bar gradient
      const barGradient = ctx.createLinearGradient(x, y + barHeight, x, y);
      barGradient.addColorStop(0, alpha(visualizerColor, 0.4));
      barGradient.addColorStop(0.5, visualizerColor);
      barGradient.addColorStop(1, alpha(visualizerColor, 0.8));
      
      ctx.fillStyle = barGradient;
      ctx.fillRect(x, y, barWidth, barHeight);
      
      // Add highlight
      if (data.isActive && frequency[i] > 0.5) {
        ctx.fillStyle = alpha('#ffffff', 0.3);
        ctx.fillRect(x, y, barWidth * 0.3, barHeight);
      }
    }
  };

  /**
   * Get emotion color for visualization
   */
  const getEmotionColor = (emotion: PrimaryEmotion): string => {
    switch (emotion) {
      case 'joy': return theme.palette.success.main;
      case 'love': return theme.palette.error.main;
      case 'sadness': return theme.palette.info.main;
      case 'anger': return theme.palette.warning.main;
      case 'fear': return theme.palette.grey[600];
      case 'surprise': return theme.palette.secondary.main;
      default: return theme.palette.primary.main;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        width: '100%',
        minHeight: dimensions.height + 40,
      }}
    >
      {/* Emotion Display */}
      {showEmotion && audioData.emotion && (
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={`${audioData.emotion.primary} (${Math.round(audioData.emotion.intensity * 100)}%)`}
            size="small"
            sx={{
              bgcolor: alpha(getEmotionColor(audioData.emotion.primary), 0.1),
              color: getEmotionColor(audioData.emotion.primary),
              border: `1px solid ${alpha(getEmotionColor(audioData.emotion.primary), 0.3)}`,
            }}
          />
        </Stack>
      )}

      {/* Canvas Visualization */}
      <Box
        sx={{
          border: `1px solid ${alpha(visualizerColor, 0.2)}`,
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: backgroundColor,
          boxShadow: audioData.isActive 
            ? `0 4px 20px ${alpha(visualizerColor, 0.3)}`
            : `0 2px 8px ${alpha(theme.palette.grey[500], 0.1)}`,
          transition: 'box-shadow 0.3s ease',
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            width: dimensions.width,
            height: dimensions.height,
          }}
        />
      </Box>

      {/* Activity Indicator */}
      <Stack direction="row" spacing={2} alignItems="center">
        <Typography variant="caption" color="text.secondary">
          {audioData.isActive ? 'Active' : 'Inactive'}
        </Typography>
        
        {audioData.volume !== undefined && (
          <Typography variant="caption" color="text.secondary">
            Volume: {Math.round(audioData.volume * 100)}%
          </Typography>
        )}
        
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: audioData.isActive ? theme.palette.success.main : theme.palette.grey[400],
            animation: audioData.isActive ? 'pulse 2s infinite' : undefined,
            '@keyframes pulse': {
              '0%': { opacity: 1 },
              '50%': { opacity: 0.5 },
              '100%': { opacity: 1 },
            },
          }}
        />
      </Stack>
    </Box>
  );
};

export default AudioVisualizer;