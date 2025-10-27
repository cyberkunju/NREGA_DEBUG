import React, { useRef, useEffect, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import * as turf from '@turf/turf';
import { getMapboxColorExpression, getDataStatistics } from '../../utils/colorScales';
import { enrichGeoJSONWithPerformance, getDistrictCentroid } from '../../utils/districtMapping';
import Legend from './Legend';
import Tooltip from './Tooltip';
import LoadingOverlay from './LoadingOverlay';
import './IndiaDistrictMap.css';

// Mapbox access token - configure in .env
mapboxgl.accessToken = process.env.REACT_APP_MAPBOX_TOKEN || 'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw';

/**
 * IndiaDistrictMap Component
 * Renders an interactive district-level choropleth map with Mapbox GL JS
 * 
 * @param {Object} districtPerformance - Performance data keyed by district
 * @param {string} metric - Metric to visualize (default: 'paymentPercentage')
 * @param {Function} onDistrictClick - Callback when district is clicked
 * @param {boolean} loading - Show loading overlay
 * @param {string} palette - Color palette to use
 */
const IndiaDistrictMap = ({ 
  districtPerformance = {},
  metric = 'paymentPercentage',
  onDistrictClick,
  loading = false,
  palette = 'custom'
}) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [tooltip, setTooltip] = useState({ show: false, x: 0, y: 0, data: null });
  const [dataStats, setDataStats] = useState(null);
  const hoveredDistrictId = useRef(null);
  const geoJsonData = useRef(null); // Store raw GeoJSON for re-enrichment

  // Initialize map on component mount
  useEffect(() => {
    if (map.current) return; // Already initialized

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [78.9629, 20.5937], // Center of India
      zoom: 4,
      minZoom: 3.5,
      maxZoom: 8,
      maxBounds: [[68, 6], [97, 37]], // Restrict to India bounds
      attributionControl: true
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    
    // Compact attribution
    map.current.addControl(
      new mapboxgl.AttributionControl({ compact: true }),
      'bottom-right'
    );

    // Handle map load
    map.current.on('load', () => {
      setMapLoaded(true);
      loadDistrictData();
    });

    // Cleanup on unmount
    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  // Update map data when districtPerformance changes
  useEffect(() => {
    if (!mapLoaded || !map.current || !geoJsonData.current) return;
    
    const perfKeys = Object.keys(districtPerformance).length;
    console.log(`[IndiaDistrictMap] districtPerformance updated: ${perfKeys} districts`);
    
    if (perfKeys === 0) {
      console.log('[IndiaDistrictMap] Waiting for performance data...');
      return;
    }
    
    updateMapWithPerformanceData();
  }, [districtPerformance, mapLoaded]);

  // Update existing map with new performance data
  const updateMapWithPerformanceData = () => {
    if (!map.current || !geoJsonData.current) return;

    console.log('[IndiaDistrictMap] Re-enriching GeoJSON with performance data...');
    
    // Re-enrich with new performance data
    const enrichedData = enrichGeoJSONWithPerformance(geoJsonData.current, districtPerformance);
    
    // Calculate new statistics
    const stats = getDataStatistics(enrichedData);
    setDataStats(stats);
    
    console.log(`[IndiaDistrictMap] Updated stats: ${stats.withData} districts have data`);
    
    // Update the map source with new data
    const source = map.current.getSource('districts');
    if (source) {
      source.setData(enrichedData);
    }
  };

  // Load district GeoJSON and enrich with performance data
  const loadDistrictData = useCallback(async () => {
    try {
      // Fetch district boundaries
      const response = await fetch('/india-districts.geojson');
      if (!response.ok) {
        throw new Error('Failed to load district data');
      }
      
      const geojson = await response.json();
      
      // Store raw GeoJSON for later re-enrichment
      geoJsonData.current = geojson;
      console.log('[IndiaDistrictMap] GeoJSON loaded:', geojson.features.length, 'districts');
      
      // Enrich with performance data (may be empty initially)
      const enrichedData = enrichGeoJSONWithPerformance(geojson, districtPerformance);
      
      // Calculate statistics
      const stats = getDataStatistics(enrichedData);
      setDataStats(stats);

      // Add source to map
      map.current.addSource('districts', {
        type: 'geojson',
        data: enrichedData,
        promoteId: 'dt_code' // Use district code as feature ID
      });

      // Calculate color scale
      const minValue = stats.minValue || 0;
      const maxValue = stats.maxValue || 100;
      const colorExpression = getMapboxColorExpression(minValue, maxValue, 'value', palette);

      // Add fill layer (choropleth)
      map.current.addLayer({
        id: 'district-fills',
        type: 'fill',
        source: 'districts',
        paint: {
          'fill-color': [
            'case',
            ['==', ['get', 'hasData'], true],
            colorExpression,
            '#bdbdbd' // Gray for no data
          ],
          'fill-opacity': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            0.9,
            0.7
          ]
        }
      });

      // Add border layer
      map.current.addLayer({
        id: 'district-borders',
        type: 'line',
        source: 'districts',
        paint: {
          'line-color': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            '#2c3e50',
            '#95a5a6'
          ],
          'line-width': [
            'case',
            ['boolean', ['feature-state', 'hover'], false],
            2,
            0.5
          ],
          'line-opacity': 0.8
        }
      });

      // Add centroid points for better interaction (optional for Point geometry)
      if (geojson.features[0]?.geometry?.type === 'Point') {
        map.current.addLayer({
          id: 'district-points',
          type: 'circle',
          source: 'districts',
          paint: {
            'circle-radius': [
              'interpolate',
              ['linear'],
              ['zoom'],
              3, 2,
              5, 4,
              7, 6
            ],
            'circle-color': '#ffffff',
            'circle-stroke-width': 2,
            'circle-stroke-color': [
              'case',
              ['==', ['get', 'hasData'], true],
              '#2c3e50',
              '#bdbdbd'
            ],
            'circle-opacity': [
              'case',
              ['boolean', ['feature-state', 'hover'], false],
              1,
              0.7
            ]
          }
        });
      }

      // Setup interactions
      setupInteractions();

      // Entrance animation
      animateEntrance();

    } catch (error) {
      console.error('Failed to load district data:', error);
    }
  }, []); // Only run once on map load

  // Setup hover and click interactions
  const setupInteractions = () => {
    // Mouse move handler
    map.current.on('mousemove', 'district-fills', (e) => {
      if (e.features.length > 0) {
        // Reset previous hover state
        if (hoveredDistrictId.current !== null) {
          map.current.setFeatureState(
            { source: 'districts', id: hoveredDistrictId.current },
            { hover: false }
          );
        }

        // Set new hover state
        const feature = e.features[0];
        hoveredDistrictId.current = feature.properties.dt_code;
        
        map.current.setFeatureState(
          { source: 'districts', id: hoveredDistrictId.current },
          { hover: true }
        );

        // Show tooltip
        const props = feature.properties;
        setTooltip({
          show: true,
          x: e.point.x,
          y: e.point.y,
          data: {
            districtName: props.districtName || props.name,
            stateName: props.stateName || props.state,
            hasData: props.hasData,
            paymentPercentage: props.paymentPercentage,
            households: props.households,
            averageDays: props.averageDays
          }
        });

        map.current.getCanvas().style.cursor = 'pointer';
      }
    });

    // Mouse leave handler
    map.current.on('mouseleave', 'district-fills', () => {
      if (hoveredDistrictId.current !== null) {
        map.current.setFeatureState(
          { source: 'districts', id: hoveredDistrictId.current },
          { hover: false }
        );
      }
      hoveredDistrictId.current = null;
      setTooltip({ show: false, x: 0, y: 0, data: null });
      map.current.getCanvas().style.cursor = '';
    });

    // Click handler
    map.current.on('click', 'district-fills', (e) => {
      if (e.features.length > 0) {
        const feature = e.features[0];
        const props = feature.properties;

        if (onDistrictClick) {
          onDistrictClick({
            name: props.districtName || props.name,
            state: props.stateName || props.state,
            data: props.performance ? JSON.parse(props.performance) : null
          });
        }

        // Optional: Zoom to district
        if (feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon') {
          const bbox = turf.bbox(feature);
          map.current.fitBounds(bbox, {
            padding: 100,
            duration: 1000
          });
        } else if (feature.geometry.type === 'Point') {
          const coords = feature.geometry.coordinates;
          map.current.flyTo({
            center: coords,
            zoom: 7,
            duration: 1000
          });
        }
      }
    });

    // Also setup interactions for points layer if it exists
    if (map.current.getLayer('district-points')) {
      map.current.on('mousemove', 'district-points', (e) => {
        if (e.features.length > 0) {
          map.current.getCanvas().style.cursor = 'pointer';
        }
      });

      map.current.on('mouseleave', 'district-points', () => {
        map.current.getCanvas().style.cursor = '';
      });
    }
  };

  // Smooth entrance animation
  const animateEntrance = () => {
    map.current.setPaintProperty('district-fills', 'fill-opacity', 0);
    
    setTimeout(() => {
      map.current.easeTo({
        duration: 1500,
        easing: (t) => t * (2 - t) // easeOutQuad
      });
      
      map.current.setPaintProperty('district-fills', 'fill-opacity', 0.7);
    }, 300);
  };

  // Update colors when data or palette changes
  useEffect(() => {
    const perfKeys = Object.keys(districtPerformance || {}).length;
    console.log('[MAP useEffect] Triggered with:', {
      mapLoaded,
      hasSource: map.current?.getSource('districts') !== undefined,
      perfDataKeys: perfKeys
    });
    
    if (!mapLoaded || !map.current || !map.current.getSource('districts')) {
      console.log('[MAP useEffect] Skipping - map not ready (will update when ready)');
      return;
    }

    // Only update if we have performance data
    if (perfKeys === 0) {
      console.log('[MAP useEffect] No performance data yet, will update when data loads');
      return;
    }

    // Update existing source with new performance data
    const updateMapData = async () => {
      try {
        console.log(`[MAP updateMapData] Updating map with ${perfKeys} districts`);
        const response = await fetch('/india-districts.geojson');
        if (!response.ok) {
          console.error('[MAP updateMapData] Failed to fetch GeoJSON');
          return;
        }
        
        const geojson = await response.json();
        console.log('[MAP updateMapData] Enriching GeoJSON with performance data...');
        const enrichedData = enrichGeoJSONWithPerformance(geojson, districtPerformance);
        const stats = getDataStatistics(enrichedData);
        
        // Update stats
        setDataStats(stats);
        
        // Update the source data
        const source = map.current.getSource('districts');
        if (source) {
          source.setData(enrichedData);
          
          // Update paint properties with new color scale
          const minValue = stats.minValue || 0;
          const maxValue = stats.maxValue || 100;
          const colorExpression = getMapboxColorExpression(minValue, maxValue, 'value', palette);
          
          map.current.setPaintProperty('district-fills', 'fill-color', [
            'case',
            ['==', ['get', 'hasData'], true],
            colorExpression,
            '#bdbdbd'
          ]);
          
          console.log(`Map updated with ${stats.withData} districts having data`);
        }
      } catch (error) {
        console.error('Failed to update map data:', error);
      }
    };

    updateMapData();
  }, [districtPerformance, palette, mapLoaded]);

  return (
    <div className="india-district-map-container">
      {loading && <LoadingOverlay message="Loading district data..." />}
      
      <div ref={mapContainer} className="map-container" />
      
      {mapLoaded && dataStats && (
        <>
          <Legend 
            minValue={dataStats.minValue}
            maxValue={dataStats.maxValue}
            title="Payment Performance"
            palette={palette}
          />
          
          <Tooltip 
            show={tooltip.show}
            x={tooltip.x}
            y={tooltip.y}
            data={tooltip.data}
          />

          {/* Optional: Stats overlay */}
          <div className="map-stats">
            <h4 className="map-stats-title">Data Coverage</h4>
            <div className="map-stats-item">
              <span className="map-stats-label">Total Districts:</span>
              <span className="map-stats-value">{dataStats.total}</span>
            </div>
            <div className="map-stats-item">
              <span className="map-stats-label">With Data:</span>
              <span className="map-stats-value">{dataStats.withData}</span>
            </div>
            <div className="map-stats-item">
              <span className="map-stats-label">Coverage:</span>
              <span className="map-stats-value">
                {dataStats.total > 0 
                  ? `${((dataStats.withData / dataStats.total) * 100).toFixed(1)}%`
                  : '0%'
                }
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default IndiaDistrictMap;
