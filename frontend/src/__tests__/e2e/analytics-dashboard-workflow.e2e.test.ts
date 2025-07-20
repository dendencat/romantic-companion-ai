/**
 * End-to-End Tests for Analytics Dashboard Workflow
 * Tests complete user interaction with analytics, insights, and data visualization
 */

import { test, expect, Page } from '@playwright/test';

test.describe('Analytics Dashboard Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock analytics data
    await page.route('**/api/analytics/**', (route) => {
      const url = route.request().url();
      
      if (url.includes('/metrics')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            connectionStrength: 85,
            trustLevel: 78,
            intimacyScore: 72,
            communicationQuality: 88,
            emotionalIntelligence: 82,
            lastUpdated: new Date().toISOString(),
            trendDirection: 'improving'
          })
        });
      } else if (url.includes('/trends')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            metric: 'connectionStrength',
            timeframe: '30_days',
            dataPoints: Array.from({ length: 30 }, (_, i) => ({
              date: new Date(Date.now() - i * 86400000).toISOString(),
              value: 70 + Math.random() * 20,
              metadata: {}
            })),
            trend: 'increasing'
          })
        });
      } else if (url.includes('/insights')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 'insight-1',
              type: 'improvement_opportunity',
              title: 'Enhanced Communication',
              description: 'Your conversations show great emotional depth',
              confidence: 0.85,
              actionItems: ['Continue sharing personal stories', 'Ask more open-ended questions']
            }
          ])
        });
      }
    });

    await page.goto('http://localhost:3000/analytics');
  });

  test('Complete analytics dashboard exploration', async ({ page }) => {
    // 1. Verify dashboard loads with metrics
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="connection-strength"]')).toContainText('85%');
    
    // 2. Navigate through tabs
    await page.click('[data-testid="trends-tab"]');
    await expect(page.locator('[data-testid="trends-chart"]')).toBeVisible();
    
    await page.click('[data-testid="insights-tab"]');
    await expect(page.locator('[data-testid="insights-panel"]')).toBeVisible();
    
    await page.click('[data-testid="comparison-tab"]');
    await expect(page.locator('[data-testid="compatibility-chart"]')).toBeVisible();

    // 3. Test metric interaction
    await page.click('[data-testid="overview-tab"]');
    await page.click('[data-testid="connection-strength-metric"]');
    await expect(page.locator('[data-testid="metric-detail-modal"]')).toBeVisible();
    
    // 4. Test timeframe controls
    await page.click('[data-testid="close-modal"]');
    await page.click('[data-testid="timeframe-7-days"]');
    await page.waitForResponse('**/api/analytics/trends**');
    
    await page.click('[data-testid="timeframe-30-days"]');
    await page.waitForResponse('**/api/analytics/trends**');

    // 5. Test export functionality
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="export-button"]');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/analytics-.*\.csv/);

    // 6. Test refresh functionality
    await page.click('[data-testid="refresh-button"]');
    await page.waitForResponse('**/api/analytics/metrics**');
    
    // 7. Verify insights interaction
    await page.click('[data-testid="insights-tab"]');
    const firstInsight = page.locator('[data-testid="insight-card"]').first();
    await firstInsight.click();
    
    await expect(page.locator('[data-testid="insight-detail"]')).toBeVisible();
    await expect(page.locator('[data-testid="action-items"]')).toBeVisible();
  });

  test('Analytics data filtering and search', async ({ page }) => {
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();

    // Test metric filtering
    await page.click('[data-testid="filter-button"]');
    await page.check('[data-testid="filter-emotional-metrics"]');
    await page.click('[data-testid="apply-filters"]');
    
    // Verify filtered metrics display
    await expect(page.locator('[data-testid="trust-level"]')).toBeVisible();
    await expect(page.locator('[data-testid="emotional-intelligence"]')).toBeVisible();

    // Test search functionality
    await page.fill('[data-testid="metrics-search"]', 'communication');
    await expect(page.locator('[data-testid="communication-quality"]')).toBeVisible();
    
    // Clear search
    await page.fill('[data-testid="metrics-search"]', '');
    await expect(page.locator('[data-testid="connection-strength"]')).toBeVisible();
  });

  test('Real-time analytics updates', async ({ page }) => {
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();

    // Mock real-time update
    await page.route('**/api/analytics/metrics', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          connectionStrength: 90, // Updated value
          trustLevel: 82,
          intimacyScore: 75,
          communicationQuality: 91,
          emotionalIntelligence: 85,
          lastUpdated: new Date().toISOString(),
          trendDirection: 'improving'
        })
      });
    });

    // Trigger refresh
    await page.click('[data-testid="refresh-button"]');
    await page.waitForResponse('**/api/analytics/metrics');

    // Verify updated values
    await expect(page.locator('[data-testid="connection-strength"]')).toContainText('90%');
    await expect(page.locator('[data-testid="communication-quality"]')).toContainText('91%');

    // Verify trend indicators update
    await expect(page.locator('[data-testid="trend-indicator"]')).toHaveClass(/trend-up/);
  });

  test('Analytics accessibility features', async ({ page }) => {
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();

    // Test keyboard navigation through tabs
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="overview-tab"]')).toBeFocused();
    
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-testid="trends-tab"]')).toBeFocused();
    
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="trends-panel"]')).toBeVisible();

    // Test ARIA labels on charts
    await expect(page.locator('[data-testid="trends-chart"]')).toHaveAttribute('aria-label');
    
    // Test screen reader announcements
    const announcement = page.locator('[aria-live="polite"]');
    await page.click('[data-testid="refresh-button"]');
    await expect(announcement).toContainText('Analytics data updated');

    // Test high contrast mode
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toHaveCSS('background-color', 'rgb(18, 18, 18)');
  });

  test('Mobile analytics experience', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();

    // Verify mobile layout
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toHaveClass(/mobile-layout/);

    // Test mobile navigation
    const mobileNav = page.locator('[data-testid="mobile-tab-navigation"]');
    await expect(mobileNav).toBeVisible();
    
    await page.tap('[data-testid="trends-tab"]');
    await expect(page.locator('[data-testid="trends-panel"]')).toBeVisible();

    // Test mobile chart interactions
    const chart = page.locator('[data-testid="trends-chart"]');
    await chart.tap();
    await expect(page.locator('[data-testid="chart-tooltip"]')).toBeVisible();

    // Test mobile metric cards
    const metricCard = page.locator('[data-testid="connection-strength-card"]');
    await expect(metricCard).toHaveClass(/mobile-metric-card/);
    
    await metricCard.tap();
    await expect(page.locator('[data-testid="mobile-metric-detail"]')).toBeVisible();
  });
});

