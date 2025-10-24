import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DetailedMetricsSection from '../DetailedMetricsSection';

// Mock CSS imports
jest.mock('../DetailedMetricsSection.css', () => ({}));

// Mock MetricGroup component
jest.mock('../MetricGroup', () => {
  return function MockMetricGroup({ title, metrics, groupId }) {
    return (
      <div data-testid={`metric-group-${groupId}`}>
        <h3>{title}</h3>
        {metrics.map((metric, index) => (
          <div key={index}>{metric.label}: {metric.value}</div>
        ))}
      </div>
    );
  };
});



describe('DetailedMetricsSection Component', () => {
  const mockPerformanceDataWithDetails = {
    district: 'Patna',
    state: 'Bihar',
    currentMonth: {
      paymentPercentage: 95.5,
      totalHouseholds: 15000,
      averageDays: 12,
      averageDailyWage: 200,
      totalWagePayments: 5000000,
      wagePaymentDelay: 3,
      ongoingProjects: 25,
      completedProjects: 15,
      projectCompletionRate: 75,
      womenParticipation: 65,
      scStParticipation: 40,
      disabledParticipation: 5
    }
  };

  const mockPerformanceDataWithoutDetails = {
    district: 'Patna',
    state: 'Bihar',
    currentMonth: {
      paymentPercentage: 95.5,
      totalHouseholds: 15000,
      averageDays: 12
    }
  };

  test('renders toggle button with correct initial state', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    const toggleButton = screen.getByRole('button', { name: /show more details/i });
    expect(toggleButton).toBeInTheDocument();
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Show More Details')).toBeInTheDocument();
    expect(screen.getByText('↓')).toBeInTheDocument();
  });

  test('expands and collapses section when toggle button is clicked', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    const toggleButton = screen.getByRole('button');
    
    // Initially collapsed
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Show More Details')).toBeInTheDocument();
    
    // Click to expand
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Show Less')).toBeInTheDocument();
    expect(screen.getByText('↑')).toBeInTheDocument();
    
    // Click to collapse
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Show More Details')).toBeInTheDocument();
  });

  test('renders metric groups when data is available and expanded', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    const toggleButton = screen.getByRole('button');
    fireEvent.click(toggleButton);
    
    expect(screen.getByTestId('metric-group-work-wages')).toBeInTheDocument();
    expect(screen.getByTestId('metric-group-project-status')).toBeInTheDocument();
    expect(screen.getByTestId('metric-group-inclusion-focus')).toBeInTheDocument();
    
    expect(screen.getByText('Work & Wages')).toBeInTheDocument();
    expect(screen.getByText('Project Status')).toBeInTheDocument();
    expect(screen.getByText('Inclusion & Focus')).toBeInTheDocument();
  });

  test('shows metric groups with N/A values when no detailed data available', () => {
    // Create data with no detailed metrics
    const emptyData = {
      district: 'Patna',
      state: 'Bihar',
      currentMonth: {
        paymentPercentage: 95.5,
        totalHouseholds: 15000,
        averageDays: 12
        // No detailed metrics fields
      }
    };
    
    render(<DetailedMetricsSection performanceData={emptyData} />);
    
    const toggleButton = screen.getByRole('button');
    fireEvent.click(toggleButton);
    
    // Verify metric groups are rendered with N/A values
    expect(screen.getByTestId('metric-group-work-wages')).toBeInTheDocument();
    expect(screen.getByTestId('metric-group-project-status')).toBeInTheDocument();
    expect(screen.getByTestId('metric-group-inclusion-focus')).toBeInTheDocument();
    
    // Check that values show as N/A (using text content matcher)
    const naElements = screen.getAllByText((content, element) => {
      return element && element.textContent && element.textContent.includes('N/A');
    });
    expect(naElements.length).toBeGreaterThan(0);
  });

  test('works in controlled mode with external state', () => {
    const mockOnToggle = jest.fn();
    
    render(
      <DetailedMetricsSection 
        performanceData={mockPerformanceDataWithDetails}
        isExpanded={true}
        onToggle={mockOnToggle}
      />
    );
    
    const toggleButton = screen.getByRole('button');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Show Less')).toBeInTheDocument();
    
    fireEvent.click(toggleButton);
    expect(mockOnToggle).toHaveBeenCalledTimes(1);
  });

  test('has proper accessibility attributes', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    // Check region role and labeling
    expect(screen.getByRole('region')).toHaveAttribute('aria-labelledby', 'detailed-metrics-heading');
    
    // Check toggle button attributes
    const toggleButton = screen.getByRole('button');
    expect(toggleButton).toHaveAttribute('aria-controls', 'detailed-metrics-content');
    expect(toggleButton).toHaveAttribute('aria-describedby', 'toggle-description');
    
    // Check content area attributes by ID since it's hidden from screen readers
    const content = document.getElementById('detailed-metrics-content');
    expect(content).toHaveAttribute('id', 'detailed-metrics-content');
    expect(content).toHaveAttribute('aria-labelledby', 'detailed-metrics-heading');
    expect(content).toHaveAttribute('aria-hidden', 'true');
  });

  test('updates aria-hidden attribute based on expansion state', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    const content = document.getElementById('detailed-metrics-content');
    const toggleButton = screen.getByRole('button');
    
    // Initially collapsed
    expect(content).toHaveAttribute('aria-hidden', 'true');
    
    // Expand
    fireEvent.click(toggleButton);
    expect(content).toHaveAttribute('aria-hidden', 'false');
  });

  test('applies correct CSS classes based on expansion state', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    const content = document.getElementById('detailed-metrics-content');
    const toggleButton = screen.getByRole('button');
    
    // Initially collapsed
    expect(content).toHaveClass('detailed-metrics-content', 'collapsed');
    
    // Expand
    fireEvent.click(toggleButton);
    expect(content).toHaveClass('detailed-metrics-content', 'expanded');
  });

  test('processes performance data correctly', () => {
    render(<DetailedMetricsSection performanceData={mockPerformanceDataWithDetails} />);
    
    // Component should render without errors when given valid data
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.getByRole('region')).toBeInTheDocument();
  });
});