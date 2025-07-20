/**
 * End-to-End Tests for Games Interaction Workflow
 * Tests complete user journey through game selection, gameplay, and completion
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Games Interaction Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock game data and API responses
    await page.route('**/api/games/**', (route) => {
      const url = route.request().url();
      
      if (url.includes('/recommendations')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 'recommended-1',
              name: 'Perfect Match Questions',
              type: 'twenty_questions',
              category: 'conversation',
              difficulty: 'medium',
              duration: { typical: 15 },
              relationshipImpact: { connectionStrength: 85 }
            }
          ])
        });
      } else if (url.includes('/session')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            sessionId: 'game-session-123',
            status: 'active',
            currentQuestion: 'What makes you feel most loved?',
            questionsRemaining: 18
          })
        });
      }
    });

    // Mock voice APIs for voice games
    await page.addInitScript(() => {
      class MockSpeechRecognition extends EventTarget {
        start() {
          setTimeout(() => this.dispatchEvent(new Event('start')), 100);
          setTimeout(() => {
            const event = Object.assign(new Event('result'), {
              results: [{ 0: { transcript: 'Quality time together', confidence: 0.9 }, isFinal: true }]
            });
            this.dispatchEvent(event);
          }, 1000);
        }
        stop() { setTimeout(() => this.dispatchEvent(new Event('end')), 100); }
      }
      (window as any).SpeechRecognition = MockSpeechRecognition;
      (window as any).speechSynthesis = {
        speak: (utterance: any) => {
          setTimeout(() => utterance.onend?.(), 500);
        },
        getVoices: () => [{ name: 'Game Voice', lang: 'en-US' }]
      };
    });

    await page.context().grantPermissions(['microphone']);
    await page.goto('http://localhost:3000/games');
  });

  test('Complete game selection and play workflow', async ({ page }) => {
    // 1. Verify games lobby loads
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Voice Games');

    // 2. Browse available games
    await expect(page.locator('[data-testid="game-card"]')).toHaveCount.greaterThan(5);
    
    // 3. Test game filtering
    await page.click('[data-testid="conversation-category"]');
    await expect(page.locator('[data-testid="game-card"]')).toHaveCount(3); // Conversation games only

    // 4. View game details
    const twentyQuestionsGame = page.locator('[data-testid="twenty-questions-card"]');
    await twentyQuestionsGame.locator('[data-testid="info-button"]').click();
    
    await expect(page.locator('[data-testid="game-detail-modal"]')).toBeVisible();
    await expect(page.locator('[data-testid="game-description"]')).toContainText('20 Questions');
    await expect(page.locator('[data-testid="relationship-benefits"]')).toBeVisible();
    
    await page.click('[data-testid="close-modal"]');

    // 5. Start a game
    await twentyQuestionsGame.locator('[data-testid="play-button"]').click();
    
    // 6. Verify game initialization
    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
    await expect(page.locator('[data-testid="game-title"]')).toContainText('20 Questions');
    await expect(page.locator('[data-testid="questions-remaining"]')).toContainText('20');

    // 7. Play through several rounds
    for (let round = 1; round <= 3; round++) {
      // Wait for question to be spoken
      await expect(page.locator('[data-testid="current-question"]')).toBeVisible();
      
      // Start voice response
      await page.click('[data-testid="voice-answer-button"]');
      await expect(page.locator('[data-testid="listening-indicator"]')).toBeVisible();
      
      // Wait for voice recognition
      await page.waitForSelector('[data-testid="voice-transcript"]', { timeout: 3000 });
      
      // Submit answer
      await page.click('[data-testid="submit-answer-button"]');
      
      // Wait for next question
      await expect(page.locator('[data-testid="questions-remaining"]')).toContainText(String(20 - round));
    }

    // 8. Pause game
    await page.click('[data-testid="pause-game-button"]');
    await expect(page.locator('[data-testid="game-paused-modal"]')).toBeVisible();
    
    // Resume game
    await page.click('[data-testid="resume-game-button"]');
    await expect(page.locator('[data-testid="current-question"]')).toBeVisible();

    // 9. End game early
    await page.click('[data-testid="end-game-button"]');
    await page.click('[data-testid="confirm-end-game"]');

    // 10. Verify game completion screen
    await expect(page.locator('[data-testid="game-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="questions-answered"]')).toContainText('3');
    await expect(page.locator('[data-testid="relationship-impact"]')).toBeVisible();

    // 11. Return to lobby
    await page.click('[data-testid="back-to-lobby-button"]');
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();
  });

  test('Recommended games workflow', async ({ page }) => {
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();

    // Switch to recommended tab
    await page.click('[data-testid="recommended-tab"]');
    await expect(page.locator('[data-testid="recommended-panel"]')).toBeVisible();

    // Verify personalized recommendations
    await expect(page.locator('[data-testid="recommended-game-card"]')).toHaveCount.greaterThan(0);
    await expect(page.locator('[data-testid="recommendation-reason"]')).toContainText('perfect for your personality');

    // Play recommended game
    const recommendedGame = page.locator('[data-testid="recommended-game-card"]').first();
    await recommendedGame.locator('[data-testid="play-button"]').click();

    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
    
    // Verify personality-adapted gameplay
    await expect(page.locator('[data-testid="personality-hint"]')).toBeVisible();
  });

  test('Quick play games workflow', async ({ page }) => {
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();

    // Switch to quick play tab
    await page.click('[data-testid="quick-play-tab"]');
    await expect(page.locator('[data-testid="quick-play-panel"]')).toBeVisible();

    // Verify only short games are shown
    const gameCards = page.locator('[data-testid="game-card"]');
    const count = await gameCards.count();
    
    for (let i = 0; i < count; i++) {
      const duration = gameCards.nth(i).locator('[data-testid="game-duration"]');
      await expect(duration).toContainText(/[0-9]+min/);
      // Verify duration is 15 minutes or less
      const durationText = await duration.textContent();
      const minutes = parseInt(durationText?.match(/(\d+)min/)?.[1] || '0');
      expect(minutes).toBeLessThanOrEqual(15);
    }

    // Start quick game
    await gameCards.first().locator('[data-testid="play-button"]').click();
    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
  });

  test('Voice game interaction and emotion tracking', async ({ page }) => {
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();

    // Start emotion guessing game
    const emotionGame = page.locator('[data-testid="emotion-guessing-card"]');
    await emotionGame.locator('[data-testid="play-button"]').click();

    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
    await expect(page.locator('[data-testid="emotion-game-instructions"]')).toBeVisible();

    // Enable emotion tracking
    await expect(page.locator('[data-testid="emotion-tracking-enabled"]')).toBeVisible();

    // Play emotional expression round
    await page.click('[data-testid="start-expression-button"]');
    await expect(page.locator('[data-testid="expression-prompt"]')).toContainText('Express joy');

    // Record emotional expression
    await page.click('[data-testid="record-expression-button"]');
    await expect(page.locator('[data-testid="recording-indicator"]')).toBeVisible();

    // Wait for emotion detection
    await page.waitForSelector('[data-testid="emotion-detected"]', { timeout: 5000 });
    await expect(page.locator('[data-testid="detected-emotion"]')).toContainText('joy');
    
    // Submit expression
    await page.click('[data-testid="submit-expression-button"]');

    // View emotion feedback
    await expect(page.locator('[data-testid="emotion-feedback"]')).toBeVisible();
    await expect(page.locator('[data-testid="accuracy-score"]')).toBeVisible();

    // Continue to next round
    await page.click('[data-testid="next-round-button"]');
    await expect(page.locator('[data-testid="expression-prompt"]')).toContainText(/Express (love|excitement|gratitude)/);
  });

  test('Game accessibility features', async ({ page }) => {
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    const firstGameCard = page.locator('[data-testid="game-card"]').first();
    await expect(firstGameCard.locator('[data-testid="play-button"]')).toBeFocused();

    // Navigate through games with keyboard
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter'); // Start game

    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();

    // Test game accessibility features
    await expect(page.locator('[data-testid="game-interface"]')).toHaveAttribute('role', 'main');
    await expect(page.locator('[data-testid="current-question"]')).toHaveAttribute('aria-live', 'polite');

    // Test screen reader support
    const srAnnouncement = page.locator('[aria-live="assertive"]');
    await page.click('[data-testid="voice-answer-button"]');
    await expect(srAnnouncement).toContainText('Listening for your answer');

    // Test high contrast mode
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('[data-testid="game-interface"]')).toHaveCSS('background-color', 'rgb(18, 18, 18)');
  });

  test('Mobile games experience', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();

    // Verify mobile layout
    await expect(page.locator('[data-testid="games-grid"]')).toHaveClass(/mobile-grid/);

    // Test mobile game card interactions
    const gameCard = page.locator('[data-testid="game-card"]').first();
    await gameCard.tap();
    
    // Verify mobile game interface
    await expect(page.locator('[data-testid="mobile-game-controls"]')).toBeVisible();

    // Test mobile voice controls
    await page.tap('[data-testid="mobile-voice-button"]');
    await expect(page.locator('[data-testid="mobile-voice-indicator"]')).toBeVisible();

    // Test mobile game pause
    await page.tap('[data-testid="mobile-pause-button"]');
    await expect(page.locator('[data-testid="mobile-pause-menu"]')).toBeVisible();
  });

  test('Game error handling and recovery', async ({ page }) => {
    await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();

    // Simulate microphone permission denied
    await page.context().clearPermissions();
    
    const voiceGame = page.locator('[data-testid="twenty-questions-card"]');
    await voiceGame.locator('[data-testid="play-button"]').click();

    // Verify error handling
    await expect(page.locator('[data-testid="microphone-error"]')).toContainText('microphone permission required');
    await expect(page.locator('[data-testid="enable-microphone-button"]')).toBeVisible();

    // Test retry with permissions
    await page.context().grantPermissions(['microphone']);
    await page.click('[data-testid="enable-microphone-button"]');

    await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();

    // Simulate network error during game
    await page.route('**/api/games/session/**', (route) => {
      route.fulfill({ status: 500, body: 'Network Error' });
    });

    await page.click('[data-testid="submit-answer-button"]');
    
    // Verify network error handling
    await expect(page.locator('[data-testid="network-error"]')).toContainText('Connection lost');
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible();

    // Test recovery
    await page.route('**/api/games/session/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'recovered', currentQuestion: 'Recovered question' })
      });
    });

    await page.click('[data-testid="retry-button"]');
    await expect(page.locator('[data-testid="current-question"]')).toContainText('Recovered question');
  });
});

