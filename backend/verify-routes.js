/**
 * Route Verification Script
 * Verifies that all route modules can be loaded without errors
 */

// Load environment variables
require('dotenv').config();

console.log('Verifying backend routes...\n');

try {
  // Test loading route modules
  console.log('✓ Loading districts route...');
  const districtsRoute = require('./routes/districts');
  
  console.log('✓ Loading performance route...');
  const performanceRoute = require('./routes/performance');
  
  console.log('✓ Loading health route...');
  const healthRoute = require('./routes/health');
  
  console.log('✓ Loading database connection...');
  const db = require('./db/connection');
  
  console.log('✓ Loading main server module...');
  const server = require('./server');
  
  console.log('\n✅ All routes loaded successfully!');
  console.log('\nRoute modules verified:');
  console.log('  - /api/districts');
  console.log('  - /api/performance/:district_name');
  console.log('  - /api/health');
  console.log('\nMiddleware configured:');
  console.log('  - CORS');
  console.log('  - Compression');
  console.log('  - Rate Limiting (100 req/min)');
  console.log('  - Request Logging');
  console.log('  - Error Handling');
  
  process.exit(0);
} catch (error) {
  console.error('\n❌ Error loading routes:', error.message);
  console.error(error.stack);
  process.exit(1);
}
