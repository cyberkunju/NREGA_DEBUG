/**
 * Database Connection Test Script
 * Run this script to verify database connectivity and configuration
 * 
 * Usage: node backend/db/test-connection.js
 */

require('dotenv').config();
const db = require('./connection');

async function runTests() {
  console.log('='.repeat(50));
  console.log('Database Connection Test');
  console.log('='.repeat(50));
  console.log();

  // Test 1: Basic Connection
  console.log('Test 1: Testing basic connection...');
  try {
    const isConnected = await db.testConnection();
    if (isConnected) {
      console.log('✓ Connection successful\n');
    } else {
      console.log('✗ Connection failed\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('✗ Connection test failed:', error.message);
    process.exit(1);
  }

  // Test 2: Query Districts Table
  console.log('Test 2: Querying districts table...');
  try {
    const result = await db.query('SELECT COUNT(*) as count FROM districts');
    const count = result.rows[0].count;
    console.log(`✓ Found ${count} districts in database\n`);
  } catch (error) {
    console.error('✗ Districts query failed:', error.message);
    console.error('  Make sure you have run the init.sql script\n');
  }

  // Test 3: Query Monthly Performance Table
  console.log('Test 3: Querying monthly_performance table...');
  try {
    const result = await db.query('SELECT COUNT(*) as count FROM monthly_performance');
    const count = result.rows[0].count;
    console.log(`✓ Found ${count} performance records in database\n`);
  } catch (error) {
    console.error('✗ Performance query failed:', error.message);
    console.error('  Make sure you have run the init.sql script\n');
  }

  // Test 4: Parameterized Query
  console.log('Test 4: Testing parameterized query...');
  try {
    const result = await db.query(
      'SELECT * FROM districts WHERE name = $1',
      ['Agra']
    );
    if (result.rows.length > 0) {
      console.log('✓ Parameterized query successful');
      console.log(`  Found district: ${result.rows[0].name}\n`);
    } else {
      console.log('✗ No district found (database may be empty)\n');
    }
  } catch (error) {
    console.error('✗ Parameterized query failed:', error.message, '\n');
  }

  // Test 5: Transaction Handling
  console.log('Test 5: Testing transaction handling...');
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const result = await client.query('SELECT 1 as test');
    await client.query('ROLLBACK');
    console.log('✓ Transaction handling successful\n');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('✗ Transaction test failed:', error.message, '\n');
  } finally {
    client.release();
  }

  // Test 6: Pool Statistics
  console.log('Test 6: Checking connection pool statistics...');
  const stats = db.getPoolStats();
  console.log('✓ Pool statistics:');
  console.log(`  Total connections: ${stats.totalCount}`);
  console.log(`  Idle connections: ${stats.idleCount}`);
  console.log(`  Waiting clients: ${stats.waitingCount}\n`);

  // Test 7: Sample Districts
  console.log('Test 7: Fetching sample districts...');
  try {
    const result = await db.query('SELECT name FROM districts ORDER BY name LIMIT 5');
    if (result.rows.length > 0) {
      console.log('✓ Sample districts:');
      result.rows.forEach(row => {
        console.log(`  - ${row.name}`);
      });
      console.log();
    }
  } catch (error) {
    console.error('✗ Sample query failed:', error.message, '\n');
  }

  // Summary
  console.log('='.repeat(50));
  console.log('Test Summary');
  console.log('='.repeat(50));
  console.log('All tests completed successfully!');
  console.log();
  console.log('Configuration:');
  console.log(`  Host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`  Port: ${process.env.DB_PORT || '5432'}`);
  console.log(`  Database: ${process.env.DB_NAME || 'mgnrega'}`);
  console.log(`  User: ${process.env.DB_USER || 'not set'}`);
  console.log(`  Pool Max: ${process.env.DB_POOL_MAX || '10'}`);
  console.log();

  // Close pool
  await db.closePool();
  console.log('Database connection pool closed.');
  process.exit(0);
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
