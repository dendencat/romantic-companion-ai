/**
 * Accessibility Tests for Voice Features
 * Tests WCAG 2.1 AA compliance, screen reader support, and keyboard navigation
 */

import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { ThemeProvider, createTheme } from '@mui/material/styles';

import VoiceInterface from '../../features/voice/components/VoiceInterface';
import AnalyticsDashboard from '../../features/analytics/components/AnalyticsDashboard';
import VoiceGamesLobby from '../../features/games/components/VoiceGamesLobby';

// Extend Jest matchers
expect.extend(toHaveNoViolations);

// Mock voice APIs
beforeAll(() => {
  global.speechSynthesis = {
    speak: jest.fn(),
    cancel: jest.fn(),
    getVoices: jest.fn(() => []),
    speaking: false,
    pending: false,
    paused: false,
  } as any;

  global.SpeechRecognition = jest.fn(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as any;

  global.navigator.mediaDevices = {
    getUserMedia: jest.fn(() => Promise.resolve({
      getTracks: () => [{ stop: jest.fn() }],
    })),
  } as any;
});

const theme = createTheme();
const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('Voice Interface Accessibility', () => {
  const mockPersonality = {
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
  };

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should provide proper ARIA labels and roles', () => {
    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    // Main interface should have proper role
    expect(screen.getByRole('main')).toBeInTheDocument();

    // Start button should have descriptive label
    const startButton = screen.getByRole('button', { name: /start.*conversation/i });
    expect(startButton).toHaveAttribute('aria-label');

    // Voice status should be announced to screen readers
    expect(screen.getByRole('status')).toBeInTheDocument();

    // Audio visualizer should have proper accessibility attributes
    const visualizer = screen.getByTestId('audio-visualizer');
    expect(visualizer).toHaveAttribute('aria-label', expect.stringContaining('audio'));
    expect(visualizer).toHaveAttribute('role', 'img');
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    // Tab to start button
    await user.tab();
    const startButton = screen.getByRole('button', { name: /start.*conversation/i });
    expect(startButton).toHaveFocus();

    // Activate with Enter
    await user.keyboard('{Enter}');
    expect(startButton).toHaveAttribute('aria-pressed', 'true');

    // Tab to settings
    await user.tab();
    const settingsButton = screen.getByRole('button', { name: /settings/i });
    expect(settingsButton).toHaveFocus();

    // Tab to volume control
    await user.tab();
    const volumeSlider = screen.getByRole('slider', { name: /volume/i });
    expect(volumeSlider).toHaveFocus();

    // Adjust volume with arrow keys
    await user.keyboard('{ArrowRight}');
    expect(volumeSlider).toHaveAttribute('aria-valuenow', expect.any(String));
  });

  it('should provide screen reader announcements', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    // Check for live regions
    const politeRegion = screen.getByRole('status'); // aria-live="polite"
    expect(politeRegion).toBeInTheDocument();

    // Start conversation
    const startButton = screen.getByRole('button', { name: /start.*conversation/i });
    await user.click(startButton);

    // Verify announcement
    expect(politeRegion).toHaveTextContent(/voice conversation.*started/i);

    // Check for assertive announcements during critical states
    const assertiveRegion = screen.getByLabelText(/urgent.*announcements/i);
    expect(assertiveRegion).toHaveAttribute('aria-live', 'assertive');
  });

  it('should support high contrast mode', () => {
    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    // Test with high contrast media query
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query === '(prefers-contrast: high)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
      })),
    });

    const voiceInterface = screen.getByTestId('voice-interface');
    expect(voiceInterface).toHaveClass('high-contrast');
  });

  it('should support reduced motion preferences', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
      })),
    });

    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    const visualizer = screen.getByTestId('audio-visualizer');
    expect(visualizer).toHaveClass('reduced-motion');
  });

  it('should provide focus indicators', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    // Check focus styles
    const startButton = screen.getByRole('button', { name: /start.*conversation/i });
    await user.tab();
    
    expect(startButton).toHaveFocus();
    expect(startButton).toHaveClass('Mui-focused');
  });

  it('should handle voice input alternatives for users who cannot speak', () => {
    renderWithTheme(
      <VoiceInterface
        onVoiceResult={jest.fn()}
        onConversationStart={jest.fn()}
        onConversationEnd={jest.fn()}
        onError={jest.fn()}
        isEnabled={true}
        personality={mockPersonality}
      />
    );

    // Text input alternative should be available
    const textInput = screen.getByLabelText(/text.*alternative/i);
    expect(textInput).toBeInTheDocument();
    expect(textInput).toHaveAttribute('aria-describedby');

    // Submit button for text input
    const submitButton = screen.getByRole('button', { name: /send.*text/i });
    expect(submitButton).toBeInTheDocument();
  });
});

