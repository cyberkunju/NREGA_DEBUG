import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useAppContext } from '../context/AppContext';
import { getDistricts } from '../services/api';
import SearchBar from '../components/DistrictSelector/SearchBar';
import LocationDetector from '../components/DistrictSelector/LocationDetector';
import './DistrictSelector.css';

// Lazy load MapView component for code splitting
const MapView = lazy(() => import('../components/DistrictSelector/MapView'));

const DistrictSelector = () => {
  const { actions } = useAppContext();
  const { setSelectedDistrict, setUserLocation } = actions;
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationStatus, setLocationStatus] = useState('detecting'); // detecting, failed, skipped
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    // Fetch district list
    fetchDistricts();
  }, []);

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
          <Suspense fallback={
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading map...</p>
            </div>
          }>
            <MapView onDistrictSelect={handleDistrictSelect} />
          </Suspense>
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