test.describe('Analytics + Voice Integration Workflow', () => {
  test('Analytics updates after voice conversation', async ({ page }) => {
    await page.context().grantPermissions(['microphone']);
    
    // Mock Web Speech API
    await page.addInitScript(() => {
      class MockSpeechRecognition extends EventTarget {
        start() {
          setTimeout(() => this.dispatchEvent(new Event('start')), 100);
          setTimeout(() => {
            const event = Object.assign(new Event('result'), {
              results: [{ 0: { transcript: 'Hello AI', confidence: 0.9 }, isFinal: true }]
            });
            this.dispatchEvent(event);
          }, 500);
        }
        stop() { setTimeout(() => this.dispatchEvent(new Event('end')), 100); }
      }
      (window as any).SpeechRecognition = MockSpeechRecognition;
      (window as any).speechSynthesis = {
        speak: () => {},
        getVoices: () => [{ name: 'Test', lang: 'en-US' }]
      };
    });

    // Start from analytics dashboard
    await page.goto('http://localhost:3000/analytics');
    await expect(page.locator('[data-testid="connection-strength"]')).toContainText('85%');

    // Navigate to voice chat
    await page.click('[data-testid="voice-chat-nav"]');
    await page.click('[data-testid="start-conversation-button"]');
    
    // Complete short conversation
    await page.waitForSelector('[data-testid="transcript-display"]');
    await page.click('[data-testid="end-conversation-button"]');

    // Return to analytics
    await page.click('[data-testid="analytics-nav"]');
    
    // Verify real-time update
    await page.waitForResponse('**/api/analytics/metrics');
    
    // Check that conversation appears in recent activity
    await expect(page.locator('[data-testid="recent-conversations"]')).toBeVisible();
    await expect(page.locator('[data-testid="latest-conversation"]')).toContainText('just now');
  });
});

test.describe('Analytics Error Handling', () => {
  test('Analytics dashboard error states', async ({ page }) => {
    // Mock network error
    await page.route('**/api/analytics/metrics', (route) => {
      route.fulfill({ status: 500, body: 'Internal Server Error' });
    });

    await page.goto('http://localhost:3000/analytics');

    // Verify error state
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Unable to load analytics');
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible();

    // Test retry functionality
    await page.route('**/api/analytics/metrics', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          connectionStrength: 85,
          trustLevel: 78,
          lastUpdated: new Date().toISOString()
        })
      });
    });

    await page.click('[data-testid="retry-button"]');
    await expect(page.locator('[data-testid="analytics-dashboard"]')).toBeVisible();
    await expect(page.locator('[data-testid="connection-strength"]')).toContainText('85%');
  });

  test('Partial data loading scenarios', async ({ page }) => {
    // Mock partial data response
    await page.route('**/api/analytics/metrics', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          connectionStrength: 85,
          // Missing other metrics
          lastUpdated: new Date().toISOString()
        })
      });
    });

    await page.goto('http://localhost:3000/analytics');

    // Verify graceful handling of missing data
    await expect(page.locator('[data-testid="connection-strength"]')).toContainText('85%');
    await expect(page.locator('[data-testid="missing-data-notice"]')).toContainText('Some metrics unavailable');
  });
});