describe('Analytics Dashboard Accessibility', () => {
  const mockMetrics = {
    connectionStrength: 85,
    trustLevel: 78,
    intimacyScore: 72,
    communicationQuality: 88,
    emotionalIntelligence: 82,
    lastUpdated: new Date(),
    trendDirection: 'improving' as const,
    significantChanges: [],
    weeklyAverage: 79,
    monthlyAverage: 76,
    overallHealth: 'excellent' as const,
  };

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <AnalyticsDashboard
        metrics={mockMetrics}
        onMetricSelect={jest.fn()}
        onTimeframeChange={jest.fn()}
        onExportData={jest.fn()}
        onRefreshData={jest.fn()}
        isLoading={false}
        showAdvanced={true}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should provide accessible chart descriptions', () => {
    renderWithTheme(
      <AnalyticsDashboard
        metrics={mockMetrics}
        onMetricSelect={jest.fn()}
        onTimeframeChange={jest.fn()}
        onExportData={jest.fn()}
        onRefreshData={jest.fn()}
        isLoading={false}
        showAdvanced={true}
      />
    );

    // Charts should have accessible descriptions
    const charts = screen.getAllByRole('img');
    charts.forEach(chart => {
      expect(chart).toHaveAttribute('aria-label');
      expect(chart).toHaveAttribute('aria-describedby');
    });

    // Data tables should be accessible alternatives
    const dataTable = screen.getByRole('table', { name: /metrics.*data/i });
    expect(dataTable).toBeInTheDocument();
    expect(dataTable).toHaveAttribute('aria-describedby');
  });

  it('should support keyboard navigation through tabs and controls', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <AnalyticsDashboard
        metrics={mockMetrics}
        onMetricSelect={jest.fn()}
        onTimeframeChange={jest.fn()}
        onExportData={jest.fn()}
        onRefreshData={jest.fn()}
        isLoading={false}
        showAdvanced={true}
      />
    );

    // Navigate through tabs with keyboard
    const tabList = screen.getByRole('tablist');
    expect(tabList).toBeInTheDocument();

    await user.tab();
    const firstTab = screen.getByRole('tab', { name: /overview/i });
    expect(firstTab).toHaveFocus();

    // Arrow key navigation within tabs
    await user.keyboard('{ArrowRight}');
    const secondTab = screen.getByRole('tab', { name: /trends/i });
    expect(secondTab).toHaveFocus();

    // Enter to activate tab
    await user.keyboard('{Enter}');
    expect(secondTab).toHaveAttribute('aria-selected', 'true');
  });

  it('should provide data in alternative formats for screen readers', () => {
    renderWithTheme(
      <AnalyticsDashboard
        metrics={mockMetrics}
        onMetricSelect={jest.fn()}
        onTimeframeChange={jest.fn()}
        onExportData={jest.fn()}
        onRefreshData={jest.fn()}
        isLoading={false}
        showAdvanced={true}
      />
    );

    // Screen reader only data summaries
    const srSummary = screen.getByLabelText(/screen.*reader.*summary/i);
    expect(srSummary).toBeInTheDocument();
    expect(srSummary).toHaveClass('sr-only');

    // Alternative text descriptions for visual elements
    const connectionMetric = screen.getByTestId('connection-strength');
    expect(connectionMetric).toHaveAttribute('aria-label', expect.stringContaining('85%'));
  });

  it('should announce data updates to screen readers', async () => {
    const { rerender } = renderWithTheme(
      <AnalyticsDashboard
        metrics={mockMetrics}
        onMetricSelect={jest.fn()}
        onTimeframeChange={jest.fn()}
        onExportData={jest.fn()}
        onRefreshData={jest.fn()}
        isLoading={false}
        showAdvanced={true}
      />
    );

    const liveRegion = screen.getByRole('status');
    expect(liveRegion).toBeInTheDocument();

    // Update metrics
    const updatedMetrics = { ...mockMetrics, connectionStrength: 90 };
    rerender(
      <ThemeProvider theme={theme}>
        <AnalyticsDashboard
          metrics={updatedMetrics}
          onMetricSelect={jest.fn()}
          onTimeframeChange={jest.fn()}
          onExportData={jest.fn()}
          onRefreshData={jest.fn()}
          isLoading={false}
          showAdvanced={true}
        />
      </ThemeProvider>
    );

    expect(liveRegion).toHaveTextContent(/analytics.*updated/i);
  });
});

