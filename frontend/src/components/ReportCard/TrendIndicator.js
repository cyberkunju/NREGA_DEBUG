import React from 'react';
import './TrendIndicator.css';

/**
 * TrendIndicator Component
 * Displays trend direction with icon, color, and text label
 * 
 * @param {Object} props
 * @param {string} props.trend - Trend direction: 'improving', 'stable', or 'declining'
 */
const TrendIndicator = ({ trend }) => {
  const getTrendConfig = () => {
    switch (trend) {
      case 'improving':
        return {
          icon: '⬆️',
          label: 'Improving',
          color: '#4CAF50', // Green
          className: 'trend-improving'
        };
      case 'declining':
        return {
          icon: '⬇️',
          label: 'Declining',
          color: '#F44336', // Red
          className: 'trend-declining'
        };
      case 'stable':
      default:
        return {
          icon: '➡️',
          label: 'Stable',
          color: '#9E9E9E', // Gray
          className: 'trend-stable'
        };
    }
  };

  const config = getTrendConfig();

  return (
    <div className={`trend-indicator ${config.className}`}>
      <span className="trend-icon" role="img" aria-label={config.label}>
        {config.icon}
      </span>
      <span className="trend-label" style={{ color: config.color }}>
        {config.label}
      </span>
    </div>
  );
};

export default TrendIndicator;
