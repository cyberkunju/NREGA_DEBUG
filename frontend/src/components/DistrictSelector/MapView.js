import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

// Component to handle map view changes
const MapViewController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  
  return null;
};

const MapView = ({ onDistrictSelect }) => {
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // India center
  const [mapZoom, setMapZoom] = useState(5);
  const [districtData, setDistrictData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Load district boundary GeoJSON data
    loadDistrictBoundaries();
  }, []);

  const loadDistrictBoundaries = async () => {
    try {
      setLoading(true);
      
      // Note: Map view is currently simplified to show India's map.
      // Districts are accessible via the search bar.
      // In future, actual district boundary GeoJSON data can be loaded here.
      
      // For now, we show an empty feature collection
      // The search functionality provides access to all districts
      const mockDistrictData = {
        type: 'FeatureCollection',
        features: []
      };

      setDistrictData(mockDistrictData);
      setLoading(false);
    } catch (err) {
      setError('Failed to load map data');
      setLoading(false);
    }
  };

  const handleZoomIn = () => {
    // Zoom in on the map
    setMapZoom(prev => Math.min(prev + 1, 18));
  };

  const handleDistrictClick = (districtName) => {
    if (onDistrictSelect) {
      onDistrictSelect(districtName);
    }
    navigate(`/district/${encodeURIComponent(districtName)}`);
  };

  const onEachFeature = (feature, layer) => {
    if (feature.properties && feature.properties.name) {
      const districtName = feature.properties.name;
      
      // Add popup
      layer.bindPopup(`<strong>${districtName}</strong><br/>Click to view report card`);
      
      // Add click handler
      layer.on('click', () => {
        handleDistrictClick(districtName);
      });
      
      // Add hover effect
      layer.on('mouseover', function() {
        this.setStyle({
          fillColor: '#4CAF50',
          fillOpacity: 0.7
        });
      });
      
      layer.on('mouseout', function() {
        this.setStyle({
          fillColor: '#2196F3',
          fillOpacity: 0.5
        });
      });
    }
  };

  const pointToLayer = (feature, latlng) => {
    return L.circleMarker(latlng, {
      radius: 8,
      fillColor: '#2196F3',
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.6
    });
  };

  if (loading) {
    return (
      <div className="map-view loading">
        <div className="loading-spinner"></div>
        <p>Loading map...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="map-view error">
        <p>{error}</p>
        <button onClick={loadDistrictBoundaries}>Retry</button>
      </div>
    );
  }

  return (
    <div className="map-view">
      <div className="map-instructions">
        <p>🔍 Use the search bar above to find and select your district</p>
        <p>📍 Map shows India - all districts across India are available via search</p>
      </div>
      
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: '500px', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapViewController center={mapCenter} zoom={mapZoom} />
        
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {districtData && (
          <GeoJSON
            data={districtData}
            onEachFeature={onEachFeature}
            pointToLayer={pointToLayer}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default MapView;
