/**
 * Component Tests for VoiceInterface
 * Tests voice UI interactions, permission handling, and user experience
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import VoiceInterface from '../../../features/voice/components/VoiceInterface';
import { VoiceInterfaceProps } from '../../../features/voice/types/voice.types';
import { EmotionState } from '../../../features/ai/types/ai.types';

// Mock dependencies
jest.mock('../../../features/voice/services/SpeechRecognitionService');
jest.mock('../../../features/voice/services/VoiceSynthesisService');

const mockSpeechRecognitionService = {
  startRecognition: jest.fn(),
  stopRecognition: jest.fn(),
  isActive: jest.fn(() => false),
  getCurrentState: jest.fn(() => 'idle'),
  onResult: jest.fn(),
  onError: jest.fn(),
  onStateChange: jest.fn(),
  onRealtimeData: jest.fn(),
  updateConfig: jest.fn(),
  getPerformanceMetrics: jest.fn(() => ({
    averageLatency: 250,
    averageConfidence: 0.85,
    highConfidenceRate: 0.9,
    totalRecognitions: 10,
  })),
  dispose: jest.fn(),
};

const mockVoiceSynthesisService = {
  speak: jest.fn(),
  stop: jest.fn(),
  pause: jest.fn(),
  resume: jest.fn(),
  getCurrentConfig: jest.fn(() => ({
    language: 'en-US',
    rate: 1.0,
    pitch: 1.0,
    volume: 0.8,
  })),
  onSpeechStart: jest.fn(),
  onSpeechEnd: jest.fn(),
  updateConfig: jest.fn(),
  dispose: jest.fn(),
};

// Mock Web APIs
Object.defineProperty(window.navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: jest.fn(() => Promise.resolve({
      getTracks: () => [{ stop: jest.fn() }],
    })),
  },
});

Object.defineProperty(window, 'speechSynthesis', {
  writable: true,
  value: {
    speak: jest.fn(),
    cancel: jest.fn(),
    getVoices: jest.fn(() => []),
  },
});

Object.defineProperty(window, 'SpeechRecognition', {
  writable: true,
  value: jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
  })),
});

const theme = createTheme();

const defaultProps: VoiceInterfaceProps = {
  onVoiceResult: jest.fn(),
  onConversationStart: jest.fn(),
  onConversationEnd: jest.fn(),
  onError: jest.fn(),
  isEnabled: true,
  personality: {
    id: 'test-personality',
    name: 'Test AI',
    traits: {
      extraversion: 75,
      agreeableness: 80,
      conscientiousness: 70,
      neuroticism: 30,
      openness: 85,
    },
    preferences: {
      communicationStyle: 'warm',
      topicInterests: ['technology'],
      humorStyle: 'playful',
      intimacyLevel: 'moderate',
    },
    adaptationRules: {
      learningRate: 0.1,
      adaptationThreshold: 0.05,
      maxPersonalityShift: 10,
    },
    version: '1.0.0',
    createdAt: new Date(),
    lastUpdated: new Date(),
  },
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('VoiceInterface Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    it('should render without crashing', () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      expect(screen.getByText(/Voice Conversation/i)).toBeInTheDocument();
    });

    it('should show permission request when microphone access is needed', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      expect(startButton).toBeInTheDocument();
      
      fireEvent.click(startButton);
      
      await waitFor(() => {
        expect(screen.getByText(/microphone permission/i)).toBeInTheDocument();
      });
    });

    it('should display voice controls when enabled', () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /start conversation/i })).toBeInTheDocument();
      expect(screen.getByText(/Click to start voice conversation/i)).toBeInTheDocument();
    });

    it('should show disabled state when voice is not enabled', () => {
      renderWithTheme(<VoiceInterface {...defaultProps} isEnabled={false} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      expect(startButton).toBeDisabled();
    });
  });

  describe('Permission Handling', () => {
    it('should handle microphone permission grant', async () => {
      const mockGetUserMedia = jest.fn(() => Promise.resolve({
        getTracks: () => [{ stop: jest.fn() }],
      }));
      
      Object.defineProperty(window.navigator, 'mediaDevices', {
        writable: true,
        value: { getUserMedia: mockGetUserMedia },
      });

      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(mockGetUserMedia).toHaveBeenCalledWith({ audio: true });
      });
    });

    it('should handle microphone permission denial', async () => {
      const mockGetUserMedia = jest.fn(() => 
        Promise.reject(new Error('Permission denied'))
      );
      
      Object.defineProperty(window.navigator, 'mediaDevices', {
        writable: true,
        value: { getUserMedia: mockGetUserMedia },
      });

      const onError = jest.fn();
      renderWithTheme(<VoiceInterface {...defaultProps} onError={onError} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(onError).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'permission_denied',
          })
        );
      });
    });

    it('should show permission instructions', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(screen.getByText(/allow microphone access/i)).toBeInTheDocument();
      });
    });
  });

  describe('Voice Recognition States', () => {
    it('should show listening state when recognition is active', async () => {
      mockSpeechRecognitionService.isActive.mockReturnValue(true);
      mockSpeechRecognitionService.getCurrentState.mockReturnValue('listening');

      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(screen.getByText(/listening/i)).toBeInTheDocument();
      });
    });

    it('should display interim speech results', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      // Simulate interim result
      const interimResult = {
        transcript: 'Hello there',
        confidence: 0.7,
        isFinal: false,
        duration: 1000,
        timestamp: new Date().toISOString(),
      };

      // Trigger the onResult callback
      act(() => {
        const onResultCallback = mockSpeechRecognitionService.onResult.mock.calls[0]?.[0];
        if (onResultCallback) {
          onResultCallback(interimResult);
        }
      });

      await waitFor(() => {
        expect(screen.getByText(/Hello there/i)).toBeInTheDocument();
      });
    });

    it('should display final speech results', async () => {
      const onVoiceResult = jest.fn();
      renderWithTheme(<VoiceInterface {...defaultProps} onVoiceResult={onVoiceResult} />);
      
      const finalResult = {
        transcript: 'This is a complete sentence',
        confidence: 0.9,
        isFinal: true,
        duration: 2000,
        timestamp: new Date().toISOString(),
        emotion: { primary: 'joy', intensity: 0.8, valence: 0.7, arousal: 0.6 } as EmotionState,
      };

      // Trigger the onResult callback
      act(() => {
        const onResultCallback = mockSpeechRecognitionService.onResult.mock.calls[0]?.[0];
        if (onResultCallback) {
          onResultCallback(finalResult);
        }
      });

      await waitFor(() => {
        expect(onVoiceResult).toHaveBeenCalledWith(finalResult);
      });
    });

    it('should handle recognition errors gracefully', async () => {
      const onError = jest.fn();
      renderWithTheme(<VoiceInterface {...defaultProps} onError={onError} />);
      
      const error = {
        type: 'recognition_failed',
        message: 'Network error',
        recoverable: true,
      };

      // Trigger the onError callback
      act(() => {
        const onErrorCallback = mockSpeechRecognitionService.onError.mock.calls[0]?.[0];
        if (onErrorCallback) {
          onErrorCallback(error);
        }
      });

      await waitFor(() => {
        expect(onError).toHaveBeenCalledWith(error);
      });
    });
  });

  describe('Voice Controls', () => {
    it('should allow starting and stopping voice recognition', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(mockSpeechRecognitionService.startRecognition).toHaveBeenCalled();
      });

      const stopButton = screen.getByRole('button', { name: /stop/i });
      fireEvent.click(stopButton);

      expect(mockSpeechRecognitionService.stopRecognition).toHaveBeenCalled();
    });

    it('should show volume controls', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      expect(screen.getByLabelText(/volume/i)).toBeInTheDocument();
    });

    it('should allow adjusting voice settings', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const settingsButton = screen.getByRole('button', { name: /settings/i });
      await user.click(settingsButton);

      await waitFor(() => {
        expect(screen.getByText(/voice settings/i)).toBeInTheDocument();
      });
    });
  });

  describe('Audio Visualization', () => {
    it('should display audio visualizer when active', async () => {
      mockSpeechRecognitionService.isActive.mockReturnValue(true);
      
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      await waitFor(() => {
        expect(screen.getByTestId('audio-visualizer')).toBeInTheDocument();
      });
    });

    it('should update visualizer with real-time data', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const realtimeData = {
        inputVolume: 0.7,
        frequency: new Uint8Array([100, 120, 90, 110]),
        quality: 'good',
        isVoiceActive: true,
      };

      // Trigger the onRealtimeData callback
      act(() => {
        const onRealtimeCallback = mockSpeechRecognitionService.onRealtimeData.mock.calls[0]?.[0];
        if (onRealtimeCallback) {
          onRealtimeCallback(realtimeData);
        }
      });

      // Verify visualizer updates (implementation-specific)
      expect(screen.getByTestId('audio-visualizer')).toBeInTheDocument();
    });
  });

  describe('Conversation Management', () => {
    it('should track conversation duration', async () => {
      const onConversationStart = jest.fn();
      const onConversationEnd = jest.fn();
      
      renderWithTheme(
        <VoiceInterface 
          {...defaultProps} 
          onConversationStart={onConversationStart}
          onConversationEnd={onConversationEnd}
        />
      );
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(onConversationStart).toHaveBeenCalled();
      });

      const stopButton = screen.getByRole('button', { name: /stop/i });
      fireEvent.click(stopButton);

      await waitFor(() => {
        expect(onConversationEnd).toHaveBeenCalledWith(
          expect.objectContaining({
            duration: expect.any(Number),
          })
        );
      });
    });

    it('should display conversation statistics', async () => {
      mockSpeechRecognitionService.getPerformanceMetrics.mockReturnValue({
        averageLatency: 200,
        averageConfidence: 0.88,
        highConfidenceRate: 0.92,
        totalRecognitions: 15,
      });

      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      // Start and stop a conversation to trigger stats
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);
      
      const stopButton = screen.getByRole('button', { name: /stop/i });
      fireEvent.click(stopButton);

      await waitFor(() => {
        expect(screen.getByText(/conversation complete/i)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should provide proper ARIA labels', () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /start conversation/i })).toHaveAttribute('aria-label');
      expect(screen.getByLabelText(/volume/i)).toBeInTheDocument();
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      
      // Tab to the button and activate with Enter
      await user.tab();
      expect(startButton).toHaveFocus();
      
      await user.keyboard('{Enter}');
      expect(mockSpeechRecognitionService.startRecognition).toHaveBeenCalled();
    });

    it('should provide screen reader announcements', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(/listening/i);
      });
    });
  });

  describe('Error Handling', () => {
    it('should display error messages to users', async () => {
      const onError = jest.fn();
      renderWithTheme(<VoiceInterface {...defaultProps} onError={onError} />);
      
      const error = {
        type: 'microphone_error',
        message: 'Microphone not available',
        recoverable: false,
      };

      // Trigger error
      act(() => {
        const onErrorCallback = mockSpeechRecognitionService.onError.mock.calls[0]?.[0];
        if (onErrorCallback) {
          onErrorCallback(error);
        }
      });

      await waitFor(() => {
        expect(screen.getByText(/microphone not available/i)).toBeInTheDocument();
      });
    });

    it('should provide retry options for recoverable errors', async () => {
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const error = {
        type: 'network_error',
        message: 'Connection lost',
        recoverable: true,
      };

      // Trigger recoverable error
      act(() => {
        const onErrorCallback = mockSpeechRecognitionService.onError.mock.calls[0]?.[0];
        if (onErrorCallback) {
          onErrorCallback(error);
        }
      });

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
      });
    });

    it('should gracefully handle browser incompatibility', () => {
      // Mock unsupported browser
      delete (window as any).SpeechRecognition;
      delete (window as any).webkitSpeechRecognition;

      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      expect(screen.getByText(/voice chat not supported/i)).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should not cause memory leaks', async () => {
      const { unmount } = renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      // Start a conversation
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      fireEvent.click(startButton);

      // Unmount component
      unmount();

      // Verify cleanup was called
      expect(mockSpeechRecognitionService.dispose).toHaveBeenCalled();
      expect(mockVoiceSynthesisService.dispose).toHaveBeenCalled();
    });

    it('should handle rapid user interactions', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceInterface {...defaultProps} />);
      
      const startButton = screen.getByRole('button', { name: /start conversation/i });
      
      // Rapidly click start/stop
      for (let i = 0; i < 5; i++) {
        await user.click(startButton);
        const stopButton = screen.getByRole('button', { name: /stop/i });
        await user.click(stopButton);
      }

      // Should handle gracefully without errors
      expect(mockSpeechRecognitionService.startRecognition).toHaveBeenCalledTimes(5);
      expect(mockSpeechRecognitionService.stopRecognition).toHaveBeenCalledTimes(5);
    });
  });
});

// Helper function to wrap components with required providers
function act(callback: () => void) {
  callback();
}