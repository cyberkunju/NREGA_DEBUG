import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPerformance } from '../services/api';
import { MetricCard, TrendIndicator } from '../components/ReportCard';
import { 
  formatNumber, 
  formatDate, 
  formatPercentage,
  getColorForPercentage, 
  isDataOutdated 
} from '../utils/formatters';
import './ReportCard.css';

const ReportCard = () => {
  const { districtName } = useParams();
  const navigate = useNavigate();
  
  const [performanceData, setPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPerformanceData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const data = await getPerformance(districtName);
        setPerformanceData(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    if (districtName) {
      fetchPerformanceData();
    }
  }, [districtName]);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    window.location.reload();
  };

  const handleBackToSelector = () => {
    navigate('/');
  };

  // Loading state
  if (loading) {
    return (
      <div className="report-card-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading performance data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="report-card-page">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2 className="error-title">Unable to Load Data</h2>
          <p className="error-message">
            {error.message || 'An error occurred while fetching performance data.'}
          </p>
          {error.suggestions && error.suggestions.length > 0 && (
            <div className="error-suggestions">
              <p>Did you mean:</p>
              <ul>
                {error.suggestions.map((suggestion, index) => (
                  <li key={index}>
                    <button 
                      className="suggestion-button"
                      onClick={() => navigate(`/district/${suggestion}`)}
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="error-actions">
            <button className="retry-button" onClick={handleRetry}>
              Try Again
            </button>
            <button className="back-button" onClick={handleBackToSelector}>
              Back to District Selector
            </button>
          </div>
        </div>
      </div>
    );
  }

  // No data state
  if (!performanceData || !performanceData.currentMonth) {
    return (
      <div className="report-card-page">
        <div className="error-container">
          <div className="error-icon">📊</div>
          <h2 className="error-title">No Data Available</h2>
          <p className="error-message">
            No performance data is available for {districtName} yet.
          </p>
          <button className="back-button" onClick={handleBackToSelector}>
            Back to District Selector
          </button>
        </div>
      </div>
    );
  }

  const { currentMonth, trend, lastUpdated } = performanceData;
  const isOutdated = isDataOutdated(lastUpdated);
  const paymentColor = getColorForPercentage(currentMonth.paymentPercentage);

  return (
    <div className="report-card-page">
      <div className="report-card-container">
        {/* Header */}
        <div className="report-card-header">
          <button className="back-link" onClick={handleBackToSelector}>
            ← Back
          </button>
          <h1 className="district-name">{performanceData.district}</h1>
          <p className="report-period">
            {currentMonth.month} {currentMonth.year}
          </p>
        </div>

        {/* Outdated data warning */}
        {isOutdated && (
          <div className="warning-banner">
            <span className="warning-icon">⚠️</span>
            <span className="warning-text">
              This data may be outdated. Last updated: {formatDate(lastUpdated)}
            </span>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="metrics-grid">
          <MetricCard
            title="Payments on Time"
            value={formatPercentage(currentMonth.paymentPercentage)}
            color={paymentColor}
            icon="💰"
          />
          
          <MetricCard
            title="Families Who Got Work"
            value={formatNumber(currentMonth.totalHouseholds)}
            color="#2196F3"
            icon="👨‍👩‍👧‍👦"
          />
          
          <MetricCard
            title="Average Days of Work"
            value={currentMonth.averageDays}
            unit=" days"
            color="#9C27B0"
            icon="📅"
          />
          
          <div className="metric-card trend-card" style={{ borderColor: '#FF9800' }}>
            <div className="metric-card-header">
              <span className="metric-icon" role="img" aria-label="Performance Trend">
                📈
              </span>
              <h3 className="metric-title">Performance Trend</h3>
            </div>
            <div className="metric-value-container">
              <TrendIndicator trend={trend} />
            </div>
          </div>
        </div>

        {/* Footer with last updated */}
        <div className="report-card-footer">
          <p className="last-updated">
            Last updated: {formatDate(lastUpdated)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
