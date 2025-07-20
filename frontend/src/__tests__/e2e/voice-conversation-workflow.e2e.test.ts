/**
 * End-to-End Tests for Voice Conversation Workflow
 * Tests complete user journey from app launch to voice conversation completion
 */

import { test, expect, Page, Browser } from '@playwright/test';

// Mock responses for voice APIs
const mockVoiceResponses = {
  recognition: {
    greeting: "Hello there, how are you doing today?",
    question: "What did you do today?",
    response: "That sounds really interesting, tell me more about it",
    goodbye: "It was wonderful talking with you today"
  },
  synthesis: {
    welcome: "Welcome! I'm excited to have a voice conversation with you.",
    response: "I really enjoyed hearing about your day. How are you feeling right now?",
    farewell: "Thank you for the lovely conversation. I look forward to talking again soon!"
  }
};

test.describe('Voice Conversation Workflow', () => {
  let page: Page;
  let browser: Browser;

  test.beforeEach(async ({ page: testPage, browser: testBrowser }) => {
    page = testPage;
    browser = testBrowser;

    // Grant microphone permissions
    await page.context().grantPermissions(['microphone']);

    // Mock Web Speech API
    await page.addInitScript(() => {
      // Mock SpeechRecognition
      class MockSpeechRecognition extends EventTarget {
        continuous = false;
        interimResults = false;
        lang = 'en-US';
        
        start() {
          setTimeout(() => {
            const event = new Event('start');
            this.dispatchEvent(event);
          }, 100);
          
          setTimeout(() => {
            const resultEvent = Object.assign(new Event('result'), {
              results: [{
                0: { transcript: 'Hello there, how are you doing today?', confidence: 0.95 },
                isFinal: true,
                length: 1
              }],
              resultIndex: 0
            });
            this.dispatchEvent(resultEvent);
          }, 500);
        }
        
        stop() {
          setTimeout(() => {
            const event = new Event('end');
            this.dispatchEvent(event);
          }, 100);
        }
        
        abort() {
          this.stop();
        }
      }

      // Mock SpeechSynthesis
      const mockSynthesis = {
        speak: (utterance: any) => {
          setTimeout(() => {
            if (utterance.onstart) utterance.onstart();
          }, 50);
          setTimeout(() => {
            if (utterance.onend) utterance.onend();
          }, 1000);
        },
        cancel: () => {},
        pause: () => {},
        resume: () => {},
        getVoices: () => [
          { name: 'Test Voice', lang: 'en-US', default: true, localService: false, voiceURI: 'test' }
        ],
        speaking: false,
        pending: false,
        paused: false
      };

      (window as any).SpeechRecognition = MockSpeechRecognition;
      (window as any).webkitSpeechRecognition = MockSpeechRecognition;
      (window as any).speechSynthesis = mockSynthesis;
      (window as any).SpeechSynthesisUtterance = function(text: string) {
        this.text = text;
        this.voice = null;
        this.volume = 1;
        this.rate = 1;
        this.pitch = 1;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
      };
    });

    // Navigate to application
    await page.goto('http://localhost:3000');
  });

  test('Complete voice conversation flow', async () => {
    // 1. Verify app loads correctly
    await expect(page.locator('h1')).toContainText('Romantic Companion AI');
    
    // 2. Navigate to voice interface
    await page.click('[data-testid="voice-chat-button"]');
    await expect(page.locator('h2')).toContainText('Voice Conversation');

    // 3. Start voice conversation
    const startButton = page.locator('[data-testid="start-conversation-button"]');
    await expect(startButton).toBeVisible();
    await startButton.click();

    // 4. Verify microphone permission flow
    await expect(page.locator('[data-testid="permission-status"]')).toContainText('Permission granted');

    // 5. Verify voice recognition starts
    await expect(page.locator('[data-testid="voice-status"]')).toContainText('Listening');
    
    // 6. Wait for voice recognition result
    await page.waitForSelector('[data-testid="transcript-display"]', { timeout: 2000 });
    const transcript = page.locator('[data-testid="transcript-display"]');
    await expect(transcript).toContainText('Hello there');

    // 7. Verify AI response
    await page.waitForSelector('[data-testid="ai-response"]', { timeout: 3000 });
    const aiResponse = page.locator('[data-testid="ai-response"]');
    await expect(aiResponse).toBeVisible();

    // 8. Verify voice synthesis starts
    await expect(page.locator('[data-testid="synthesis-status"]')).toContainText('Speaking');

    // 9. Continue conversation
    await page.click('[data-testid="continue-button"]');
    
    // 10. Simulate multiple conversation turns
    for (let turn = 0; turn < 3; turn++) {
      await page.waitForSelector('[data-testid="voice-status"]', { state: 'visible' });
      await expect(page.locator('[data-testid="voice-status"]')).toContainText('Listening');
      
      // Wait for new transcript
      await page.waitForTimeout(1000);
      
      // Verify conversation history updates
      const conversationHistory = page.locator('[data-testid="conversation-history"]');
      await expect(conversationHistory.locator('.conversation-turn')).toHaveCount(turn + 2);
    }

    // 11. End conversation
    await page.click('[data-testid="end-conversation-button"]');
    
    // 12. Verify conversation summary
    await page.waitForSelector('[data-testid="conversation-summary"]', { timeout: 2000 });
    const summary = page.locator('[data-testid="conversation-summary"]');
    await expect(summary).toBeVisible();
    await expect(summary.locator('[data-testid="duration"]')).toContainText('minutes');
    await expect(summary.locator('[data-testid="message-count"]')).toContainText('messages');

    // 13. Verify analytics update
    await page.click('[data-testid="view-analytics-button"]');
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();
    
    const connectionMetric = page.locator('[data-testid="connection-strength"]');
    await expect(connectionMetric).toBeVisible();
  });

  test('Voice conversation with emotion detection', async () => {
    await page.goto('http://localhost:3000/voice');

    // Start conversation with emotion tracking enabled
    await page.click('[data-testid="enable-emotions-toggle"]');
    await page.click('[data-testid="start-conversation-button"]');

    // Wait for emotion detection
    await page.waitForSelector('[data-testid="emotion-indicator"]', { timeout: 3000 });
    const emotionIndicator = page.locator('[data-testid="emotion-indicator"]');
    await expect(emotionIndicator).toBeVisible();

    // Verify emotion is detected and displayed
    await expect(emotionIndicator.locator('[data-testid="primary-emotion"]')).toHaveText(/joy|love|excitement|gratitude/);
    
    // Check emotion intensity
    const intensityBar = emotionIndicator.locator('[data-testid="emotion-intensity"]');
    await expect(intensityBar).toBeVisible();
    
    // Verify emotion affects AI response
    const aiResponse = page.locator('[data-testid="ai-response"]');
    await expect(aiResponse).toBeVisible();
    
    // End conversation and check emotion summary
    await page.click('[data-testid="end-conversation-button"]');
    
    const emotionSummary = page.locator('[data-testid="emotion-summary"]');
    await expect(emotionSummary).toBeVisible();
    await expect(emotionSummary.locator('[data-testid="dominant-emotions"]')).toHaveCount.greaterThan(0);
  });

  test('Voice conversation error recovery', async () => {
    await page.goto('http://localhost:3000/voice');

    // Simulate permission denied
    await page.context().clearPermissions();
    await page.click('[data-testid="start-conversation-button"]');

    // Verify error handling
    await expect(page.locator('[data-testid="error-message"]')).toContainText('microphone permission');
    
    // Verify retry option
    const retryButton = page.locator('[data-testid="retry-button"]');
    await expect(retryButton).toBeVisible();

    // Grant permissions and retry
    await page.context().grantPermissions(['microphone']);
    await retryButton.click();

    // Verify successful start after retry
    await expect(page.locator('[data-testid="voice-status"]')).toContainText('Listening');
  });

  test('Voice conversation accessibility features', async () => {
    await page.goto('http://localhost:3000/voice');

    // Test keyboard navigation
    await page.keyboard.press('Tab');
    const startButton = page.locator('[data-testid="start-conversation-button"]');
    await expect(startButton).toBeFocused();

    // Start conversation with keyboard
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="voice-status"]')).toContainText('Listening');

    // Test screen reader announcements
    const ariaLiveRegion = page.locator('[aria-live="polite"]');
    await expect(ariaLiveRegion).toContainText('Voice conversation started');

    // Test ARIA labels
    const stopButton = page.locator('[data-testid="stop-conversation-button"]');
    await expect(stopButton).toHaveAttribute('aria-label', 'Stop voice conversation');

    // Test high contrast mode support
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('[data-testid="voice-interface"]')).toHaveCSS('background-color', 'rgb(18, 18, 18)');
  });

  test('Mobile voice conversation experience', async () => {
    // Simulate mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:3000/voice');

    // Verify mobile-optimized layout
    const voiceInterface = page.locator('[data-testid="voice-interface"]');
    await expect(voiceInterface).toHaveClass(/mobile-layout/);

    // Test touch interactions
    await page.tap('[data-testid="start-conversation-button"]');
    await expect(page.locator('[data-testid="voice-status"]')).toContainText('Listening');

    // Verify mobile audio visualizer
    const visualizer = page.locator('[data-testid="audio-visualizer"]');
    await expect(visualizer).toHaveClass(/mobile-visualizer/);

    // Test mobile conversation controls
    const mobileControls = page.locator('[data-testid="mobile-voice-controls"]');
    await expect(mobileControls).toBeVisible();

    // Verify responsive conversation history
    const history = page.locator('[data-testid="conversation-history"]');
    await expect(history).toHaveClass(/mobile-history/);
  });
});

