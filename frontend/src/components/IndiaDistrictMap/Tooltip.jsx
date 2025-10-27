import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatNumber, formatPercentage } from '../../utils/formatters';

const Tooltip = ({ show, x, y, data }) => {
  if (!show || !data) return null;

  const style = {
    left: `${x + 20}px`,
    top: `${y - 80}px`,
  };

  return (
    <AnimatePresence>
      <motion.div
        className="map-tooltip"
        style={style}
        initial={{ opacity: 0, scale: 0.85, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.85, y: 10 }}
        transition={{
          type: 'spring',
          stiffness: 400,
          damping: 30,
          duration: 0.15
        }}
      >
        <div className="tooltip-header">
          <h3 className="tooltip-title">{data.districtName}</h3>
          {data.stateName && (
            <p className="tooltip-subtitle">{data.stateName}</p>
          )}
        </div>

        {data.hasData ? (
          <div className="tooltip-content">
            {data.paymentPercentage !== undefined && (
              <div className="tooltip-metric">
                <span className="tooltip-label">Payments on time:</span>
                <span className="tooltip-value tooltip-value-primary">
                  {formatPercentage(data.paymentPercentage)}
                </span>
              </div>
            )}
            
            {data.households !== undefined && (
              <div className="tooltip-metric">
                <span className="tooltip-label">Households served:</span>
                <span className="tooltip-value">
                  {formatNumber(data.households)}
                </span>
              </div>
            )}
            
            {data.averageDays !== undefined && (
              <div className="tooltip-metric">
                <span className="tooltip-label">Avg. days of work:</span>
                <span className="tooltip-value">
                  {data.averageDays ? data.averageDays.toFixed(1) : '0'}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="tooltip-content">
            <p className="tooltip-no-data">No recent data available</p>
          </div>
        )}

        <div className="tooltip-arrow"></div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Tooltip;
