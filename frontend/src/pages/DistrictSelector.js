import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { getDistricts, getAllPerformance } from '../services/api';
import SearchBar from '../components/DistrictSelector/SearchBar';
import LocationDetector from '../components/DistrictSelector/LocationDetector';
import IndiaDistrictMap from '../components/IndiaDistrictMap';
import './DistrictSelector.css';

const DistrictSelector = () => {
  const navigate = useNavigate();
  const { actions } = useAppContext();
  const { setSelectedDistrict, setUserLocation } = actions;
  const [districts, setDistricts] = useState([]);
  const [districtPerformance, setDistrictPerformance] = useState({});
  const [loading, setLoading] = useState(true);
  const [mapLoading, setMapLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationStatus, setLocationStatus] = useState('detecting'); // detecting, failed, skipped
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    // Fetch district list
    fetchDistricts();
  }, []);

  const performanceLoadedRef = React.useRef(false);

  useEffect(() => {
    // Load performance data when map is shown (only once)
    if (showMap && districts.length > 0 && !performanceLoadedRef.current) {
      console.log(`Loading performance data for ${districts.length} districts...`);
      performanceLoadedRef.current = true;
      loadPerformanceData();
    } else {
      console.log('Skip loading performance:', { 
        showMap, 
        districtsCount: districts.length, 
        alreadyLoaded: performanceLoadedRef.current 
      });
    }
  }, [showMap, districts]);

  const fetchDistricts = async () => {
    try {
      setLoading(true);
      const data = await getDistricts();
      setDistricts(data.districts || []);
      setLoading(false);
      
      // Log cache status for debugging
      if (data.fromCache) {
        console.log('Districts loaded from cache', data.stale ? '(stale)' : '(fresh)');
      }
    } catch (err) {
      setError('Failed to load districts. Please try again.');
      setLoading(false);
    }
  };

  const loadPerformanceData = async () => {
    try {
      setMapLoading(true);
      console.log('🔄 Loading all district performance data in single request...');
      
      // Single API call instead of 736 individual calls
      const response = await getAllPerformance();
      
      console.log('[DistrictSelector] API Response:', {
        hasDistricts: !!response.districts,
        districtsCount: response.districts?.length || 0,
        hasData: !!response.data,
        dataCount: response.data?.length || 0
      });
      
      // Handle both possible response structures
      const districts = response.districts || response.data || [];
      
      if (districts.length === 0) {
        console.error('❌ No districts data received from API');
        setMapLoading(false);
        setError('No district data available. Please try again later.');
        return;
      }
      
      // Transform to map format (lowercase keys for case-insensitive matching)
      const performanceData = {};
      districts.forEach(district => {
        const key = district.district.toLowerCase();
        performanceData[key] = {
          district: district.district,
          state: district.state,
          currentMonth: {
            month: district.month,
            year: district.year,
            paymentPercentage: district.paymentPercentage,
            totalHouseholds: district.totalHouseholds,
            averageDays: district.averageDays,
          },
          trend: district.trend,
          lastUpdated: district.lastUpdated,
        };
      });
      
      console.log(`[DistrictSelector] Transformed ${Object.keys(performanceData).length} districts`);
      console.log(`[DistrictSelector] Sample keys:`, Object.keys(performanceData).slice(0, 10));
      console.log(`[DistrictSelector] Sample data:`, performanceData[Object.keys(performanceData)[0]]);
      
      setDistrictPerformance(performanceData);
      setMapLoading(false);
      console.log('✅ Performance data loaded and state updated');
      
      console.log(`✅ Loaded ${response.metadata?.totalDistricts || districts.length} districts instantly`);
      console.log(`📅 Data last synced: ${new Date(response.metadata?.lastSync).toLocaleString()}`);
    } catch (error) {
      console.error('❌ Error loading performance data:', error);
      performanceLoadedRef.current = false; // Allow retry
      setMapLoading(false);
      setError('Failed to load district performance data. Please refresh the page.');
    }
  };

  const handleLocationDetected = (district, coords) => {
    setSelectedDistrict(district);
    setUserLocation(coords);
    setLocationStatus('success');
  };

  const handleLocationError = (errorMessage) => {
    setLocationStatus('failed');
    // Show map as fallback after location fails
    setTimeout(() => {
      setShowMap(true);
    }, 2000);
  };

  const handleDistrictSelect = (district) => {
    setSelectedDistrict(district);
    // Navigate to report card
    navigate(`/district/${encodeURIComponent(district)}`);
  };

  const handleMapDistrictClick = (districtData) => {
    const districtName = districtData.name || districtData;
    setSelectedDistrict(districtName);
    // Navigate to report card
    navigate(`/district/${encodeURIComponent(districtName)}`);
  };

  const handleSkipLocation = () => {
    setLocationStatus('skipped');
    setShowMap(true);
  };

  // Show loading state while fetching districts
  if (loading) {
    return (
      <div className="district-selector">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading districts...</p>
        </div>
      </div>
    );
  }

  // Show error state if districts failed to load
  if (error) {
    return (
      <div className="district-selector">
        <div className="error-container">
          <p className="error-message">{error}</p>
          <button className="retry-button" onClick={fetchDistricts}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="district-selector">
      <header className="selector-header">
        <h1>MGNREGA Report Card</h1>
        <p className="subtitle">Find your district's performance report</p>
      </header>

      {/* GPS Location Detection (Priority 1) */}
      {locationStatus === 'detecting' && (
        <div className="location-section">
          <LocationDetector
            onLocationDetected={handleLocationDetected}
            onLocationError={handleLocationError}
          />
          <button className="skip-button" onClick={handleSkipLocation}>
            Skip and choose manually
          </button>
        </div>
      )}

      {/* Search Bar (Always visible after location detection) */}
      {locationStatus !== 'detecting' && (
        <div className="search-section">
          <h2>Search for Your District</h2>
          <SearchBar
            districts={districts}
            onDistrictSelect={handleDistrictSelect}
          />
        </div>
      )}

      {/* Map View (Fallback - Priority 2) */}
      {locationStatus !== 'detecting' && showMap && (
        <div className="map-section">
          <h2>Or Select from Map</h2>
          {mapLoading || Object.keys(districtPerformance).length === 0 ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading district performance data...</p>
            </div>
          ) : (
            <IndiaDistrictMap
              districtPerformance={districtPerformance}
              onDistrictClick={handleMapDistrictClick}
              loading={false}
            />
          )}
        </div>
      )}

      {/* Show map toggle if not already showing */}
      {locationStatus !== 'detecting' && !showMap && (
        <div className="map-toggle-section">
          <button className="show-map-button" onClick={() => setShowMap(true)}>
            📍 Show Map View
          </button>
        </div>
      )}
    </div>
  );
};

export default DistrictSelector;