test.describe('Voice + Analytics Integration Workflow', () => {
  test('Complete conversation with analytics tracking', async ({ page }) => {
    await page.context().grantPermissions(['microphone']);
    await page.goto('http://localhost:3000');

    // Start with analytics dashboard
    await page.click('[data-testid="analytics-nav"]');
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();

    // Note initial metrics
    const initialConnection = page.locator('[data-testid="connection-strength"]');
    const initialValue = await initialConnection.textContent();

    // Navigate to voice chat
    await page.click('[data-testid="voice-chat-nav"]');
    await page.click('[data-testid="start-conversation-button"]');

    // Have a meaningful conversation
    await page.waitForSelector('[data-testid="transcript-display"]');
    
    // Continue for several turns to generate analytics data
    for (let i = 0; i < 5; i++) {
      await page.waitForTimeout(2000); // Simulate conversation time
      await page.click('[data-testid="continue-button"]');
    }

    // End conversation
    await page.click('[data-testid="end-conversation-button"]');

    // Return to analytics and verify updates
    await page.click('[data-testid="analytics-nav"]');
    await page.waitForSelector('[data-testid="analytics-dashboard"]');

    // Verify metrics have updated
    const updatedConnection = page.locator('[data-testid="connection-strength"]');
    await expect(updatedConnection).not.toHaveText(initialValue || '');

    // Check conversation appears in history
    const conversationHistory = page.locator('[data-testid="recent-conversations"]');
    await expect(conversationHistory.locator('.conversation-item').first()).toBeVisible();

    // Verify trend indicators
    const trendIndicator = page.locator('[data-testid="trend-indicator"]');
    await expect(trendIndicator).toHaveClass(/trending-up|trending-down|trending-stable/);
  });
});

