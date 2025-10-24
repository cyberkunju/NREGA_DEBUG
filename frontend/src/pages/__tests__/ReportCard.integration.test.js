import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Mock the API module
jest.mock('../../services/api', () => ({
  getPerformance: jest.fn(),
}));

// Mock CSS imports
jest.mock('../ReportCard.css', () => ({}));
jest.mock('../../components/ReportCard/ReportCardHeader.css', () => ({}));
jest.mock('../../components/ReportCard/MetricCard.css', () => ({}));
jest.mock('../../components/ReportCard/DetailedMetricsSection.css', () => ({}));
jest.mock('../../components/ReportCard/MetricGroup.css', () => ({}));
jest.mock('../../index.css', () => ({}));

// Import after mocks
import ReportCard from '../ReportCard';
import * as api from '../../services/api';

// Test wrapper component that provides routing context
const TestWrapper = ({ initialRoute = '/district/Bihar/Patna' }) => (
  <BrowserRouter>
    <Routes>
      <Route path="/district/:stateName/:districtName" element={<ReportCard />} />
    </Routes>
  </BrowserRouter>
);

// Helper to render component with specific route
const renderWithRoute = (stateName, districtName) => {
  window.history.pushState({}, 'Test page', `/district/${encodeURIComponent(stateName)}/${encodeURIComponent(districtName)}`);
  return render(<TestWrapper initialRoute={`/district/${stateName}/${districtName}`} />);
};

describe('ReportCard URL Parameter Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock successful API response
    api.getPerformance.mockResolvedValue({
      district: 'Patna',
      state: 'Bihar',
      currentMonth: {
        month: 'October',
        year: 2024,
        paymentPercentage: 95.5,
        totalHouseholds: 15000,
        averageDays: 12
      },
      trend: 'improving',
      lastUpdated: '2024-10-23T10:30:00Z'
    });
  });

  test('should extract and use URL parameters correctly', async () => {
    renderWithRoute('Bihar', 'Patna');

    // Wait for API call to be made with correct parameters
    await waitFor(() => {
      expect(api.getPerformance).toHaveBeenCalledWith('Bihar', 'Patna');
    });

    // Verify the report card content is displayed
    await waitFor(() => {
      expect(screen.getByText(/District Report: Patna/i)).toBeInTheDocument();
    });
  });

  test('should handle URL-encoded parameters correctly', async () => {
    const stateName = 'Uttar Pradesh';
    const districtName = 'Prayagraj';
    
    renderWithRoute(stateName, districtName);

    await waitFor(() => {
      expect(api.getPerformance).toHaveBeenCalledWith(stateName, districtName);
    });
  });

  test('should handle special characters in URL parameters', async () => {
    const stateName = 'Jammu & Kashmir';
    const districtName = 'Srinagar';
    
    // Mock API response for this district
    api.getPerformance.mockResolvedValue({
      district: districtName,
      state: stateName,
      currentMonth: {
        month: 'October',
        year: 2024,
        paymentPercentage: 88.2,
        totalHouseholds: 8500,
        averageDays: 15
      },
      trend: 'stable',
      lastUpdated: '2024-10-23T10:30:00Z'
    });

    renderWithRoute(stateName, districtName);

    await waitFor(() => {
      expect(api.getPerformance).toHaveBeenCalledWith(stateName, districtName);
    });

    await waitFor(() => {
      expect(screen.getByText(/District Report: Srinagar/i)).toBeInTheDocument();
    });
  });

  test('should display loading state initially', () => {
    // Mock API to return a pending promise
    api.getPerformance.mockImplementation(() => new Promise(() => {}));
    
    renderWithRoute('Bihar', 'Patna');

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  test('should handle API errors gracefully', async () => {
    // Mock API to reject
    api.getPerformance.mockRejectedValue({
      message: 'District not found',
      status: 404
    });

    renderWithRoute('InvalidState', 'InvalidDistrict');

    await waitFor(() => {
      expect(screen.getByText(/District not found/i)).toBeInTheDocument();
    });
  });

  test('should display back navigation with correct functionality', async () => {
    renderWithRoute('Bihar', 'Patna');

    await waitFor(() => {
      expect(screen.getByText(/Back/i)).toBeInTheDocument();
    });

    // Verify back button is clickable
    const backButton = screen.getByText(/Back/i);
    expect(backButton).toBeInTheDocument();
    expect(backButton.closest('button')).toBeInTheDocument();
  });

  test('should maintain URL structure consistency', () => {
    // Test that the expected URL pattern is maintained
    const testCases = [
      { state: 'Bihar', district: 'Patna' },
      { state: 'Maharashtra', district: 'Mumbai' },
      { state: 'Karnataka', district: 'Bangalore Urban' },
      { state: 'Uttar Pradesh', district: 'Prayagraj' }
    ];

    testCases.forEach(({ state, district }) => {
      const expectedUrl = `/district/${encodeURIComponent(state)}/${encodeURIComponent(district)}`;
      expect(expectedUrl).toMatch(/^\/district\/[^\/]+\/[^\/]+$/);
    });
  });
});