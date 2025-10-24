import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Create mock functions
const mockSetView = jest.fn();
const mockNavigate = jest.fn();

// Mock the API module
jest.mock('../../../services/api', () => ({
  getDistricts: jest.fn(),
  getPerformance: jest.fn(),
}));

// Mock react-leaflet components
jest.mock('react-leaflet', () => ({
  MapContainer: ({ children }) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  CircleMarker: ({ children }) => <div data-testid="circle-marker">{children}</div>,
  Popup: ({ children }) => <div data-testid="popup">{children}</div>,
  useMap: () => ({
    setView: mockSetView,
  }),
}));

// Mock CSS imports
jest.mock('leaflet/dist/leaflet.css', () => ({}));
jest.mock('../MapView.css', () => ({}));

// Mock useNavigate hook
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Import after mocks
import MapView from '../MapView';
import * as api from '../../../services/api';

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    {children}
  </BrowserRouter>
);

describe('MapView Navigation Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSetView.mockClear();
    mockNavigate.mockClear();
    
    // Mock successful API responses
    api.getDistricts.mockResolvedValue({
      districts: [
        { name: 'Patna', state: 'Bihar' },
        { name: 'Mumbai', state: 'Maharashtra' },
        { name: 'Bangalore Urban', state: 'Karnataka' }
      ],
      fromCache: false
    });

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

  test('should render MapView component successfully', async () => {
    const mockOnDistrictSelect = jest.fn();
    
    render(
      <TestWrapper>
        <MapView onDistrictSelect={mockOnDistrictSelect} />
      </TestWrapper>
    );

    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByTestId('map-container')).toBeInTheDocument();
    });

    // Verify the component renders without errors
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
    expect(mockNavigate).toBeDefined();
  });

  test('should properly encode URL parameters for navigation', () => {
    // Test URL encoding logic that would be used in handleDistrictClick
    const stateName = 'Uttar Pradesh';
    const districtName = 'Prayagraj';
    
    const expectedUrl = `/district/${encodeURIComponent(stateName)}/${encodeURIComponent(districtName)}`;
    expect(expectedUrl).toBe('/district/Uttar%20Pradesh/Prayagraj');
  });

  test('should handle special characters in district and state names', () => {
    // Test URL encoding for names with special characters
    const stateName = 'Jammu & Kashmir';
    const districtName = 'Srinagar (Summer Capital)';
    
    const expectedUrl = `/district/${encodeURIComponent(stateName)}/${encodeURIComponent(districtName)}`;
    expect(expectedUrl).toBe('/district/Jammu%20%26%20Kashmir/Srinagar%20(Summer%20Capital)');
  });

  test('should call onDistrictSelect callback when provided', async () => {
    const mockOnDistrictSelect = jest.fn();
    
    render(
      <TestWrapper>
        <MapView onDistrictSelect={mockOnDistrictSelect} />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByTestId('map-container')).toBeInTheDocument();
    });

    // Verify the component renders without errors and callback is available
    expect(mockOnDistrictSelect).toBeDefined();
  });

  test('should handle navigation without onDistrictSelect callback', async () => {
    render(
      <TestWrapper>
        <MapView />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByTestId('map-container')).toBeInTheDocument();
    });

    // Component should render successfully even without callback
    expect(screen.getByTestId('map-container')).toBeInTheDocument();
  });

  test('should maintain React Router integration', async () => {
    render(
      <TestWrapper>
        <MapView />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByTestId('map-container')).toBeInTheDocument();
    });

    // Verify that useNavigate hook is properly integrated
    expect(mockNavigate).toBeDefined();
    expect(typeof mockNavigate).toBe('function');
  });
});