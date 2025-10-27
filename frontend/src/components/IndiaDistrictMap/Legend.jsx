import React, { useRef, useEffect } from 'react';
import { getLegendStops } from '../../utils/colorScales';

const Legend = ({ minValue, maxValue, title = 'Payment Performance', palette = 'custom' }) => {
  const canvasRef = useRef(null);
  const width = 280;
  const height = 20;

  // Render gradient on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    // Get legend stops
    const stops = getLegendStops(minValue, maxValue, palette, 50);

    // Create gradient
    const gradient = context.createLinearGradient(0, 0, width, 0);
    
    stops.forEach((stop, index) => {
      const position = index / (stops.length - 1);
      gradient.addColorStop(position, stop.color);
    });

    // Fill canvas with gradient
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

  }, [minValue, maxValue, palette]);

  // Format display values
  const formatDisplayValue = (value) => {
    if (value === null || value === undefined || isNaN(value)) {
      return 'N/A';
    }
    if (value >= 95) return `${value.toFixed(0)}% (Excellent)`;
    if (value >= 85) return `${value.toFixed(0)}% (Good)`;
    if (value >= 75) return `${value.toFixed(0)}% (Average)`;
    if (value >= 60) return `${value.toFixed(0)}% (Below Avg)`;
    return `${value.toFixed(0)}% (Poor)`;
  };

  return (
    <div className="map-legend">
      <h4 className="legend-title">{title}</h4>
      <p className="legend-subtitle">15-day wage payment compliance</p>
      
      <div className="legend-gradient-container">
        <canvas 
          ref={canvasRef} 
          width={width} 
          height={height}
          className="legend-gradient-canvas"
        />
      </div>
      
      <div className="legend-labels">
        <span className="legend-label-min">{formatDisplayValue(minValue)}</span>
        <span className="legend-label-max">{formatDisplayValue(maxValue)}</span>
      </div>

      <div className="legend-info">
        <div className="legend-info-item">
          <span className="legend-dot" style={{ backgroundColor: '#bdbdbd' }}></span>
          <span className="legend-info-text">No data available</span>
        </div>
      </div>
    </div>
  );
};

export default Legend;
