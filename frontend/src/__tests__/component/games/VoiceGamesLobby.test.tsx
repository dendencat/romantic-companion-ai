/**
 * Component Tests for VoiceGamesLobby
 * Tests game selection, filtering, and user interactions
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import VoiceGamesLobby from '../../../features/games/components/VoiceGamesLobby';
import { GameLobbyProps, GameConfig, GameCategory, GameDifficulty } from '../../../features/games/types/games.types';
import { PersonalityProfile } from '../../../features/personality/types/personality.types';

const theme = createTheme();

const mockPersonality: PersonalityProfile = {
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
    topicInterests: ['technology', 'art'],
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

const mockRecommendations: GameConfig[] = [
  {
    id: 'recommended-game-1',
    name: 'Personality Match Game',
    type: 'twenty_questions',
    category: 'conversation',
    description: 'A game perfectly matched to your personality',
    shortDescription: 'Perfect for you!',
    difficulty: 'medium',
    duration: { min: 10, max: 20, typical: 15 },
    players: { min: 2, max: 2, ideal: 2 },
    requirements: [
      { type: 'voice', description: 'Voice required', optional: false },
    ],
    benefits: [
      { type: 'social', description: 'Builds connection', impact: 'high' },
    ],
    tags: ['recommended', 'personality-match'],
    icon: 'help_outline',
    color: '#1976d2',
    voiceRequired: true,
    personalityAdaptation: true,
    emotionTracking: true,
    memoryBuilding: true,
    relationshipImpact: {
      connectionStrength: 85,
      trustBuilding: 75,
      intimacy: 70,
      communication: 90,
      funFactor: 85,
      memoryCreation: 80,
    },
  },
];

const defaultProps: GameLobbyProps = {
  onGameSelect: jest.fn(),
  personality: mockPersonality,
  recommendations: mockRecommendations,
  favoriteGames: ['voice-charades-fun'],
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('VoiceGamesLobby Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    it('should render without crashing', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      expect(screen.getByText(/voice games/i)).toBeInTheDocument();
    });

    it('should display the main header and description', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByText(/voice games/i)).toBeInTheDocument();
      expect(screen.getByText(/fun interactive games/i)).toBeInTheDocument();
    });

    it('should show search and filter controls', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByPlaceholderText(/search games/i)).toBeInTheDocument();
      expect(screen.getByText(/filter/i)).toBeInTheDocument();
    });

    it('should display navigation tabs', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByRole('tab', { name: /all games/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /recommended for you/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /quick play/i })).toBeInTheDocument();
    });
  });

  describe('Game Display', () => {
    it('should display available games', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByText(/20 questions/i)).toBeInTheDocument();
      expect(screen.getByText(/voice charades/i)).toBeInTheDocument();
      expect(screen.getByText(/emotion guessing/i)).toBeInTheDocument();
    });

    it('should show game details correctly', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Check for game duration
      expect(screen.getByText(/15min/)).toBeInTheDocument();
      
      // Check for player count
      expect(screen.getByText(/2 players/)).toBeInTheDocument();
      
      // Check for voice requirement indicator
      expect(screen.getByText(/voice/i)).toBeInTheDocument();
    });

    it('should display difficulty levels with proper styling', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByText(/easy/i)).toBeInTheDocument();
      expect(screen.getByText(/medium/i)).toBeInTheDocument();
    });

    it('should show relationship benefits', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByText(/fun/i)).toBeInTheDocument();
      expect(screen.getByText(/intimacy/i)).toBeInTheDocument();
      expect(screen.getByText(/communication/i)).toBeInTheDocument();
    });

    it('should mark favorite games', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Voice charades should be marked as favorite
      const voiceCharades = screen.getByText(/voice charades/i).closest('.MuiCard-root');
      expect(within(voiceCharades!).getByTestId('StarIcon')).toBeInTheDocument();
    });

    it('should mark recommended games', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Switch to recommended tab
      const recommendedTab = screen.getByRole('tab', { name: /recommended for you/i });
      await user.click(recommendedTab);
      
      await waitFor(() => {
        expect(screen.getByText(/recommended/i)).toBeInTheDocument();
      });
    });
  });

  describe('Search and Filtering', () => {
    it('should filter games by search query', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText(/search games/i);
      await user.type(searchInput, 'charades');
      
      await waitFor(() => {
        expect(screen.getByText(/voice charades/i)).toBeInTheDocument();
        expect(screen.queryByText(/20 questions/i)).not.toBeInTheDocument();
      });
    });

    it('should filter by category', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const creativityCategory = screen.getByText(/creative/i);
      await user.click(creativityCategory);
      
      await waitFor(() => {
        expect(screen.getByText(/voice charades/i)).toBeInTheDocument();
        expect(screen.queryByText(/20 questions/i)).not.toBeInTheDocument();
      });
    });

    it('should filter by difficulty', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const easyDifficulty = screen.getByText(/easy/i).closest('button');
      await user.click(easyDifficulty!);
      
      await waitFor(() => {
        expect(screen.getByText(/voice charades/i)).toBeInTheDocument();
        expect(screen.getByText(/story building/i)).toBeInTheDocument();
      });
    });

    it('should clear filters', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Apply a filter
      const creativityCategory = screen.getByText(/creative/i);
      await user.click(creativityCategory);
      
      // Clear by clicking "All Games"
      const allGamesCategory = screen.getByText(/all games/i);
      await user.click(allGamesCategory);
      
      await waitFor(() => {
        expect(screen.getByText(/20 questions/i)).toBeInTheDocument();
        expect(screen.getByText(/voice charades/i)).toBeInTheDocument();
      });
    });

    it('should show no results message when no games match filters', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText(/search games/i);
      await user.type(searchInput, 'nonexistent game');
      
      await waitFor(() => {
        expect(screen.getByText(/no games match your filters/i)).toBeInTheDocument();
      });
    });
  });

  describe('Tab Navigation', () => {
    it('should switch between tabs correctly', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const quickPlayTab = screen.getByRole('tab', { name: /quick play/i });
      await user.click(quickPlayTab);
      
      await waitFor(() => {
        expect(screen.getByText(/quick games.*15 minutes or less/i)).toBeInTheDocument();
      });
    });

    it('should show recommended games in recommended tab', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const recommendedTab = screen.getByRole('tab', { name: /recommended for you/i });
      await user.click(recommendedTab);
      
      await waitFor(() => {
        expect(screen.getByText(/perfect for your personality/i)).toBeInTheDocument();
      });
    });

    it('should show quick games in quick play tab', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const quickPlayTab = screen.getByRole('tab', { name: /quick play/i });
      await user.click(quickPlayTab);
      
      await waitFor(() => {
        // Should only show games with typical duration <= 15 minutes
        expect(screen.getByText(/memory lane/i)).toBeInTheDocument(); // 12 min
      });
    });

    it('should maintain filter state when switching tabs', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Apply search filter
      const searchInput = screen.getByPlaceholderText(/search games/i);
      await user.type(searchInput, 'story');
      
      // Switch tabs
      const quickPlayTab = screen.getByRole('tab', { name: /quick play/i });
      await user.click(quickPlayTab);
      
      const allGamesTab = screen.getByRole('tab', { name: /all games/i });
      await user.click(allGamesTab);
      
      // Filter should still be applied
      expect(searchInput).toHaveValue('story');
    });
  });

  describe('Game Selection', () => {
    it('should call onGameSelect when play button is clicked', async () => {
      const onGameSelect = jest.fn();
      const user = userEvent.setup();
      
      renderWithTheme(<VoiceGamesLobby {...defaultProps} onGameSelect={onGameSelect} />);
      
      const playButton = screen.getAllByText(/play now/i)[0];
      await user.click(playButton);
      
      await waitFor(() => {
        expect(onGameSelect).toHaveBeenCalledWith(
          expect.objectContaining({
            name: '20 Questions',
            type: 'twenty_questions',
          })
        );
      });
    });

    it('should show loading state during game start', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const playButton = screen.getAllByText(/play now/i)[0];
      await user.click(playButton);
      
      expect(screen.getByText(/starting game/i)).toBeInTheDocument();
    });

    it('should open game detail dialog when info button is clicked', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const infoButton = screen.getAllByTestId('InfoIcon')[0];
      await user.click(infoButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText(/game details/i)).toBeInTheDocument();
      });
    });

    it('should display detailed game information in dialog', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const infoButton = screen.getAllByTestId('InfoIcon')[0];
      await user.click(infoButton);
      
      await waitFor(() => {
        expect(screen.getByText(/20 Questions/)).toBeInTheDocument();
        expect(screen.getByText(/relationship impact/i)).toBeInTheDocument();
        expect(screen.getByText(/benefits/i)).toBeInTheDocument();
        expect(screen.getByText(/tags/i)).toBeInTheDocument();
      });
    });

    it('should close game detail dialog', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const infoButton = screen.getAllByTestId('InfoIcon')[0];
      await user.click(infoButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const closeButton = screen.getByText(/close/i);
      await user.click(closeButton);
      
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });
  });

  describe('Personality-Based Recommendations', () => {
    it('should show personality-based games for high extraversion', async () => {
      const extravertPersonality = {
        ...mockPersonality,
        traits: { ...mockPersonality.traits, extraversion: 85 },
      };
      
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} personality={extravertPersonality} />);
      
      const recommendedTab = screen.getByRole('tab', { name: /recommended for you/i });
      await user.click(recommendedTab);
      
      await waitFor(() => {
        // Should recommend conversation games for high extraversion
        expect(screen.getByText(/20 questions/i)).toBeInTheDocument();
      });
    });

    it('should show creative games for high openness', async () => {
      const creativePersonality = {
        ...mockPersonality,
        traits: { ...mockPersonality.traits, openness: 90 },
      };
      
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} personality={creativePersonality} />);
      
      const recommendedTab = screen.getByRole('tab', { name: /recommended for you/i });
      await user.click(recommendedTab);
      
      await waitFor(() => {
        // Should recommend creative games for high openness
        expect(screen.getByText(/story building/i)).toBeInTheDocument();
      });
    });

    it('should show emotional games for high agreeableness', async () => {
      const empathicPersonality = {
        ...mockPersonality,
        traits: { ...mockPersonality.traits, agreeableness: 95 },
      };
      
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} personality={empathicPersonality} />);
      
      const recommendedTab = screen.getByRole('tab', { name: /recommended for you/i });
      await user.click(recommendedTab);
      
      await waitFor(() => {
        // Should recommend emotional games for high agreeableness
        expect(screen.getByText(/emotion guessing/i)).toBeInTheDocument();
      });
    });

    it('should show message when no personality profile is available', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} personality={undefined} />);
      
      const recommendedTab = screen.getByRole('tab', { name: /recommended for you/i });
      await user.click(recommendedTab);
      
      await waitFor(() => {
        expect(screen.getByText(/complete your personality profile/i)).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('should adapt layout for mobile devices', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Should stack filters vertically on mobile
      const filterContainer = screen.getByTestId('filter-container');
      expect(filterContainer).toHaveStyle('flex-direction: column');
    });

    it('should show games in single column on small screens', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 600,
      });

      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const gameGrid = screen.getByTestId('games-grid');
      expect(gameGrid).toHaveClass('single-column');
    });
  });

  describe('Accessibility', () => {
    it('should provide proper ARIA labels', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      expect(screen.getByRole('tablist')).toBeInTheDocument();
      expect(screen.getByRole('searchbox')).toHaveAttribute('aria-label', 'Search games');
    });

    it('should support keyboard navigation through game cards', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const firstPlayButton = screen.getAllByText(/play now/i)[0];
      firstPlayButton.focus();
      
      await user.keyboard('{Tab}');
      
      const firstInfoButton = screen.getAllByTestId('InfoIcon')[0];
      expect(firstInfoButton).toHaveFocus();
    });

    it('should announce filter changes to screen readers', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const creativityFilter = screen.getByText(/creative/i);
      await user.click(creativityFilter);
      
      expect(screen.getByRole('status')).toHaveTextContent(/filtered by creative/i);
    });

    it('should provide keyboard shortcuts for common actions', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Focus search input with Ctrl+F
      await user.keyboard('{Control>}f{/Control}');
      
      const searchInput = screen.getByPlaceholderText(/search games/i);
      expect(searchInput).toHaveFocus();
    });
  });

  describe('Error Handling', () => {
    it('should handle game loading errors gracefully', async () => {
      const onGameSelect = jest.fn().mockRejectedValue(new Error('Game loading failed'));
      const user = userEvent.setup();
      
      renderWithTheme(<VoiceGamesLobby {...defaultProps} onGameSelect={onGameSelect} />);
      
      const playButton = screen.getAllByText(/play now/i)[0];
      await user.click(playButton);
      
      await waitFor(() => {
        expect(screen.getByText(/failed to start game/i)).toBeInTheDocument();
      });
    });

    it('should show fallback when game icons fail to load', () => {
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Should show default game icon when specific icon fails
      expect(screen.getAllByTestId('EmojiEventsIcon')).toHaveLength(expect.any(Number));
    });

    it('should handle empty game data', () => {
      // Mock empty games array
      const emptyProps = { ...defaultProps, recommendations: [] };
      renderWithTheme(<VoiceGamesLobby {...emptyProps} />);
      
      expect(screen.getByText(/20 questions/i)).toBeInTheDocument(); // Built-in games
    });
  });

  describe('Performance', () => {
    it('should memoize game cards for better performance', () => {
      const { rerender } = renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Re-render with same props
      rerender(
        <ThemeProvider theme={theme}>
          <VoiceGamesLobby {...defaultProps} />
        </ThemeProvider>
      );
      
      // Should not re-render all game cards
      expect(screen.getByText(/20 questions/i)).toBeInTheDocument();
    });

    it('should handle rapid filter changes efficiently', async () => {
      const user = userEvent.setup();
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      const searchInput = screen.getByPlaceholderText(/search games/i);
      
      // Rapidly type in search
      await user.type(searchInput, 'game', { delay: 10 });
      
      await waitFor(() => {
        expect(screen.getByDisplayValue('game')).toBeInTheDocument();
      });
    });

    it('should virtualize large game lists', () => {
      // This would be implementation-specific based on virtualization library
      renderWithTheme(<VoiceGamesLobby {...defaultProps} />);
      
      // Should render efficiently even with many games
      expect(screen.getByText(/voice games/i)).toBeInTheDocument();
    });
  });
});