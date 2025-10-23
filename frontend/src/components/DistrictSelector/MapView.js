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
      
      // For now, we'll create a simplified GeoJSON with district centroids
      // In production, you would load actual boundary data from a file or API
      const mockDistrictData = {
        type: 'FeatureCollection',
        features: [
          // Sample districts with approximate coordinates
          { type: 'Feature', properties: { name: 'Agra', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [78.0081, 27.1767] } },
          { type: 'Feature', properties: { name: 'Aligarh', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [78.0880, 27.8974] } },
          { type: 'Feature', properties: { name: 'Allahabad', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [81.8463, 25.4358] } },
          { type: 'Feature', properties: { name: 'Ambedkar Nagar', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [82.4042, 26.4059] } },
          { type: 'Feature', properties: { name: 'Amethi', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [81.8129, 26.1594] } },
          { type: 'Feature', properties: { name: 'Amroha', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [78.4675, 28.9034] } },
          { type: 'Feature', properties: { name: 'Auraiya', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [79.5130, 26.4648] } },
          { type: 'Feature', properties: { name: 'Azamgarh', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [83.1840, 26.0685] } },
          { type: 'Feature', properties: { name: 'Baghpat', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [77.2167, 28.9500] } },
          { type: 'Feature', properties: { name: 'Bahraich', state: 'Uttar Pradesh' }, geometry: { type: 'Point', coordinates: [81.5947, 27.5742] } },
        ]
      };

      setDistrictData(mockDistrictData);
      setLoading(false);
    } catch (err) {
      setError('Failed to load map data');
      setLoading(false);
    }
  };

  const handleStateClick = () => {
    // Zoom to Uttar Pradesh
    setMapCenter([26.8467, 80.9462]);
    setMapZoom(7);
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
        <p>📍 Click on a district marker to view its report card</p>
        {mapZoom < 7 && (
          <button className="zoom-up-button" onClick={handleStateClick}>
            Zoom to Uttar Pradesh
          </button>
        )}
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
