import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Stack,
  Typography,
  IconButton,
  Button,
  Fab,
  Tooltip,
  Collapse,
  Alert,
  LinearProgress,
  Chip,
  useTheme,
  alpha,
  CircularProgress,
} from '@mui/material';
import {
  Mic,
  MicOff,
  VolumeUp,
  VolumeOff,
  Pause,
  PlayArrow,
  Stop,
  Settings,
  Equalizer,
  RecordVoiceOver,
  Hearing,
  Psychology,
  AutoAwesome,
  Warning,
  CheckCircle,
} from '@mui/icons-material';
import {
  VoiceInterfaceProps,
  VoiceMessage,
  VoiceState,
  VoiceRecognitionResult,
  VoiceSynthesisRequest,
  VoiceError,
  RealTimeVoiceData,
  AudioVisualizationData,
} from '../types/voice.types';
import { EmotionState } from '../../ai/types/ai.types';
import SpeechRecognitionService from '../services/SpeechRecognitionService';
import VoiceSynthesisService from '../services/VoiceSynthesisService';
import AudioVisualizer from './AudioVisualizer';
import VoiceControls from './VoiceControls';
import EmotionAnalyzer from '../../ai/services/EmotionAnalyzer';

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({
  conversationId,
  personality,
  onVoiceMessage,
  onVoiceStart,
  onVoiceEnd,
  enableVisualizations = true,
  enableEmotionDetection = true,
  allowInterruption = true,
}) => {
  const theme = useTheme();
  const recognitionService = useRef<SpeechRecognitionService | null>(null);
  const synthesisService = useRef<VoiceSynthesisService | null>(null);
  const emotionAnalyzer = useRef<EmotionAnalyzer>(new EmotionAnalyzer());
  
  // Voice states
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  
  // Audio data
  const [realtimeData, setRealtimeData] = useState<RealTimeVoiceData | null>(null);
  const [visualizationData, setVisualizationData] = useState<AudioVisualizationData | null>(null);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionState | null>(null);
  
  // UI states
  const [showSettings, setShowSettings] = useState(false);
  const [currentError, setCurrentError] = useState<VoiceError | null>(null);
  const [volume, setVolume] = useState(0.8);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [conversationDuration, setConversationDuration] = useState(0);
  
  // Refs
  const conversationStartTime = useRef<number | null>(null);
  const durationInterval = useRef<NodeJS.Timeout | null>(null);

  /**
   * Initialize voice services
   */
  useEffect(() => {
    initializeVoiceServices();
    
    return () => {
      cleanup();
    };
  }, []);

  /**
   * Update conversation duration
   */
  useEffect(() => {
    if (isListening || isSpeaking) {
      if (!conversationStartTime.current) {
        conversationStartTime.current = Date.now();
      }
      
      if (!durationInterval.current) {
        durationInterval.current = setInterval(() => {
          if (conversationStartTime.current) {
            setConversationDuration(Date.now() - conversationStartTime.current);
          }
        }, 1000);
      }
    } else {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
        durationInterval.current = null;
      }
    }
  }, [isListening, isSpeaking]);

  /**
   * Initialize voice services
   */
  const initializeVoiceServices = async () => {
    try {
      // Check browser support
      const speechRecognitionSupported = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
      const speechSynthesisSupported = 'speechSynthesis' in window;
      
      if (!speechRecognitionSupported || !speechSynthesisSupported) {
        setIsSupported(false);
        setCurrentError({
          type: 'unsupported_browser',
          message: 'Voice features are not supported in this browser',
          recoverable: false,
          suggestions: ['Try using Chrome, Edge, or Safari', 'Update your browser to the latest version'],
        });
        return;
      }

      // Initialize recognition service
      recognitionService.current = new SpeechRecognitionService({
        language: 'en-US',
        continuous: true,
        interimResults: true,
        enableEmotionDetection: enableEmotionDetection,
        adaptToPersonality: true,
      });

      // Initialize synthesis service
      synthesisService.current = new VoiceSynthesisService();

      // Setup event handlers
      setupRecognitionHandlers();
      setupSynthesisHandlers();

      // Check microphone permission
      await checkMicrophonePermission();
      
    } catch (error) {
      console.error('Failed to initialize voice services:', error);
      setCurrentError({
        type: 'audio_context_error',
        message: 'Failed to initialize voice services',
        recoverable: true,
        suggestions: ['Refresh the page', 'Check browser permissions'],
      });
    }
  };

  /**
   * Setup recognition event handlers
   */
  const setupRecognitionHandlers = () => {
    if (!recognitionService.current) return;

    recognitionService.current.onResult((result: VoiceRecognitionResult) => {
      setLastTranscript(result.transcript);
      setIsProcessing(false);
      
      if (result.emotion) {
        setCurrentEmotion(result.emotion);
      }
      
      if (result.isFinal) {
        // Create voice message
        const voiceMessage: VoiceMessage = {
          id: `voice-${Date.now()}`,
          speaker: 'user',
          transcript: result.transcript,
          duration: result.duration,
          timestamp: result.timestamp,
          emotion: result.emotion,
          confidence: result.confidence,
        };
        
        onVoiceMessage(voiceMessage);
      }
    });

    recognitionService.current.onStateChange((state: VoiceState) => {
      setVoiceState(state);
      setIsListening(state === 'listening');
      setIsProcessing(state === 'processing');
    });

    recognitionService.current.onError((error: VoiceError) => {
      setCurrentError(error);
      setIsListening(false);
      setIsProcessing(false);
    });

    recognitionService.current.onRealtimeData((data: RealTimeVoiceData) => {
      setRealtimeData(data);
    });
  };

  /**
   * Setup synthesis event handlers
   */
  const setupSynthesisHandlers = () => {
    if (!synthesisService.current) return;

    synthesisService.current.onSpeechStart(() => {
      setIsSpeaking(true);
      onVoiceStart();
    });

    synthesisService.current.onSpeechEnd(() => {
      setIsSpeaking(false);
      onVoiceEnd();
    });

    synthesisService.current.onSpeechError((error: VoiceError) => {
      setCurrentError(error);
      setIsSpeaking(false);
    });

    synthesisService.current.onVisualizationData((data: AudioVisualizationData) => {
      setVisualizationData(data);
    });
  };

  /**
   * Check microphone permission
   */
  const checkMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setHasPermission(true);
    } catch (error) {
      setHasPermission(false);
      setCurrentError({
        type: 'permission_denied',
        message: 'Microphone permission is required for voice features',
        recoverable: true,
        suggestions: ['Click allow when prompted', 'Check browser settings', 'Ensure microphone is connected'],
      });
    }
  };

  /**
   * Start voice recognition
   */
  const startListening = useCallback(async () => {
    if (!recognitionService.current || !hasPermission) {
      await checkMicrophonePermission();
      return;
    }

    try {
      setCurrentError(null);
      await recognitionService.current.startRecognition();
    } catch (error) {
      setCurrentError({
        type: 'recognition_failed',
        message: 'Failed to start voice recognition',
        recoverable: true,
        suggestions: ['Try again', 'Check microphone connection'],
      });
    }
  }, [hasPermission]);

  /**
   * Stop voice recognition
   */
  const stopListening = useCallback(() => {
    if (recognitionService.current) {
      recognitionService.current.stopRecognition();
    }
  }, []);

  /**
   * Speak AI response
   */
  const speakResponse = useCallback(async (
    text: string,
    emotion?: EmotionState
  ) => {
    if (!synthesisService.current) return;

    // Stop any current speech
    synthesisService.current.stopSpeech();

    // Stop listening while speaking (if interruption not allowed)
    if (!allowInterruption && isListening) {
      stopListening();
    }

    const request: VoiceSynthesisRequest = {
      text,
      emotion,
      personality,
      priority: 'normal',
      enableInterruption: allowInterruption,
    };

    try {
      const result = await synthesisService.current.synthesizeSpeech(request);
      
      if (result.success) {
        // Create AI voice message
        const voiceMessage: VoiceMessage = {
          id: `voice-ai-${Date.now()}`,
          speaker: 'ai',
          transcript: text,
          duration: result.duration,
          timestamp: new Date().toISOString(),
          emotion: result.emotion,
          confidence: 1.0,
          personality,
        };
        
        onVoiceMessage(voiceMessage);
      }
    } catch (error) {
      console.error('Speech synthesis failed:', error);
    }
  }, [personality, allowInterruption, isListening, stopListening, onVoiceMessage]);

  /**
   * Toggle listening state
   */
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  /**
   * Stop all voice activity
   */
  const stopAllVoiceActivity = useCallback(() => {
    stopListening();
    if (synthesisService.current) {
      synthesisService.current.stopSpeech();
    }
  }, [stopListening]);

  /**
   * Format duration
   */
  const formatDuration = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    }
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  /**
   * Get voice state color
   */
  const getVoiceStateColor = (state: VoiceState): string => {
    switch (state) {
      case 'listening': return theme.palette.success.main;
      case 'speaking': return theme.palette.primary.main;
      case 'processing': return theme.palette.warning.main;
      case 'error': return theme.palette.error.main;
      default: return theme.palette.grey[400];
    }
  };

  /**
   * Get voice state icon
   */
  const getVoiceStateIcon = () => {
    if (isProcessing) return <CircularProgress size={24} />;
    if (isListening) return <Hearing />;
    if (isSpeaking) return <RecordVoiceOver />;
    return <Psychology />;
  };

  /**
   * Cleanup
   */
  const cleanup = () => {
    if (recognitionService.current) {
      recognitionService.current.dispose();
    }
    if (synthesisService.current) {
      synthesisService.current.dispose();
    }
    if (durationInterval.current) {
      clearInterval(durationInterval.current);
    }
  };

  // Don't render if not supported
  if (!isSupported) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Warning color="warning" sx={{ fontSize: 48, mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          Voice Features Not Supported
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Your browser doesn't support voice recognition or synthesis.
          Please try using Chrome, Edge, or Safari.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
      elevation={2}
    >
      {/* Header */}
      <Box 
        sx={{ 
          p: 2, 
          borderBottom: 1, 
          borderColor: 'divider',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {getVoiceStateIcon()}
            <Typography variant="h6" fontWeight="bold">
              Voice Conversation
            </Typography>
          </Box>
          
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={voiceState.replace('_', ' ')}
                size="small"
                sx={{
                  bgcolor: getVoiceStateColor(voiceState),
                  color: 'white',
                }}
              />
              
              {(isListening || isSpeaking) && (
                <Chip
                  label={formatDuration(conversationDuration)}
                  size="small"
                  variant="outlined"
                />
              )}
              
              {currentEmotion && (
                <Chip
                  label={`${currentEmotion.primary} (${Math.round(currentEmotion.intensity * 100)}%)`}
                  size="small"
                  color="secondary"
                  variant="outlined"
                />
              )}
            </Stack>
          </Box>

          <IconButton
            size="small"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings />
          </IconButton>
        </Stack>
      </Box>

      {/* Error Alert */}
      {currentError && (
        <Collapse in={true}>
          <Alert 
            severity="error"
            sx={{ mx: 2, mt: 2 }}
            onClose={() => setCurrentError(null)}
            action={
              currentError.recoverable && (
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => {
                    setCurrentError(null);
                    if (currentError.type === 'permission_denied') {
                      checkMicrophonePermission();
                    }
                  }}
                >
                  Retry
                </Button>
              )
            }
          >
            <Typography variant="body2" fontWeight="bold">
              {currentError.message}
            </Typography>
            {currentError.suggestions.length > 0 && (
              <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                Suggestions: {currentError.suggestions.join(', ')}
              </Typography>
            )}
          </Alert>
        </Collapse>
      )}

      {/* Permission Check */}
      {hasPermission === false && (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Mic sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Microphone Permission Required
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            To use voice features, please allow microphone access
          </Typography>
          <Button
            variant="contained"
            onClick={checkMicrophonePermission}
            sx={{ mt: 2 }}
          >
            Grant Permission
          </Button>
        </Box>
      )}

      {/* Main Voice Interface */}
      {hasPermission && (
        <>
          {/* Audio Visualization */}
          {enableVisualizations && (visualizationData || realtimeData) && (
            <Box sx={{ p: 2, minHeight: 120 }}>
              <AudioVisualizer
                audioData={visualizationData || {
                  waveform: Array.from({ length: 128 }, () => realtimeData?.inputVolume || 0),
                  frequency: Array.from({ length: 64 }, () => Math.random() * (realtimeData?.inputVolume || 0)),
                  volume: realtimeData?.inputVolume || 0,
                  isActive: isListening || isSpeaking,
                  timestamp: Date.now(),
                  emotion: currentEmotion,
                }}
                type="waveform"
                color={getVoiceStateColor(voiceState)}
                responsive={true}
                showEmotion={enableEmotionDetection}
                animate={true}
                size="medium"
              />
            </Box>
          )}

          {/* Current Transcript */}
          {lastTranscript && (
            <Box sx={{ px: 2, pb: 2 }}>
              <Typography variant="caption" color="text.secondary">
                {isProcessing ? 'Processing...' : 'Last recognized:'}
              </Typography>
              <Typography 
                variant="body2" 
                sx={{ 
                  p: 1, 
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                  borderRadius: 1,
                  fontStyle: isProcessing ? 'italic' : 'normal',
                }}
              >
                {lastTranscript}
              </Typography>
            </Box>
          )}

          {/* Real-time Data */}
          {realtimeData && (
            <Box sx={{ px: 2, pb: 2 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Box sx={{ minWidth: 80 }}>
                  <Typography variant="caption" color="text.secondary">
                    Input Level
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(realtimeData.inputVolume * 1000, 100)}
                    sx={{ height: 4, borderRadius: 2 }}
                  />
                </Box>
                
                <Chip
                  label={`Quality: ${realtimeData.quality}`}
                  size="small"
                  color={realtimeData.quality === 'excellent' ? 'success' : 
                         realtimeData.quality === 'good' ? 'primary' :
                         realtimeData.quality === 'fair' ? 'warning' : 'error'}
                  variant="outlined"
                />
                
                <Chip
                  label={`${Math.round(realtimeData.latency)}ms`}
                  size="small"
                  variant="outlined"
                />
              </Stack>
            </Box>
          )}

          {/* Voice Controls */}
          <Box sx={{ p: 2, mt: 'auto' }}>
            <VoiceControls
              isRecording={isListening}
              isPlaying={isSpeaking}
              onStartRecording={startListening}
              onStopRecording={stopListening}
              onStartPlayback={() => {}} // Not used in this context
              onStopPlayback={stopAllVoiceActivity}
              volume={volume}
              onVolumeChange={setVolume}
              disabled={hasPermission === false || !isSupported}
            />
          </Box>

          {/* Main Voice Button */}
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Fab
              color={isListening ? 'secondary' : 'primary'}
              size="large"
              onClick={toggleListening}
              disabled={hasPermission === false || isProcessing}
              sx={{
                boxShadow: isListening ? `0 0 20px ${alpha(theme.palette.secondary.main, 0.5)}` : undefined,
                animation: isListening ? 'pulse 2s infinite' : undefined,
                '@keyframes pulse': {
                  '0%': {
                    transform: 'scale(1)',
                    boxShadow: `0 0 0 0 ${alpha(theme.palette.secondary.main, 0.7)}`,
                  },
                  '70%': {
                    transform: 'scale(1.05)',
                    boxShadow: `0 0 0 10px ${alpha(theme.palette.secondary.main, 0)}`,
                  },
                  '100%': {
                    transform: 'scale(1)',
                    boxShadow: `0 0 0 0 ${alpha(theme.palette.secondary.main, 0)}`,
                  },
                },
              }}
            >
              {isListening ? <MicOff /> : <Mic />}
            </Fab>
            
            <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
              {isListening ? 'Tap to stop listening' : 
               isProcessing ? 'Processing...' :
               'Tap to start voice conversation'}
            </Typography>
          </Box>
        </>
      )}
    </Paper>
  );
};

// Expose the speakResponse method for external use
VoiceInterface.displayName = 'VoiceInterface';

export default VoiceInterface;