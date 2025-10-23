import React from 'react';
import './MetricCard.css';

/**
 * MetricCard Component
 * Displays a single performance metric with title, value, icon, and color coding
 * 
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {string|number} props.value - Metric value to display
 * @param {string} props.unit - Unit of measurement (optional)
 * @param {string} props.color - Background/border color based on performance
 * @param {string} props.icon - Emoji or icon to display
 */
const MetricCard = ({ title, value, unit = '', color, icon }) => {
  return (
    <div className="metric-card" style={{ borderColor: color }}>
      <div className="metric-card-header">
        <span className="metric-icon" role="img" aria-label={title}>
          {icon}
        </span>
        <h3 className="metric-title">{title}</h3>
      </div>
      
      <div className="metric-value-container">
        <div className="metric-value" style={{ color }}>
          {value}
          {unit && <span className="metric-unit">{unit}</span>}
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
