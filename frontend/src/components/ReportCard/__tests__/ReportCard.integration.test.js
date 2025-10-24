import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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
const TestWrapper = ({ children, initialRoute = '/district/Bihar/Patna' }) => (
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

describe('ReportCard Integration Tests', () => {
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

  test('renders complete enhanced ReportCard with all components', async () => {
    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('District Report: Patna, Bihar');
    });

    // Verify ReportCardHeader is rendered
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /go back to district selector/i })).toBeInTheDocument();

    // Verify primary metrics are rendered with enhanced MetricCard components
    expect(screen.getByText('Payments on Time')).toBeInTheDocument();
    expect(screen.getByText('Families Who Got Work')).toBeInTheDocument();
    expect(screen.getByText('Average Days of Work')).toBeInTheDocument();
    expect(screen.getByText('Performance Trend')).toBeInTheDocument();

    // Verify monochrome indicators are used
    expect(screen.getByRole('img', { name: /good performance/i })).toHaveTextContent('✅');

    // Verify DetailedMetricsSection is rendered
    expect(screen.getByRole('button', { name: /show more details/i })).toBeInTheDocument();
  });

  test('integrates navigation from MapView to enhanced ReportCard', async () => {
    // Simulate navigation with URL parameters
    mockUseParams.mockReturnValue({
      stateName: 'Uttar Pradesh',
      districtName: 'Prayagraj'
    });

    const updatedData = {
      ...mockPerformanceData,
      district: 'Prayagraj',
      state: 'Uttar Pradesh'
    };
    api.getPerformance.mockResolvedValue(updatedData);

    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    // Wait for data to load with new parameters
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('District Report: Prayagraj, Uttar Pradesh');
    });

    // Verify API was called with correct parameters
    expect(api.getPerformance).toHaveBeenCalledWith('Uttar Pradesh', 'Prayagraj');
  });

  test('handles URL parameters with special characters correctly', async () => {
    // Test with URL-encoded parameters
    mockUseParams.mockReturnValue({
      stateName: 'Jammu & Kashmir',
      districtName: 'Srinagar (Summer Capital)'
    });

    const specialData = {
      ...mockPerformanceData,
      district: 'Srinagar (Summer Capital)',
      state: 'Jammu & Kashmir'
    };
    api.getPerformance.mockResolvedValue(specialData);

    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'District Report: Srinagar (Summer Capital), Jammu & Kashmir'
      );
    });

    expect(api.getPerformance).toHaveBeenCalledWith('Jammu & Kashmir', 'Srinagar (Summer Capital)');
  });

  test('integrates API data with enhanced components correctly', async () => {
    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('95.5%')).toBeInTheDocument();
    });

    // Verify primary metrics display correct data
    expect(screen.getByText('15,000')).toBeInTheDocument(); // Formatted households
    expect(screen.getByText('12')).toBeInTheDocument(); // Average days

    // Expand detailed metrics to test integration
    const toggleButton = screen.getByRole('button', { name: /show more details/i });
    fireEvent.click(toggleButton);

    await waitFor(() => {
      expect(screen.getByText('Work & Wages')).toBeInTheDocument();
    });

    // Verify detailed metrics are processed and displayed
    expect(screen.getByText('₹200')).toBeInTheDocument(); // Average daily wage
    expect(screen.getByText('₹50,00,000')).toBeInTheDocument(); // Total wage payments
    expect(screen.getByText('25')).toBeInTheDocument(); // Ongoing projects
    expect(screen.getByText('65.0%')).toBeInTheDocument(); // Women participation
  });

  test('maintains responsive behavior across different screen sizes', async () => {
    // Test mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 667,
    });

    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    // Verify components render correctly on mobile
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4); // 4 metric cards

    // Test tablet viewport
    Object.defineProperty(window, 'innerWidth', {
      value: 768,
    });

    // Trigger resize event
    fireEvent(window, new Event('resize'));

    // Components should still be rendered correctly
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });

  test('handles API errors gracefully with enhanced error states', async () => {
    api.getPerformance.mockRejectedValue(new Error('Network error'));

    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Unable to Load Data')).toBeInTheDocument();
    });

    // Verify enhanced error state styling is applied
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  test('maintains backward compatibility with existing URL structure', async () => {
    // Test with the exact URL structure used in the existing application
    mockUseParams.mockReturnValue({
      stateName: 'Bihar',
      districtName: 'Patna'
    });

    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(api.getPerformance).toHaveBeenCalledWith('Bihar', 'Patna');
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('District Report: Patna, Bihar');
    });
  });

  test('integrates enhanced components with existing data flow', async () => {
    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Performance Trend')).toBeInTheDocument();
    });

    // Verify TrendIndicator integration with monochrome design
    expect(screen.getByRole('img', { name: /trend direction: improving/i })).toHaveTextContent('↑');

    // Test DetailedMetricsSection expand/collapse functionality
    const toggleButton = screen.getByRole('button', { name: /show more details/i });
    
    // Initially collapsed
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    
    // Expand
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Show Less')).toBeInTheDocument();

    // Verify metric groups are rendered
    expect(screen.getByText('Work & Wages')).toBeInTheDocument();
    expect(screen.getByText('Project Status')).toBeInTheDocument();
    expect(screen.getByText('Inclusion & Focus')).toBeInTheDocument();
  });

  test('preserves accessibility features in enhanced design', async () => {
    render(
      <TestWrapper>
        <ReportCard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByRole('banner')).toBeInTheDocument();
    });

    // Verify enhanced accessibility attributes
    expect(screen.getByRole('banner')).toBeInTheDocument();
    
    // Check metric cards have proper accessibility
    const metricCards = screen.getAllByRole('article');
    metricCards.forEach(card => {
      expect(card).toHaveAttribute('aria-label');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    // Verify DetailedMetricsSection accessibility
    const detailsButton = screen.getByRole('button', { name: /show more details/i });
    expect(detailsButton).toHaveAttribute('aria-controls');
    expect(detailsButton).toHaveAttribute('aria-describedby');
  });
});