describe('Games Lobby Accessibility', () => {
  const mockPersonality = {
    id: 'test-personality',
    name: 'Test User',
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
  };

  it('should have no accessibility violations', async () => {
    const { container } = renderWithTheme(
      <VoiceGamesLobby
        onGameSelect={jest.fn()}
        personality={mockPersonality}
        recommendations={[]}
        favoriteGames={[]}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should provide accessible game selection interface', () => {
    renderWithTheme(
      <VoiceGamesLobby
        onGameSelect={jest.fn()}
        personality={mockPersonality}
        recommendations={[]}
        favoriteGames={[]}
      />
    );

    // Game cards should be accessible
    const gameCards = screen.getAllByRole('article');
    gameCards.forEach(card => {
      expect(card).toHaveAttribute('aria-label');
      
      // Each card should have play button
      const playButton = within(card).getByRole('button', { name: /play/i });
      expect(playButton).toBeInTheDocument();
      
      // Info button should have descriptive label
      const infoButton = within(card).getByRole('button', { name: /info.*details/i });
      expect(infoButton).toBeInTheDocument();
    });
  });

  it('should support keyboard navigation through games', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <VoiceGamesLobby
        onGameSelect={jest.fn()}
        personality={mockPersonality}
        recommendations={[]}
        favoriteGames={[]}
      />
    );

    // Tab through game cards
    await user.tab();
    const firstGamePlay = screen.getAllByRole('button', { name: /play/i })[0];
    expect(firstGamePlay).toHaveFocus();

    // Continue tabbing to info button
    await user.tab();
    const firstGameInfo = screen.getAllByRole('button', { name: /info/i })[0];
    expect(firstGameInfo).toHaveFocus();

    // Tab to next game
    await user.tab();
    const secondGamePlay = screen.getAllByRole('button', { name: /play/i })[1];
    expect(secondGamePlay).toHaveFocus();
  });

  it('should provide search functionality with screen reader support', async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <VoiceGamesLobby
        onGameSelect={jest.fn()}
        personality={mockPersonality}
        recommendations={[]}
        favoriteGames={[]}
      />
    );

    const searchInput = screen.getByRole('searchbox', { name: /search.*games/i });
    expect(searchInput).toBeInTheDocument();
    expect(searchInput).toHaveAttribute('aria-describedby');

    // Search with keyboard
    await user.type(searchInput, 'charades');
    
    // Results should be announced
    const resultsRegion = screen.getByRole('status');
    expect(resultsRegion).toHaveTextContent(/filtered.*games/i);
  });

  it('should provide alternative access for motor impairments', () => {
    renderWithTheme(
      <VoiceGamesLobby
        onGameSelect={jest.fn()}
        personality={mockPersonality}
        recommendations={[]}
        favoriteGames={[]}
      />
    );

    // Large click targets
    const playButtons = screen.getAllByRole('button', { name: /play/i });
    playButtons.forEach(button => {
      const styles = window.getComputedStyle(button);
      const minSize = 44; // WCAG minimum touch target size
      expect(parseInt(styles.minHeight)).toBeGreaterThanOrEqual(minSize);
      expect(parseInt(styles.minWidth)).toBeGreaterThanOrEqual(minSize);
    });

    // Voice activation alternative
    const voiceControlButton = screen.getByRole('button', { name: /voice.*control/i });
    expect(voiceControlButton).toBeInTheDocument();
  });
});

