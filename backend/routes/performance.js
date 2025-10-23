/**
 * Performance API Route Handler
 * Endpoint: GET /api/performance/:district_name
 * Returns performance metrics for a specific district with trend calculation
 */

const express = require('express');
const router = express.Router();
const db = require('../db/connection');

/**
 * Calculate trend indicator based on payment percentage comparison
 * @param {number} currentPayment - Current month payment percentage
 * @param {number} previousPayment - Previous month payment percentage
 * @returns {string} Trend indicator: 'improving', 'declining', or 'stable'
 */
function calculateTrend(currentPayment, previousPayment) {
  if (previousPayment === null || previousPayment === undefined) {
    return 'stable'; // No previous data to compare
  }
  
  const difference = currentPayment - previousPayment;
  
  if (difference >= 5) {
    return 'improving';
  } else if (difference <= -5) {
    return 'declining';
  } else {
    return 'stable';
  }
}

/**
 * Format month name from numeric value
 * @param {string} month - Month in format like "10" or "October"
 * @returns {string} Month name
 */
function formatMonth(month) {
  // If already a month name, return as is
  if (isNaN(month)) {
    return month;
  }
  
  // Convert numeric month to name
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const monthNum = parseInt(month, 10);
  return monthNames[monthNum - 1] || month;
}

/**
 * GET /api/performance/:district_name
 * Returns performance metrics for specified district
 * 
 * Response format:
 * {
 *   "district": "Agra",
 *   "currentMonth": {
 *     "month": "October",
 *     "year": "2024",
 *     "paymentPercentage": 99.9,
 *     "totalHouseholds": 17219,
 *     "averageDays": 43
 *   },
 *   "previousMonth": {
 *     "paymentPercentage": 95.2
 *   },
 *   "trend": "improving",
 *   "lastUpdated": "2024-10-23T02:15:00Z"
 * }
 */
router.get('/:district_name', async (req, res, next) => {
  try {
    const districtName = req.params.district_name;
    
    // Validate district name
    if (!districtName || districtName.trim() === '') {
      return res.status(400).json({
        error: {
          code: 'INVALID_DISTRICT_NAME',
          message: 'District name is required',
        },
      });
    }
    
    // Decode URL-encoded district name
    const decodedDistrictName = decodeURIComponent(districtName);
    
    console.log(`Fetching performance data for district: ${decodedDistrictName}`);
    
    // Query to get current month (most recent) and previous month data
    const query = `
      WITH ranked_data AS (
        SELECT 
          district_name,
          month,
          fin_year,
          total_households_worked,
          avg_days_employment_per_hh,
          payment_percentage_15_days,
          last_updated,
          ROW_NUMBER() OVER (
            PARTITION BY district_name 
            ORDER BY last_updated DESC
          ) as row_num
        FROM monthly_performance
        WHERE LOWER(district_name) = LOWER($1)
      )
      SELECT 
        district_name,
        month,
        fin_year,
        total_households_worked,
        avg_days_employment_per_hh,
        payment_percentage_15_days,
        last_updated,
        row_num
      FROM ranked_data
      WHERE row_num <= 2
      ORDER BY row_num ASC
    `;
    
    const result = await db.query(query, [decodedDistrictName]);
    
    // Check if district exists
    if (result.rows.length === 0) {
      // Try to find similar district names for suggestions
      const suggestionQuery = `
        SELECT name 
        FROM districts 
        WHERE LOWER(name) LIKE LOWER($1)
        LIMIT 5
      `;
      
      const suggestions = await db.query(suggestionQuery, [`%${decodedDistrictName}%`]);
      const suggestionList = suggestions.rows.map(row => row.name);
      
      return res.status(404).json({
        error: {
          code: 'DISTRICT_NOT_FOUND',
          message: `District '${decodedDistrictName}' not found.`,
          suggestions: suggestionList.length > 0 ? suggestionList : undefined,
        },
      });
    }
    
    // Extract current and previous month data
    const currentData = result.rows[0];
    const previousData = result.rows.length > 1 ? result.rows[1] : null;
    
    // Calculate trend
    const trend = calculateTrend(
      parseFloat(currentData.payment_percentage_15_days),
      previousData ? parseFloat(previousData.payment_percentage_15_days) : null
    );
    
    // Format response
    const response = {
      district: currentData.district_name,
      currentMonth: {
        month: formatMonth(currentData.month),
        year: currentData.fin_year,
        paymentPercentage: parseFloat(currentData.payment_percentage_15_days),
        totalHouseholds: parseInt(currentData.total_households_worked, 10),
        averageDays: parseFloat(currentData.avg_days_employment_per_hh),
      },
      previousMonth: previousData ? {
        paymentPercentage: parseFloat(previousData.payment_percentage_15_days),
      } : null,
      trend: trend,
      lastUpdated: currentData.last_updated,
    };
    
    console.log(`Successfully fetched performance data for ${decodedDistrictName}`);
    
    // Set cache headers (cache for 1 hour since data updates daily)
    res.set({
      'Cache-Control': 'public, max-age=3600', // 1 hour
      'Expires': new Date(Date.now() + 3600000).toUTCString(),
    });
    
    res.json(response);
    
  } catch (error) {
    console.error('Error fetching performance data:', error);
    
    // Check if it's a database connection error
    if (error.code && error.code.startsWith('08')) {
      return res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'Unable to fetch performance data. Please try again later.',
        },
      });
    }
    
    // Pass other errors to global error handler
    next(error);
  }
});

module.exports = router;
