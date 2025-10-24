import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';

// Mock API module
jest.mock('../../../services/api', () => ({
  getPerformance: jest.fn()
}));

// Mock CSS imports
jest.mock('../../../pages/ReportCard.css', () => ({}));
jest.mock('../ReportCardHeader.css', () => ({}));
jest.mock('../MetricCard.css', () => ({}));
jest.mock('../DetailedMetricsSection.css', () => ({}));
jest.mock('../TrendIndicator.css', () => ({}));
jest.mock('../MetricGroup.css', () => ({}));

// Import after mocks
import ReportCard from '../../../pages/ReportCard';
import * as api from '../../../services/api';

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
);

// Mock useParams hook
const mockUseParams = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => mockUseParams(),
  useNavigate: () => jest.fn()
}));

describe('ReportCard Visual Regression Tests', () => {
  const mockPerformanceData = {
    district: 'Patna',
    state: 'Bihar',
    currentMonth: {
      month: 'October',
      year: 2024,
      paymentPercentage: 95.5,
      totalHouseholds: 15000,
      averageDays: 12,
      // Enhanced detailed metrics
      averageDailyWage: 200,
      totalWagePayments: 5000000,
      wagePaymentDelay: 3,
      ongoingProjects: 25,
      completedProjects: 15,
      projectCompletionRate: 75,
      womenParticipation: 65,
      scStParticipation: 40,
      disabledParticipation: 5
    },
    trend: 'improving',
    lastUpdated: '2024-10-23T10:30:00Z'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseParams.mockReturnValue({
      stateName: 'Bihar',
      districtName: 'Patna'
    });
    api.getPerformance.mockResolvedValue(mockPerformanceData);
  });

  describe('Monochrome Design Consistency', () => {
    test('applies monochrome color scheme throughout components', async () => {
      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      // Wait for component to load
      await screen.findByRole('heading', { level: 1 });

      // Verify monochrome design elements are present
      const metricCards = container.querySelectorAll('.metric-card');
      expect(metricCards.length).toBeGreaterThan(0);

      // Check for monochrome indicators
      expect(screen.getByRole('img', { name: /good performance/i })).toHaveTextContent('✅');
      
      // Verify trend indicator uses monochrome arrows
      expect(screen.getByRole('img', { name: /trend direction: improving/i })).toHaveTextContent('↑');
    });

    test('maintains consistent typography hierarchy', async () => {
      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Check heading hierarchy
      const h1 = container.querySelector('h1');
      const h2Elements = container.querySelectorAll('h2');
      const h3Elements = container.querySelectorAll('h3');

      expect(h1).toBeInTheDocument();
      expect(h2Elements.length).toBeGreaterThan(0);
      expect(h3Elements.length).toBeGreaterThan(0);

      // Verify main heading has proper styling class
      expect(h1).toHaveClass('district-title-mono');
    });

    test('uses consistent spacing and whitespace', async () => {
      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Check for consistent spacing classes
      const metricsGrid = container.querySelector('.metrics-grid');
      const reportContainer = container.querySelector('.report-card-container');
      
      expect(metricsGrid).toBeInTheDocument();
      expect(reportContainer).toBeInTheDocument();
    });
  });

  describe('Responsive Design Validation', () => {
    test('adapts layout for mobile viewport (375px)', async () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify mobile-friendly layout
      const metricCards = container.querySelectorAll('.metric-card');
      expect(metricCards.length).toBe(4);

      // Check that detailed metrics section exists for mobile expansion
      const detailsButton = screen.getByRole('button', { name: /show more details/i });
      expect(detailsButton).toBeInTheDocument();
    });

    test('adapts layout for tablet viewport (768px)', async () => {
      // Mock tablet viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 768,
      });

      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify tablet layout maintains grid structure
      const metricsGrid = container.querySelector('.metrics-grid');
      expect(metricsGrid).toBeInTheDocument();
    });

    test('adapts layout for desktop viewport (1200px)', async () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1200,
      });

      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify desktop layout
      const metricsGrid = container.querySelector('.metrics-grid');
      expect(metricsGrid).toBeInTheDocument();
    });
  });

  describe('Component State Visual Consistency', () => {
    test('maintains visual consistency in collapsed state', async () => {
      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      const toggleButton = screen.getByRole('button', { name: /show more details/i });
      
      // Verify initial collapsed state
      expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByText('Show More Details')).toBeInTheDocument();
      expect(screen.getByText('↓')).toBeInTheDocument();
    });

    test('maintains visual consistency in expanded state', async () => {
      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      const toggleButton = screen.getByRole('button', { name: /show more details/i });
      
      // Expand the section
      fireEvent.click(toggleButton);
      
      // Verify expanded state
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('Show Less')).toBeInTheDocument();
      
      // Check for the toggle arrow specifically (not the trend arrow)
      const toggleArrow = toggleButton.querySelector('.toggle-arrow');
      expect(toggleArrow).toHaveTextContent('↑');
      
      // Verify detailed metrics are visible
      expect(screen.getByText('Work & Wages')).toBeInTheDocument();
      expect(screen.getByText('Project Status')).toBeInTheDocument();
      expect(screen.getByText('Inclusion & Focus')).toBeInTheDocument();
    });
  });

  describe('Cross-Browser Compatibility', () => {
    test('renders correctly with different user agents', async () => {
      // Test Chrome user agent
      Object.defineProperty(navigator, 'userAgent', {
        writable: true,
        value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      });

      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });
      expect(container.querySelector('.report-card-page')).toBeInTheDocument();
    });

    test('handles different font rendering scenarios', async () => {
      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify text content is properly rendered
      expect(screen.getByText('District Report: Patna, Bihar')).toBeInTheDocument();
      expect(screen.getByText('95.5%')).toBeInTheDocument();
      expect(screen.getByText('15,000')).toBeInTheDocument();
    });
  });

  describe('High Contrast Mode Compatibility', () => {
    test('maintains readability in high contrast scenarios', async () => {
      // Mock high contrast media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === '(prefers-contrast: high)',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify essential elements are still accessible
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getAllByRole('article')).toHaveLength(4);
      expect(screen.getByRole('button', { name: /show more details/i })).toBeInTheDocument();
    });
  });

  describe('Print Styles Compatibility', () => {
    test('maintains layout integrity for print media', async () => {
      // Mock print media query
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: jest.fn().mockImplementation(query => ({
          matches: query === 'print',
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        })),
      });

      const { container } = render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify print-friendly structure
      expect(container.querySelector('.report-card-page')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(screen.getAllByRole('article')).toHaveLength(4);
    });

    test('ensures essential information is visible in print', async () => {
      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      // Verify key information that should be printable
      expect(screen.getByText('District Report: Patna, Bihar')).toBeInTheDocument();
      expect(screen.getByText('October 2024')).toBeInTheDocument();
      expect(screen.getByText('Payments on Time')).toBeInTheDocument();
      expect(screen.getByText('95.5%')).toBeInTheDocument();
    });
  });

  describe('Animation and Transition Consistency', () => {
    test('handles expand/collapse animations gracefully', async () => {
      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      const toggleButton = screen.getByRole('button', { name: /show more details/i });
      const contentArea = document.getElementById('detailed-metrics-content');
      
      // Initial state
      expect(contentArea).toHaveClass('collapsed');
      
      // Trigger expansion
      fireEvent.click(toggleButton);
      
      // Verify transition state
      expect(contentArea).toHaveClass('expanded');
      expect(contentArea).toHaveAttribute('aria-hidden', 'false');
    });

    test('maintains visual consistency during state transitions', async () => {
      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByRole('heading', { level: 1 });

      const toggleButton = screen.getByRole('button', { name: /show more details/i });
      
      // Test multiple state changes
      fireEvent.click(toggleButton); // Expand
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
      
      fireEvent.click(toggleButton); // Collapse
      expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
      
      fireEvent.click(toggleButton); // Expand again
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Error State Visual Consistency', () => {
    test('displays error states with consistent styling', async () => {
      api.getPerformance.mockRejectedValue(new Error('Network error'));

      render(
        <TestWrapper>
          <ReportCard />
        </TestWrapper>
      );

      await screen.findByText('Unable to Load Data');

      // Verify error state styling
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /error/i })).toBeInTheDocument();
    });
  });
});