/**
 * Unit tests for data-loader module
 * Tests UPSERT operations with test database
 */

const { Pool } = require('pg');
const {
  createPool,
  loadRecords,
  upsertRecord,
  ensureDistricts,
  testConnection,
  getDatabaseStats,
  closePool,
} = require('./data-loader');

// Test database configuration
const testConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'mgnrega',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 5,
};

describe('Data Loader', () => {
  let pool;

  beforeAll(async () => {
    // Skip tests if database credentials are not provided
    if (!testConfig.user || !testConfig.password) {
      console.log('Skipping database tests - DB credentials not provided');
      return;
    }

    pool = createPool(testConfig);

    // Clean up test data before running tests
    try {
      await pool.query("DELETE FROM monthly_performance WHERE district_name LIKE 'Test%'");
      await pool.query("DELETE FROM districts WHERE name LIKE 'Test%'");
    } catch (error) {
      console.error('Failed to clean up test data:', error.message);
    }
  });

  afterAll(async () => {
    if (pool) {
      // Clean up test data after tests
      try {
        await pool.query("DELETE FROM monthly_performance WHERE district_name LIKE 'Test%'");
        await pool.query("DELETE FROM districts WHERE name LIKE 'Test%'");
      } catch (error) {
        console.error('Failed to clean up test data:', error.message);
      }

      await closePool(pool);
    }
  });

  describe('createPool', () => {
    test('should create a connection pool', () => {
      const testPool = createPool(testConfig);
      expect(testPool).toBeInstanceOf(Pool);
      testPool.end();
    });

    test('should use default values for missing config', () => {
      const minimalConfig = {
        user: 'test',
        password: 'test',
      };
      const testPool = createPool(minimalConfig);
      expect(testPool).toBeInstanceOf(Pool);
      testPool.end();
    });
  });

  describe('testConnection', () => {
    test('should test database connection', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const result = await testConnection(pool);
      expect(typeof result).toBe('boolean');
    });
  });

  describe('upsertRecord', () => {
    test('should insert a new record', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const client = await pool.connect();

      try {
        await client.query('BEGIN');

        const record = {
          district_name: 'Test District 1',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 1000,
          avg_days_employment_per_hh: 40,
          payment_percentage_15_days: 95.5,
        };

        const result = await upsertRecord(client, record);

        expect(result.inserted).toBe(true);

        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    });

    test('should update an existing record', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const client = await pool.connect();

      try {
        await client.query('BEGIN');

        const record = {
          district_name: 'Test District 2',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 1000,
          avg_days_employment_per_hh: 40,
          payment_percentage_15_days: 95.5,
        };

        // Insert first time
        const insertResult = await upsertRecord(client, record);
        expect(insertResult.inserted).toBe(true);

        // Update with new values
        record.total_households_worked = 1500;
        record.payment_percentage_15_days = 98.0;

        const updateResult = await upsertRecord(client, record);
        expect(updateResult.inserted).toBe(false);

        // Verify the update
        const query = `
          SELECT total_households_worked, payment_percentage_15_days
          FROM monthly_performance
          WHERE district_name = $1 AND month = $2 AND fin_year = $3
        `;
        const verifyResult = await client.query(query, [
          record.district_name,
          record.month,
          record.fin_year,
        ]);

        expect(verifyResult.rows[0].total_households_worked).toBe(1500);
        expect(parseFloat(verifyResult.rows[0].payment_percentage_15_days)).toBe(98.0);

        await client.query('ROLLBACK');
      } finally {
        client.release();
      }
    });
  });

  describe('loadRecords', () => {
    test('should load multiple records', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const records = [
        {
          district_name: 'Test District 3',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 1000,
          avg_days_employment_per_hh: 40,
          payment_percentage_15_days: 95.5,
        },
        {
          district_name: 'Test District 4',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 1500,
          avg_days_employment_per_hh: 45,
          payment_percentage_15_days: 97.0,
        },
      ];

      // Clean up first
      await pool.query("DELETE FROM monthly_performance WHERE district_name IN ('Test District 3', 'Test District 4')");

      const result = await loadRecords(pool, records);

      expect(result.success).toBe(true);
      expect(result.insertedCount).toBe(2);
      expect(result.updatedCount).toBe(0);
      expect(result.errorCount).toBe(0);

      // Clean up
      await pool.query("DELETE FROM monthly_performance WHERE district_name IN ('Test District 3', 'Test District 4')");
    });

    test('should handle empty records array', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const result = await loadRecords(pool, []);

      expect(result.success).toBe(true);
      expect(result.insertedCount).toBe(0);
      expect(result.updatedCount).toBe(0);
    });

    test('should update existing records', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const records = [
        {
          district_name: 'Test District 5',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 1000,
          avg_days_employment_per_hh: 40,
          payment_percentage_15_days: 95.5,
        },
      ];

      // Clean up first
      await pool.query("DELETE FROM monthly_performance WHERE district_name = 'Test District 5'");

      // Insert first time
      const insertResult = await loadRecords(pool, records);
      expect(insertResult.insertedCount).toBe(1);

      // Update with new values
      records[0].total_households_worked = 1500;
      const updateResult = await loadRecords(pool, records);
      expect(updateResult.updatedCount).toBe(1);
      expect(updateResult.insertedCount).toBe(0);

      // Clean up
      await pool.query("DELETE FROM monthly_performance WHERE district_name = 'Test District 5'");
    });

    test('should rollback on error', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const records = [
        {
          district_name: 'Test District 6',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 1000,
          avg_days_employment_per_hh: 40,
          payment_percentage_15_days: 95.5,
        },
      ];

      // Temporarily close the pool to simulate error
      const originalQuery = pool.connect;
      pool.connect = jest.fn().mockRejectedValue(new Error('Connection failed'));

      await expect(loadRecords(pool, records)).rejects.toThrow();

      // Restore
      pool.connect = originalQuery;
    });
  });

  describe('ensureDistricts', () => {
    test('should add new districts', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const records = [
        { district_name: 'Test District 7' },
        { district_name: 'Test District 8' },
      ];

      // Clean up first
      await pool.query("DELETE FROM districts WHERE name IN ('Test District 7', 'Test District 8')");

      const result = await ensureDistricts(pool, records);

      expect(result.success).toBe(true);
      expect(result.addedCount).toBe(2);
      expect(result.totalDistricts).toBe(2);

      // Clean up
      await pool.query("DELETE FROM districts WHERE name IN ('Test District 7', 'Test District 8')");
    });

    test('should not duplicate existing districts', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const records = [
        { district_name: 'Test District 9' },
      ];

      // Clean up first
      await pool.query("DELETE FROM districts WHERE name = 'Test District 9'");

      // Add first time
      const firstResult = await ensureDistricts(pool, records);
      expect(firstResult.addedCount).toBe(1);

      // Try to add again
      const secondResult = await ensureDistricts(pool, records);
      expect(secondResult.addedCount).toBe(0);

      // Clean up
      await pool.query("DELETE FROM districts WHERE name = 'Test District 9'");
    });

    test('should handle empty records', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const result = await ensureDistricts(pool, []);

      expect(result.success).toBe(true);
      expect(result.addedCount).toBe(0);
    });
  });

  describe('getDatabaseStats', () => {
    test('should return database statistics', async () => {
      if (!pool) {
        console.log('Skipping test - no database connection');
        return;
      }

      const stats = await getDatabaseStats(pool);

      expect(stats).toBeDefined();
      expect(typeof stats.totalRecords).toBe('number');
      expect(typeof stats.totalDistricts).toBe('number');
      expect(stats.totalRecords).toBeGreaterThanOrEqual(0);
      expect(stats.totalDistricts).toBeGreaterThanOrEqual(0);
    });
  });
});
