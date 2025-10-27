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
 * GET /api/performance/all
 * Returns performance metrics for ALL districts in a single request
 * Optimizes frontend by replacing 736 individual API calls with 1 bulk call
 * 
 * Response format:
 * {
 *   "districts": [
 *     {
 *       "district": "Agra",
 *       "state": "Uttar Pradesh",
 *       "paymentPercentage": 99.9,
 *       "totalHouseholds": 17219,
 *       "averageDays": 43,
 *       "month": "October",
 *       "year": "2024",
 *       "trend": "improving",
 *       "lastUpdated": "2024-10-23T02:15:00Z"
 *     },
 *     ...
 *   ],
 *   "metadata": {
 *     "totalDistricts": 736,
 *     "lastSync": "2024-10-27T02:00:00Z",
 *     "fromCache": false
 *   }
 * }
 */
router.get('/all', async (req, res, next) => {
  try {
    console.log('🔄 Fetching ALL district performance data...');
    
    // Single SQL query to get ALL districts' latest performance with trend calculation
    const query = `
      WITH latest_performance AS (
        SELECT 
          mp.district_name,
          d.state,
          mp.payment_percentage_15_days,
          mp.total_households_worked,
          mp.avg_days_employment_per_hh,
          mp.month,
          mp.fin_year,
          mp.last_updated,
          ROW_NUMBER() OVER (
            PARTITION BY mp.district_name 
            ORDER BY mp.last_updated DESC
          ) as rn
        FROM monthly_performance mp
        LEFT JOIN districts d ON mp.district_name = d.name
      ),
      previous_performance AS (
        SELECT 
          mp.district_name,
          mp.payment_percentage_15_days as prev_payment,
          ROW_NUMBER() OVER (
            PARTITION BY mp.district_name 
            ORDER BY mp.last_updated DESC
          ) as rn
        FROM monthly_performance mp
      )
      SELECT 
        lp.district_name,
        lp.state,
        lp.payment_percentage_15_days,
        lp.total_households_worked,
        lp.avg_days_employment_per_hh,
        lp.month,
        lp.fin_year,
        lp.last_updated,
        pp.prev_payment
      FROM latest_performance lp
      LEFT JOIN previous_performance pp 
        ON lp.district_name = pp.district_name AND pp.rn = 2
      WHERE lp.rn = 1
      ORDER BY lp.district_name;
    `;
    
    const startTime = Date.now();
    const result = await db.query(query);
    const queryTime = Date.now() - startTime;
    
    // Format response with trend calculation
    const districts = result.rows.map(row => {
      const currentPayment = parseFloat(row.payment_percentage_15_days);
      const previousPayment = row.prev_payment ? parseFloat(row.prev_payment) : null;
      
      // Calculate trend
      let trend = 'stable';
      if (previousPayment !== null) {
        const difference = currentPayment - previousPayment;
        if (difference >= 5) {
          trend = 'improving';
        } else if (difference <= -5) {
          trend = 'declining';
        }
      }
      
      return {
        district: row.district_name,
        state: row.state || 'India',
        paymentPercentage: currentPayment,
        totalHouseholds: parseInt(row.total_households_worked, 10),
        averageDays: parseFloat(row.avg_days_employment_per_hh),
        month: formatMonth(row.month),
        year: row.fin_year,
        trend: trend,
        lastUpdated: row.last_updated
      };
    });
    
    // Get most recent update timestamp
    const lastSync = districts.length > 0 
      ? districts.reduce((latest, d) => 
          new Date(d.lastUpdated) > new Date(latest) ? d.lastUpdated : latest
        , districts[0].lastUpdated)
      : new Date();
    
    const response = {
      districts: districts,
      metadata: {
        totalDistricts: districts.length,
        lastSync: lastSync,
        fromCache: false,
        queryTimeMs: queryTime
      }
    };
    
    console.log(`✅ Returned ${districts.length} districts in ${queryTime}ms`);
    
    // Cache for 12 hours (data refreshes every 12 hours via ETL cron)
    res.set({
      'Cache-Control': 'public, max-age=43200',
      'Expires': new Date(Date.now() + 43200000).toUTCString(),
    });
    
    res.json(response);
  } catch (error) {
    console.error('❌ Error fetching all performance data:', error);
    next(error);
  }
});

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
    
    // Query to get current month (most recent) and previous month data with state info
    const query = `
      WITH ranked_data AS (
        SELECT 
          mp.district_name,
          d.state,
          mp.month,
          mp.fin_year,
          mp.total_households_worked,
          mp.avg_days_employment_per_hh,
          mp.payment_percentage_15_days,
          mp.last_updated,
          ROW_NUMBER() OVER (
            PARTITION BY mp.district_name 
            ORDER BY mp.last_updated DESC
          ) as row_num
        FROM monthly_performance mp
        LEFT JOIN districts d ON mp.district_name = d.name
        WHERE LOWER(mp.district_name) = LOWER($1)
      )
      SELECT 
        district_name,
        state,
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
      state: currentData.state || 'India',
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