test.describe('Games + Analytics Integration', () => {
  test('Game completion updates analytics', async ({ page }) => {
    // Mock analytics API
    await page.route('**/api/analytics/metrics', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          connectionStrength: 88, // Increased after game
          trustLevel: 80,
          sharedExperiences: 12, // Incremented
          lastUpdated: new Date().toISOString()
        })
      });
    });

    await page.goto('http://localhost:3000/games');

    // Complete a quick game
    const gameCard = page.locator('[data-testid="game-card"]').first();
    await gameCard.locator('[data-testid="play-button"]').click();

    // Quick game completion
    await page.click('[data-testid="voice-answer-button"]');
    await page.waitForSelector('[data-testid="voice-transcript"]');
    await page.click('[data-testid="submit-answer-button"]');
    await page.click('[data-testid="end-game-button"]');
    await page.click('[data-testid="confirm-end-game"]');

    // Navigate to analytics
    await page.click('[data-testid="analytics-nav"]');
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();

    // Verify updated metrics
    await expect(page.locator('[data-testid="connection-strength"]')).toContainText('88%');
    await expect(page.locator('[data-testid="shared-experiences"]')).toContainText('12');

    // Verify game appears in recent activities
    await expect(page.locator('[data-testid="recent-activities"]')).toContainText('Completed game');
  });
});