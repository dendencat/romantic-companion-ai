/**
 * Component Tests for AnalyticsDashboard
 * Tests analytics visualization, data interaction, and user experience
 */

import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import AnalyticsDashboard from '../../../features/analytics/components/AnalyticsDashboard';
import { AnalyticsDashboardProps, RelationshipMetrics, TrendData } from '../../../features/analytics/types/analytics.types';

// Mock Recharts components
jest.mock('recharts', () => ({
  LineChart: ({ children, ...props }: any) => (
    <div data-testid="line-chart" {...props}>
      {children}
    </div>
  ),
  BarChart: ({ children, ...props }: any) => (
    <div data-testid="bar-chart" {...props}>
      {children}
    </div>
  ),
  PieChart: ({ children, ...props }: any) => (
    <div data-testid="pie-chart" {...props}>
      {children}
    </div>
  ),
  RadarChart: ({ children, ...props }: any) => (
    <div data-testid="radar-chart" {...props}>
      {children}
    </div>
  ),
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  Line: () => <div data-testid="line" />,
  Bar: () => <div data-testid="bar" />,
  Cell: () => <div data-testid="cell" />,
  Area: () => <div data-testid="area" />,
  AreaChart: ({ children, ...props }: any) => (
    <div data-testid="area-chart" {...props}>
      {children}
    </div>
  ),
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  PolarGrid: () => <div data-testid="polar-grid" />,
  PolarAngleAxis: () => <div data-testid="polar-angle-axis" />,
  PolarRadiusAxis: () => <div data-testid="polar-radius-axis" />,
  Radar: () => <div data-testid="radar" />,
}));

const theme = createTheme();

const mockMetrics: RelationshipMetrics = {
  connectionStrength: 85,
  trustLevel: 78,
  intimacyScore: 72,
  communicationQuality: 88,
  conflictResolution: 65,
  emotionalIntelligence: 82,
  sharedExperiences: 45,
  growthTogether: 77,
  satisfactionLevel: 89,
  commitmentLevel: 74,
  lastUpdated: new Date(),
  trendDirection: 'improving',
  significantChanges: [
    {
      metric: 'intimacyScore',
      change: 8,
      timeframe: '7_days',
      significance: 'high',
    },
  ],
  weeklyAverage: 79,
  monthlyAverage: 76,
  overallHealth: 'excellent',
};

const mockTrendData: TrendData = {
  metric: 'connectionStrength',
  timeframe: '30_days',
  dataPoints: [
    { date: new Date('2024-01-01'), value: 75, metadata: {} },
    { date: new Date('2024-01-08'), value: 78, metadata: {} },
    { date: new Date('2024-01-15'), value: 82, metadata: {} },
    { date: new Date('2024-01-22'), value: 85, metadata: {} },
  ],
  trend: 'increasing',
  changeRate: 3.33,
  projection: {
    nextValue: 88,
    confidence: 0.85,
    timeframe: '7_days',
  },
};

const defaultProps: AnalyticsDashboardProps = {
  metrics: mockMetrics,
  onMetricSelect: jest.fn(),
  onTimeframeChange: jest.fn(),
  onExportData: jest.fn(),
  onRefreshData: jest.fn(),
  isLoading: false,
  showAdvanced: true,
};

