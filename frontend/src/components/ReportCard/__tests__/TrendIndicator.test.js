import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import TrendIndicator from '../TrendIndicator';

// Mock CSS imports
jest.mock('../TrendIndicator.css', () => ({}));

describe('TrendIndicator Component', () => {
  test('renders improving trend with correct monochrome arrow', () => {
    render(<TrendIndicator trend="improving" />);
    
    expect(screen.getByRole('img', { name: /trend direction: improving/i })).toHaveTextContent('↑');
    expect(screen.getByText('Improving')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('trend-improving');
  });

  test('renders declining trend with correct monochrome arrow', () => {
    render(<TrendIndicator trend="declining" />);
    
    expect(screen.getByRole('img', { name: /trend direction: declining/i })).toHaveTextContent('↓');
    expect(screen.getByText('Declining')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('trend-declining');
  });

  test('renders stable trend with correct monochrome arrow', () => {
    render(<TrendIndicator trend="stable" />);
    
    expect(screen.getByRole('img', { name: /trend direction: stable/i })).toHaveTextContent('→');
    expect(screen.getByText('Stable')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('trend-stable');
  });

  test('defaults to stable trend for invalid values', () => {
    render(<TrendIndicator trend="invalid" />);
    
    expect(screen.getByRole('img', { name: /trend direction: stable/i })).toHaveTextContent('→');
    expect(screen.getByText('Stable')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('trend-stable');
  });

  test('defaults to stable trend when no trend provided', () => {
    render(<TrendIndicator />);
    
    expect(screen.getByRole('img', { name: /trend direction: stable/i })).toHaveTextContent('→');
    expect(screen.getByText('Stable')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveClass('trend-stable');
  });

  test('has proper accessibility attributes', () => {
    render(<TrendIndicator trend="improving" />);
    
    const container = screen.getByRole('status');
    expect(container).toHaveAttribute('aria-label', 'Performance trend is improving compared to previous period');
    expect(container).toHaveAttribute('aria-live', 'polite');
    
    const icon = screen.getByRole('img');
    expect(icon).toHaveAttribute('aria-label', 'Trend direction: Improving');
    expect(icon).toHaveAttribute('aria-hidden', 'false');
  });

  test('includes screen reader description', () => {
    render(<TrendIndicator trend="declining" />);
    
    expect(screen.getByText('Performance trend is declining compared to previous period')).toHaveClass('sr-only');
  });

  test('has correct CSS classes for each trend type', () => {
    const { rerender } = render(<TrendIndicator trend="improving" />);
    expect(screen.getByRole('status')).toHaveClass('trend-indicator', 'trend-improving');

    rerender(<TrendIndicator trend="declining" />);
    expect(screen.getByRole('status')).toHaveClass('trend-indicator', 'trend-declining');

    rerender(<TrendIndicator trend="stable" />);
    expect(screen.getByRole('status')).toHaveClass('trend-indicator', 'trend-stable');
  });

  test('trend label is hidden from screen readers', () => {
    render(<TrendIndicator trend="improving" />);
    
    const trendLabel = screen.getByText('Improving');
    expect(trendLabel).toHaveAttribute('aria-hidden', 'true');
  });
});