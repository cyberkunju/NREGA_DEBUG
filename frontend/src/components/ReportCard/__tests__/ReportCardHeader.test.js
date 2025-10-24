import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReportCardHeader from '../ReportCardHeader';

// Mock CSS imports
jest.mock('../ReportCardHeader.css', () => ({}));

describe('ReportCardHeader Component', () => {
  const defaultProps = {
    districtName: 'Patna',
    stateName: 'Bihar',
    month: 'October',
    year: 2024,
    lastUpdated: '2024-10-23T10:30:00Z',
    onBackClick: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders district name and state correctly', () => {
    render(<ReportCardHeader {...defaultProps} />);
    
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('District Report: Patna, Bihar');
  });

  test('renders report period correctly', () => {
    render(<ReportCardHeader {...defaultProps} />);
    
    expect(screen.getByText('October 2024')).toBeInTheDocument();
  });

  test('calls onBackClick when back button is clicked', () => {
    const mockOnBackClick = jest.fn();
    render(<ReportCardHeader {...defaultProps} onBackClick={mockOnBackClick} />);
    
    const backButton = screen.getByRole('button', { name: /go back to district selector/i });
    fireEvent.click(backButton);
    
    expect(mockOnBackClick).toHaveBeenCalledTimes(1);
  });

  test('has proper accessibility attributes', () => {
    render(<ReportCardHeader {...defaultProps} />);
    
    // Check banner role
    expect(screen.getByRole('banner')).toBeInTheDocument();
    
    // Check navigation aria-label
    expect(screen.getByRole('navigation')).toHaveAttribute('aria-label', 'Breadcrumb navigation');
    
    // Check back button accessibility
    const backButton = screen.getByRole('button');
    expect(backButton).toHaveAttribute('aria-label', 'Go back to district selector');
    expect(backButton).toHaveAttribute('type', 'button');
  });

  test('renders without lastUpdated prop', () => {
    const propsWithoutLastUpdated = { ...defaultProps };
    delete propsWithoutLastUpdated.lastUpdated;
    
    render(<ReportCardHeader {...propsWithoutLastUpdated} />);
    
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('District Report: Patna, Bihar');
    expect(screen.getByText('October 2024')).toBeInTheDocument();
  });

  test('handles special characters in district and state names', () => {
    const specialProps = {
      ...defaultProps,
      districtName: 'Prayagraj (Allahabad)',
      stateName: 'Uttar Pradesh'
    };
    
    render(<ReportCardHeader {...specialProps} />);
    
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'District Report: Prayagraj (Allahabad), Uttar Pradesh'
    );
  });

  test('has proper heading structure for screen readers', () => {
    render(<ReportCardHeader {...defaultProps} />);
    
    const mainHeading = screen.getByRole('heading', { level: 1 });
    expect(mainHeading).toHaveAttribute('id', 'main-heading');
  });

  test('includes screen reader only content for data context', () => {
    render(<ReportCardHeader {...defaultProps} />);
    
    // Check for screen reader only label
    expect(screen.getByText('Report period and data information')).toHaveClass('sr-only');
  });
});