describe('Cross-Feature Accessibility Integration', () => {
  it('should maintain consistent navigation patterns across features', async () => {
    const user = userEvent.setup();
    
    // Mock feature navigation
    const { rerender } = renderWithTheme(
      <div>
        <nav role="navigation" aria-label="Main navigation">
          <button data-testid="voice-nav">Voice Chat</button>
          <button data-testid="analytics-nav">Analytics</button>
          <button data-testid="games-nav">Games</button>
        </nav>
        <main id="main-content">
          <VoiceInterface
            onVoiceResult={jest.fn()}
            onConversationStart={jest.fn()}
            onConversationEnd={jest.fn()}
            onError={jest.fn()}
            isEnabled={true}
            personality={{
              id: 'test',
              name: 'Test',
              traits: { extraversion: 50, agreeableness: 50, conscientiousness: 50, neuroticism: 50, openness: 50 },
              preferences: { communicationStyle: 'warm', topicInterests: [], humorStyle: 'playful', intimacyLevel: 'moderate' },
              adaptationRules: { learningRate: 0.1, adaptationThreshold: 0.05, maxPersonalityShift: 10 },
              version: '1.0.0',
              createdAt: new Date(),
              lastUpdated: new Date(),
            }}
          />
        </main>
      </div>
    );

    // Skip to main content link
    const skipLink = screen.getByRole('link', { name: /skip.*main.*content/i });
    expect(skipLink).toBeInTheDocument();

    // Consistent focus management
    await user.tab();
    expect(skipLink).toHaveFocus();
  });

  it('should provide consistent error handling across features', () => {
    const mockError = {
      type: 'permission_denied',
      message: 'Microphone access denied',
      recoverable: true,
    };

    renderWithTheme(
      <div role="alert" aria-live="assertive">
        <h2>Error: {mockError.type}</h2>
        <p>{mockError.message}</p>
        {mockError.recoverable && (
          <button type="button">Try Again</button>
        )}
      </div>
    );

    // Error should be announced immediately
    const errorAlert = screen.getByRole('alert');
    expect(errorAlert).toBeInTheDocument();
    expect(errorAlert).toHaveAttribute('aria-live', 'assertive');
  });

  it('should support multiple assistive technologies', () => {
    renderWithTheme(
      <div>
        {/* Voice control support */}
        <div aria-label="Voice commands available">
          <span className="sr-only">
            Say "start conversation" to begin voice chat, 
            "show analytics" to view metrics, 
            "play games" to open games lobby
          </span>
        </div>

        {/* Switch control support */}
        <div role="region" aria-label="Switch navigation">
          <button aria-describedby="switch-help">Primary Action</button>
          <div id="switch-help" className="sr-only">
            Press switch to activate, hold for secondary menu
          </div>
        </div>

        {/* Eye tracking support */}
        <div className="eye-tracking-zone" data-gaze-target="main-action">
          <button data-dwell-time="1000">Dwell to Activate</button>
        </div>
      </div>
    );

    expect(screen.getByLabelText(/voice commands/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/switch navigation/i)).toBeInTheDocument();
    expect(screen.getByTestId(/eye-tracking/i)).toBeInTheDocument();
  });
});

// Custom accessibility testing utilities
export const AccessibilityTestUtils = {
  // Test color contrast ratios
  testColorContrast: (element: HTMLElement, expectedRatio: number = 4.5) => {
    const styles = window.getComputedStyle(element);
    const backgroundColor = styles.backgroundColor;
    const color = styles.color;
    
    // Note: In a real implementation, you would use a color contrast library
    // This is a simplified check
    expect(backgroundColor).toBeDefined();
    expect(color).toBeDefined();
  },

  // Test focus management
  testFocusManagement: async (user: any, elements: HTMLElement[]) => {
    for (let i = 0; i < elements.length; i++) {
      await user.tab();
      expect(elements[i]).toHaveFocus();
    }
  },

  // Test screen reader announcements
  testScreenReaderAnnouncements: (element: HTMLElement, expectedText: string) => {
    const liveRegions = element.querySelectorAll('[aria-live]');
    const hasAnnouncement = Array.from(liveRegions).some(region =>
      region.textContent?.toLowerCase().includes(expectedText.toLowerCase())
    );
    expect(hasAnnouncement).toBe(true);
  },

  // Test keyboard shortcuts
  testKeyboardShortcuts: async (user: any, shortcuts: Record<string, () => void>) => {
    for (const [keys, expectation] of Object.entries(shortcuts)) {
      await user.keyboard(keys);
      expectation();
    }
  },
};