import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import MetricCard from '../MetricCard';

// Mock CSS imports
jest.mock('../MetricCard.css', () => ({}));

// Mock TrendIndicator component
jest.mock('../TrendIndicator', () => {
  return function MockTrendIndicator({ trend }) {
    return <div data-testid="trend-indicator" data-trend={trend}>Trend: {trend}</div>;
  };
});

describe('MetricCard Component', () => {
  test('renders basic metric card with value', () => {
    render(
      <MetricCard 
        title="Payment Timeliness" 
        value="95.5" 
        unit="%" 
        indicator="positive"
      />
    );
    
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Payment Timeliness');
    expect(screen.getByText('95.5')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
  });

  test('displays correct monochrome indicators', () => {
    const { rerender } = render(
      <MetricCard title="Test Metric" value="100" indicator="positive" />
    );
    expect(screen.getByRole('img', { name: /good performance/i })).toHaveTextContent('✅');

    rerender(<MetricCard title="Test Metric" value="50" indicator="warning" />);
    expect(screen.getByRole('img', { name: /needs attention/i })).toHaveTextContent('⚠️');

    rerender(<MetricCard title="Test Metric" value="20" indicator="negative" />);
    expect(screen.getByRole('img', { name: /poor performance/i })).toHaveTextContent('❌');
  });

  test('renders trend indicator when trend prop is provided', () => {
    render(
      <MetricCard 
        title="Performance Trend" 
        trend="improving"
        indicator="neutral"
      />
    );
    
    expect(screen.getByTestId('trend-indicator')).toBeInTheDocument();
    expect(screen.getByTestId('trend-indicator')).toHaveAttribute('data-trend', 'improving');
  });

  test('applies secondary size class when specified', () => {
    render(
      <MetricCard 
        title="Secondary Metric" 
        value="42" 
        size="secondary"
        indicator="neutral"
      />
    );
    
    const card = screen.getByRole('article');
    expect(card).toHaveClass('metric-card-secondary');
  });

  test('has proper accessibility attributes', () => {
    render(
      <MetricCard 
        title="Families Worked" 
        value="15000" 
        indicator="positive"
      />
    );
    
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('tabIndex', '0');
    expect(card).toHaveAttribute('aria-label');
    
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveAttribute('id', 'metric-title-families-worked');
  });

  test('creates comprehensive aria-label for value cards', () => {
    render(
      <MetricCard 
        title="Payment Timeliness" 
        value="95.5" 
        unit="%" 
        indicator="positive"
      />
    );
    
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('aria-label', 'Payment Timeliness: 95.5%. Good performance');
  });

  test('creates comprehensive aria-label for trend cards', () => {
    render(
      <MetricCard 
        title="Performance Trend" 
        trend="improving"
        indicator="neutral"
      />
    );
    
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('aria-label', 'Performance Trend: Performance is improving');
  });

  test('handles neutral indicator correctly', () => {
    render(
      <MetricCard 
        title="Neutral Metric" 
        value="100" 
        indicator="neutral"
      />
    );
    
    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('aria-label', 'Neutral Metric: 100');
  });

  test('falls back to legacy icon when no indicator provided', () => {
    render(
      <MetricCard 
        title="Legacy Metric" 
        value="100" 
        icon="📊"
      />
    );
    
    expect(screen.getByRole('img', { name: /metric indicator/i })).toHaveTextContent('📊');
  });

  test('handles missing unit gracefully', () => {
    render(
      <MetricCard 
        title="Count Metric" 
        value="1500" 
        indicator="positive"
      />
    );
    
    expect(screen.getByText('1500')).toBeInTheDocument();
    expect(screen.queryByText('%')).not.toBeInTheDocument();
  });

  test('includes screen reader content for values', () => {
    render(
      <MetricCard 
        title="Test Metric" 
        value="42" 
        unit="days" 
        indicator="neutral"
      />
    );
    
    expect(screen.getByText('Value:')).toHaveClass('sr-only');
    expect(screen.getByLabelText('Unit: days')).toBeInTheDocument();
  });
});