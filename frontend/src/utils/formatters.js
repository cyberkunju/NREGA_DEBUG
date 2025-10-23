/**
 * Format a number with comma separators for readability
 * @param {number} num - The number to format
 * @returns {string} Formatted number string
 * @example formatNumber(17219) => "17,219"
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) {
    return '0';
  }
  return num.toLocaleString('en-IN');
};

/**
 * Format a date string in human-readable format
 * @param {string} dateString - ISO 8601 date string
 * @returns {string} Human-readable date string
 * @example formatDate("2024-10-23T02:15:00Z") => "October 23, 2024"
 */
export const formatDate = (dateString) => {
  if (!dateString) {
    return 'Unknown';
  }
  
  try {
    const date = new Date(dateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    const options = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    
    return date.toLocaleDateString('en-US', options);
  } catch (error) {
    return 'Invalid date';
  }
};

/**
 * Calculate color based on percentage value
 * Green for good performance (>90%), Yellow for moderate (70-90%), Red for poor (<70%)
 * @param {number} percentage - The percentage value
 * @returns {string} Color code
 */
export const getColorForPercentage = (percentage) => {
  if (percentage === null || percentage === undefined || isNaN(percentage)) {
    return '#9E9E9E'; // Gray for unknown
  }
  
  if (percentage >= 90) {
    return '#4CAF50'; // Green
  } else if (percentage >= 70) {
    return '#FFC107'; // Yellow
  } else {
    return '#F44336'; // Red
  }
};

/**
 * Check if data is outdated (older than 7 days)
 * @param {string} dateString - ISO 8601 date string
 * @returns {boolean} True if data is outdated
 */
export const isDataOutdated = (dateString) => {
  if (!dateString) {
    return true;
  }
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = (now - date) / (1000 * 60 * 60 * 24);
    
    return diffInDays > 7;
  } catch (error) {
    return true;
  }
};

/**
 * Format percentage with one decimal place
 * @param {number} percentage - The percentage value
 * @returns {string} Formatted percentage string
 * @example formatPercentage(99.9) => "99.9%"
 */
export const formatPercentage = (percentage) => {
  if (percentage === null || percentage === undefined || isNaN(percentage)) {
    return '0%';
  }
  return `${percentage.toFixed(1)}%`;
};
