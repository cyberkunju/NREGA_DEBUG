import React from 'react';
import './ErrorMessage.css';

const ErrorMessage = ({ 
  message = 'Something went wrong. Please try again.', 
  type = 'error',
  onRetry = null,
  retryText = 'Retry',
  showRetry = true
}) => {
  const getIcon = () => {
    switch (type) {
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      case 'error':
      default:
        return '❌';
    }
  };

  return (
    <div 
      className={`error-message error-message--${type}`} 
      role="alert"
      aria-live="assertive"
    >
      <div className="error-content">
        <span className="error-icon" aria-hidden="true">
          {getIcon()}
        </span>
        <p className="error-text">{message}</p>
      </div>
      {showRetry && onRetry && (
        <button 
          className="error-retry-button"
          onClick={onRetry}
          type="button"
        >
          {retryText}
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