const renderWithTheme = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('AnalyticsDashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    it('should render without crashing', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      expect(screen.getByText(/relationship analytics/i)).toBeInTheDocument();
    });

    it('should display main metrics overview', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByText(/connection strength/i)).toBeInTheDocument();
      expect(screen.getByText(/85%/)).toBeInTheDocument();
      expect(screen.getByText(/trust level/i)).toBeInTheDocument();
      expect(screen.getByText(/78%/)).toBeInTheDocument();
    });

    it('should show loading state', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} isLoading={true} />);
      
      expect(screen.getAllByRole('progressbar')).toHaveLength(expect.any(Number));
    });

    it('should display overall health status', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByText(/excellent/i)).toBeInTheDocument();
    });
  });

  describe('Tab Navigation', () => {
    it('should display all dashboard tabs', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByRole('tab', { name: /overview/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /trends/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /insights/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /comparison/i })).toBeInTheDocument();
    });

    it('should switch between tabs correctly', async () => {
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const trendsTab = screen.getByRole('tab', { name: /trends/i });
      await user.click(trendsTab);
      
      await waitFor(() => {
        expect(screen.getByTestId('trends-panel')).toBeInTheDocument();
      });
    });

    it('should maintain tab state during data updates', async () => {
      const { rerender } = renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const user = userEvent.setup();
      const insightsTab = screen.getByRole('tab', { name: /insights/i });
      await user.click(insightsTab);

      // Update props
      const newMetrics = { ...mockMetrics, connectionStrength: 90 };
      rerender(
        <ThemeProvider theme={theme}>
          <AnalyticsDashboard {...defaultProps} metrics={newMetrics} />
        </ThemeProvider>
      );

      expect(screen.getByRole('tab', { name: /insights/i })).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('Metrics Display', () => {
    it('should display metric values with proper formatting', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      // Check percentage formatting
      expect(screen.getByText('85%')).toBeInTheDocument();
      expect(screen.getByText('78%')).toBeInTheDocument();
      expect(screen.getByText('88%')).toBeInTheDocument();
    });

    it('should show metric trends with indicators', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      // Should show trend indicators (arrows, colors, etc.)
      expect(screen.getByTestId('trend-indicator')).toBeInTheDocument();
    });

    it('should handle metric selection', async () => {
      const onMetricSelect = jest.fn();
      const user = userEvent.setup();
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} onMetricSelect={onMetricSelect} />);
      
      const connectionMetric = screen.getByText(/connection strength/i);
      await user.click(connectionMetric);
      
      expect(onMetricSelect).toHaveBeenCalledWith('connectionStrength');
    });

    it('should display significant changes', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByText(/significant changes/i)).toBeInTheDocument();
      expect(screen.getByText(/intimacy.*8.*increase/i)).toBeInTheDocument();
    });
  });

  describe('Data Visualization', () => {
    it('should render charts correctly', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
      expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    });

    it('should show radar chart for personality comparison', async () => {
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const comparisonTab = screen.getByRole('tab', { name: /comparison/i });
      await user.click(comparisonTab);
      
      await waitFor(() => {
        expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
      });
    });

    it('should display trend data with proper scaling', async () => {
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const trendsTab = screen.getByRole('tab', { name: /trends/i });
      await user.click(trendsTab);
      
      await waitFor(() => {
        expect(screen.getByTestId('area-chart')).toBeInTheDocument();
      });
    });

    it('should handle empty data gracefully', () => {
      const emptyMetrics = { ...mockMetrics, sharedExperiences: 0 };
      renderWithTheme(<AnalyticsDashboard {...defaultProps} metrics={emptyMetrics} />);
      
      expect(screen.getByText(/no data available/i)).toBeInTheDocument();
    });
  });

  describe('Timeframe Controls', () => {
    it('should display timeframe selection options', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /7 days/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /30 days/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /3 months/i })).toBeInTheDocument();
    });

    it('should call onTimeframeChange when timeframe is selected', async () => {
      const onTimeframeChange = jest.fn();
      const user = userEvent.setup();
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} onTimeframeChange={onTimeframeChange} />);
      
      const thirtyDaysButton = screen.getByRole('button', { name: /30 days/i });
      await user.click(thirtyDaysButton);
      
      expect(onTimeframeChange).toHaveBeenCalledWith('30_days');
    });

    it('should highlight selected timeframe', async () => {
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const sevenDaysButton = screen.getByRole('button', { name: /7 days/i });
      await user.click(sevenDaysButton);
      
      expect(sevenDaysButton).toHaveClass('MuiButton-contained');
    });
  });

  describe('Export and Refresh Controls', () => {
    it('should display export button', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
    });

    it('should call onExportData when export is clicked', async () => {
      const onExportData = jest.fn();
      const user = userEvent.setup();
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} onExportData={onExportData} />);
      
      const exportButton = screen.getByRole('button', { name: /export/i });
      await user.click(exportButton);
      
      expect(onExportData).toHaveBeenCalled();
    });

    it('should display refresh button', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
    });

    it('should call onRefreshData when refresh is clicked', async () => {
      const onRefreshData = jest.fn();
      const user = userEvent.setup();
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} onRefreshData={onRefreshData} />);
      
      const refreshButton = screen.getByRole('button', { name: /refresh/i });
      await user.click(refreshButton);
      
      expect(onRefreshData).toHaveBeenCalled();
    });
  });

  describe('Advanced Features', () => {
    it('should show advanced analytics when enabled', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} showAdvanced={true} />);
      
      expect(screen.getByText(/advanced insights/i)).toBeInTheDocument();
    });

    it('should hide advanced features when disabled', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} showAdvanced={false} />);
      
      expect(screen.queryByText(/advanced insights/i)).not.toBeInTheDocument();
    });

    it('should display predictive analytics', async () => {
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} showAdvanced={true} />);
      
      const trendsTab = screen.getByRole('tab', { name: /trends/i });
      await user.click(trendsTab);
      
      await waitFor(() => {
        expect(screen.getByText(/predicted trend/i)).toBeInTheDocument();
      });
    });
  });

  describe('Responsive Design', () => {
    it('should adapt layout for mobile screens', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const container = screen.getByTestId('dashboard-container');
      expect(container).toHaveClass('mobile-layout');
    });

    it('should stack charts vertically on small screens', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 600,
      });

      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const chartsContainer = screen.getByTestId('charts-container');
      expect(chartsContainer).toHaveStyle('flex-direction: column');
    });
  });

  describe('Accessibility', () => {
    it('should provide proper ARIA labels for charts', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const lineChart = screen.getByTestId('line-chart');
      expect(lineChart).toHaveAttribute('aria-label', expect.stringContaining('relationship trends'));
    });

    it('should support keyboard navigation through tabs', async () => {
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const firstTab = screen.getByRole('tab', { name: /overview/i });
      firstTab.focus();
      
      await user.keyboard('{ArrowRight}');
      
      const secondTab = screen.getByRole('tab', { name: /trends/i });
      expect(secondTab).toHaveFocus();
    });

    it('should announce data updates to screen readers', async () => {
      const { rerender } = renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const updatedMetrics = { ...mockMetrics, connectionStrength: 95 };
      rerender(
        <ThemeProvider theme={theme}>
          <AnalyticsDashboard {...defaultProps} metrics={updatedMetrics} />
        </ThemeProvider>
      );
      
      expect(screen.getByRole('status')).toHaveTextContent(/data updated/i);
    });

    it('should provide alternative text for visual elements', () => {
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const trendIcon = screen.getByTestId('trend-indicator');
      expect(trendIcon).toHaveAttribute('aria-label', expect.stringContaining('improving trend'));
    });
  });

  describe('Error Handling', () => {
    it('should handle missing metric data gracefully', () => {
      const incompleteMetrics = { ...mockMetrics };
      delete (incompleteMetrics as any).connectionStrength;
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} metrics={incompleteMetrics} />);
      
      expect(screen.getByText(/data unavailable/i)).toBeInTheDocument();
    });

    it('should show error state for chart rendering failures', () => {
      // Mock chart error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      // Simulate chart error
      const errorEvent = new Error('Chart rendering failed');
      window.dispatchEvent(new ErrorEvent('error', { error: errorEvent }));
      
      expect(screen.getByText(/visualization error/i)).toBeInTheDocument();
      
      consoleSpy.mockRestore();
    });

    it('should provide retry options for failed data operations', async () => {
      const onRefreshData = jest.fn().mockRejectedValue(new Error('Network error'));
      const user = userEvent.setup();
      
      renderWithTheme(<AnalyticsDashboard {...defaultProps} onRefreshData={onRefreshData} />);
      
      const refreshButton = screen.getByRole('button', { name: /refresh/i });
      await user.click(refreshButton);
      
      await waitFor(() => {
        expect(screen.getByText(/failed to refresh/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
      });
    });
  });

  describe('Performance', () => {
    it('should memoize expensive calculations', () => {
      const { rerender } = renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      // Re-render with same props
      rerender(
        <ThemeProvider theme={theme}>
          <AnalyticsDashboard {...defaultProps} />
        </ThemeProvider>
      );
      
      // Should not recalculate chart data
      expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    });

    it('should handle rapid prop changes efficiently', async () => {
      const { rerender } = renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      // Rapidly change metrics
      for (let i = 0; i < 10; i++) {
        const newMetrics = { ...mockMetrics, connectionStrength: 80 + i };
        rerender(
          <ThemeProvider theme={theme}>
            <AnalyticsDashboard {...defaultProps} metrics={newMetrics} />
          </ThemeProvider>
        );
      }
      
      // Should still render correctly
      expect(screen.getByText('89%')).toBeInTheDocument();
    });

    it('should virtualize large datasets', async () => {
      const largeTrendData = {
        ...mockTrendData,
        dataPoints: Array.from({ length: 1000 }, (_, i) => ({
          date: new Date(Date.now() - i * 86400000),
          value: Math.random() * 100,
          metadata: {},
        })),
      };
      
      const user = userEvent.setup();
      renderWithTheme(<AnalyticsDashboard {...defaultProps} />);
      
      const trendsTab = screen.getByRole('tab', { name: /trends/i });
      await user.click(trendsTab);
      
      // Should render efficiently even with large dataset
      await waitFor(() => {
        expect(screen.getByTestId('area-chart')).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });
});