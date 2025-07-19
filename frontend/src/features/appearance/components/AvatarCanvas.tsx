import React, { useMemo, useRef, useEffect } from 'react';
import { Box, Paper } from '@mui/material';
import { AvatarConfig, Expression, AvatarStyle } from '../types/appearance.types';
import { generateAvatarSVG } from '../utils/avatarRenderer';

interface AvatarCanvasProps {
  config: AvatarConfig;
  expression?: Expression;
  size?: 'small' | 'medium' | 'large' | 'full';
  animate?: boolean;
  onClick?: () => void;
  showBackground?: boolean;
  backgroundType?: 'gradient' | 'solid' | 'pattern' | 'scene';
}

const sizeMap = {
  small: { width: 150, height: 150 },
  medium: { width: 300, height: 300 },
  large: { width: 450, height: 450 },
  full: { width: '100%', height: '100%' },
};

const AvatarCanvas: React.FC<AvatarCanvasProps> = ({
  config,
  expression,
  size = 'medium',
  animate = true,
  onClick,
  showBackground = true,
  backgroundType = 'gradient',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number>();

  // Generate SVG based on config
  const avatarSVG = useMemo(() => {
    return generateAvatarSVG(config, expression);
  }, [config, expression]);

  // Animation loop for idle animations
  useEffect(() => {
    if (!animate || !config.animations.idleAnimation) return;

    let time = 0;
    const animationLoop = () => {
      time += 0.016; // ~60fps

      // Subtle breathing animation
      if (config.animations.breathing && containerRef.current) {
        const breathScale = 1 + Math.sin(time * 2) * 0.01;
        containerRef.current.style.transform = `scaleY(${breathScale})`;
      }

      animationFrameRef.current = requestAnimationFrame(animationLoop);
    };

    animationLoop();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate, config.animations]);

  const getBackground = () => {
    switch (backgroundType) {
      case 'gradient':
        return `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`;
      case 'solid':
        return '#f5f5f5';
      case 'pattern':
        return `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`;
      case 'scene':
        return `linear-gradient(to bottom, #87CEEB 0%, #98D8E8 100%)`;
      default:
        return 'transparent';
    }
  };

  const getStyleSpecificClasses = () => {
    switch (config.style) {
      case 'anime':
        return 'avatar-anime';
      case 'cartoon':
        return 'avatar-cartoon';
      case 'minimalist':
        return 'avatar-minimalist';
      case 'pixel':
        return 'avatar-pixel';
      case 'watercolor':
        return 'avatar-watercolor';
      case 'sketch':
        return 'avatar-sketch';
      default:
        return 'avatar-realistic';
    }
  };

  return (
    <Paper
      ref={containerRef}
      sx={{
        ...sizeMap[size],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: showBackground ? getBackground() : 'transparent',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        overflow: 'hidden',
        position: 'relative',
        '&:hover': onClick ? {
          transform: 'scale(1.02)',
          boxShadow: 4,
        } : {},
      }}
      onClick={onClick}
      className={getStyleSpecificClasses()}
    >
      {/* Avatar SVG Container */}
      <Box
        sx={{
          width: '90%',
          height: '90%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
        dangerouslySetInnerHTML={{ __html: avatarSVG }}
      />

      {/* Expression Effects */}
      {expression?.sparkles && (
        <Box
          className="sparkles"
          sx={{
            position: 'absolute',
            top: '10%',
            left: '10%',
            right: '10%',
            bottom: '10%',
            pointerEvents: 'none',
            '&::before, &::after': {
              content: '""',
              position: 'absolute',
              width: '4px',
              height: '4px',
              background: '#FFD700',
              borderRadius: '50%',
              animation: 'sparkle 2s infinite',
            },
            '&::before': {
              top: '20%',
              left: '30%',
              animationDelay: '0s',
            },
            '&::after': {
              top: '40%',
              right: '30%',
              animationDelay: '1s',
            },
          }}
        />
      )}

      {/* Mood Overlay */}
      {expression?.blush && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at center 40%, rgba(255, 192, 203, 0.3) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Style-specific CSS */}
      <style jsx global>{`
        @keyframes sparkle {
          0%, 100% { opacity: 0; transform: scale(0); }
          50% { opacity: 1; transform: scale(1); }
        }

        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }

        .avatar-anime {
          filter: contrast(1.1) saturate(1.2);
        }

        .avatar-cartoon {
          filter: contrast(1.2) brightness(1.1);
        }

        .avatar-minimalist {
          filter: contrast(1.3);
        }

        .avatar-pixel {
          image-rendering: pixelated;
          filter: contrast(1.5);
        }

        .avatar-watercolor {
          filter: blur(0.5px) saturate(0.8);
        }

        .avatar-sketch {
          filter: contrast(2) grayscale(1);
        }

        .avatar-realistic {
          filter: saturate(1.1);
        }

        .avatar-eyes {
          animation: ${animate ? 'blink 4s infinite' : 'none'};
          transform-origin: center;
        }
      `}</style>
    </Paper>
  );
};

export default AvatarCanvas;