test.describe('Voice + Games Integration Workflow', () => {
  test('Voice conversation leading to game suggestion and play', async ({ page }) => {
    await page.context().grantPermissions(['microphone']);
    await page.goto('http://localhost:3000/voice');

    // Start conversation
    await page.click('[data-testid="start-conversation-button"]');
    await page.waitForSelector('[data-testid="transcript-display"]');

    // Continue conversation until game suggestion appears
    let gameSuggestionVisible = false;
    for (let attempts = 0; attempts < 10 && !gameSuggestionVisible; attempts++) {
      await page.waitForTimeout(1000);
      await page.click('[data-testid="continue-button"]');
      
      const gameSuggestion = page.locator('[data-testid="game-suggestion"]');
      gameSuggestionVisible = await gameSuggestion.isVisible().catch(() => false);
    }

    // Accept game suggestion
    if (gameSuggestionVisible) {
      await page.click('[data-testid="accept-game-suggestion"]');
      
      // Verify navigation to games
      await expect(page.locator('[data-testid="voice-games-lobby"]')).toBeVisible();
      
      // Select recommended game
      await page.click('[data-testid="recommended-game-card"]');
      await page.click('[data-testid="play-now-button"]');
      
      // Verify game starts
      await expect(page.locator('[data-testid="game-interface"]')).toBeVisible();
      await expect(page.locator('[data-testid="game-status"]')).toContainText('Game started');
    }
  });
});

// Performance monitoring helpers
test.afterEach(async ({ page }, testInfo) => {
  // Capture performance metrics
  const performanceMetrics = await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    return {
      loadTime: navigation.loadEventEnd - navigation.loadEventStart,
      domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
      firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
    };
  });

  // Log performance metrics for analysis
  console.log(`Test: ${testInfo.title}`);
  console.log(`Load Time: ${performanceMetrics.loadTime}ms`);
  console.log(`DOM Content Loaded: ${performanceMetrics.domContentLoaded}ms`);
  console.log(`First Contentful Paint: ${performanceMetrics.firstContentfulPaint}ms`);

  // Assert performance standards
  expect(performanceMetrics.loadTime).toBeLessThan(5000); // 5 seconds
  expect(performanceMetrics.domContentLoaded).toBeLessThan(3000); // 3 seconds
});