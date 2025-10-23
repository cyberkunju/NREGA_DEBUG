/**
 * Unit tests for data-transformer module
 * Tests data transformation with sample API responses
 */

const {
  transformRecords,
  transformSingleRecord,
  validateRecord,
  getSummaryStats,
  cleanString,
  parseNumber,
} = require('./data-transformer');

describe('Data Transformer', () => {
  describe('transformRecords', () => {
    test('should transform valid API records', () => {
      const records = [
        {
          district_name: 'Agra',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 17219,
          avg_days_employment_per_hh: 43,
          payment_percentage_15_days: 99.9,
        },
        {
          district_name: 'Aligarh',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 12500,
          avg_days_employment_per_hh: 38.5,
          payment_percentage_15_days: 95.2,
        },
      ];

      const result = transformRecords(records);

      expect(result.success).toBe(true);
      expect(result.transformedCount).toBe(2);
      expect(result.errorCount).toBe(0);
      expect(result.records).toHaveLength(2);
      expect(result.records[0].district_name).toBe('Agra');
    });

    test('should handle empty array', () => {
      const result = transformRecords([]);

      expect(result.success).toBe(true);
      expect(result.transformedCount).toBe(0);
      expect(result.errorCount).toBe(0);
      expect(result.records).toHaveLength(0);
    });

    test('should skip invalid records and continue', () => {
      const records = [
        {
          district_name: 'Agra',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 17219,
          avg_days_employment_per_hh: 43,
          payment_percentage_15_days: 99.9,
        },
        {
          // Missing required fields
          district_name: 'Invalid',
        },
        {
          district_name: 'Aligarh',
          month: 'October',
          fin_year: '2024-25',
          total_households_worked: 12500,
          avg_days_employment_per_hh: 38.5,
          payment_percentage_15_days: 95.2,
        },
      ];

      const result = transformRecords(records);

      expect(result.success).toBe(true);
      expect(result.transformedCount).toBe(2);
      expect(result.errorCount).toBe(1);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].index).toBe(1);
    });

    test('should throw error for non-array input', () => {
      expect(() => transformRecords(null)).toThrow('Records must be an array');
      expect(() => transformRecords('not an array')).toThrow('Records must be an array');
    });
  });

  describe('transformSingleRecord', () => {
    test('should transform record with all fields', () => {
      const record = {
        district_name: '  agra  ',
        month: 'October',
        fin_year: '2024-25',
        total_households_worked: '17,219',
        avg_days_employment_per_hh: '43.5',
        payment_percentage_15_days: '99.9',
      };

      const result = transformSingleRecord(record);

      expect(result.district_name).toBe('Agra');
      expect(result.month).toBe('October');
      expect(result.fin_year).toBe('2024-25');
      expect(result.total_households_worked).toBe(17219);
      expect(result.avg_days_employment_per_hh).toBe(43.5);
      expect(result.payment_percentage_15_days).toBe(99.9);
    });

    test('should handle alternative field names', () => {
      const record = {
        districtName: 'Agra',
        Month: 'October',
        finYear: '2024-25',
        totalHouseholdsWorked: 17219,
        avgDaysEmploymentPerHh: 43,
        paymentPercentage15Days: 99.9,
      };

      const result = transformSingleRecord(record);

      expect(result.district_name).toBe('Agra');
      expect(result.total_households_worked).toBe(17219);
    });

    test('should throw error for missing required fields', () => {
      const record = {
        district_name: 'Agra',
        // Missing month and fin_year
      };

      expect(() => transformSingleRecord(record)).toThrow('Missing required fields');
    });

    test('should throw error for invalid numeric fields', () => {
      const record = {
        district_name: 'Agra',
        month: 'October',
        fin_year: '2024-25',
        total_households_worked: 'invalid',
        avg_days_employment_per_hh: 'invalid',
        payment_percentage_15_days: 'invalid',
      };

      expect(() => transformSingleRecord(record)).toThrow('Missing or invalid numeric fields');
    });
  });

  describe('cleanString', () => {
    test('should trim whitespace', () => {
      expect(cleanString('  Agra  ')).toBe('Agra');
    });

    test('should remove extra spaces', () => {
      expect(cleanString('Agra    District')).toBe('Agra District');
    });

    test('should capitalize properly', () => {
      expect(cleanString('agra')).toBe('Agra');
      expect(cleanString('AGRA')).toBe('Agra');
      expect(cleanString('agra district')).toBe('Agra District');
    });

    test('should handle non-string input', () => {
      expect(cleanString(123)).toBe('123');
    });
  });

  describe('parseNumber', () => {
    test('should parse valid numbers', () => {
      expect(parseNumber(123)).toBe(123);
      expect(parseNumber('123')).toBe(123);
      expect(parseNumber('123.45')).toBe(123.45);
    });

    test('should handle numbers with commas', () => {
      expect(parseNumber('1,234')).toBe(1234);
      expect(parseNumber('1,234.56')).toBe(1234.56);
    });

    test('should return null for invalid input', () => {
      expect(parseNumber(null)).toBeNull();
      expect(parseNumber(undefined)).toBeNull();
      expect(parseNumber('')).toBeNull();
      expect(parseNumber('invalid')).toBeNull();
      expect(parseNumber(NaN)).toBeNull();
      expect(parseNumber(Infinity)).toBeNull();
    });

    test('should return null for negative numbers', () => {
      expect(parseNumber(-123)).toBeNull();
      expect(parseNumber('-123')).toBeNull();
    });
  });

  describe('validateRecord', () => {
    test('should validate correct record', () => {
      const record = {
        district_name: 'Agra',
        month: 'October',
        fin_year: '2024-25',
        total_households_worked: 17219,
        avg_days_employment_per_hh: 43,
        payment_percentage_15_days: 99.9,
      };

      const result = validateRecord(record);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should detect missing required fields', () => {
      const record = {
        district_name: '',
        month: 'October',
        fin_year: '2024-25',
        total_households_worked: 17219,
        avg_days_employment_per_hh: 43,
        payment_percentage_15_days: 99.9,
      };

      const result = validateRecord(record);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('district_name is required');
    });

    test('should detect invalid numeric fields', () => {
      const record = {
        district_name: 'Agra',
        month: 'October',
        fin_year: '2024-25',
        total_households_worked: -100,
        avg_days_employment_per_hh: 'invalid',
        payment_percentage_15_days: 150,
      };

      const result = validateRecord(record);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should detect string length violations', () => {
      const record = {
        district_name: 'A'.repeat(101),
        month: 'October',
        fin_year: '2024-25',
        total_households_worked: 17219,
        avg_days_employment_per_hh: 43,
        payment_percentage_15_days: 99.9,
      };

      const result = validateRecord(record);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('district_name exceeds maximum length of 100 characters');
    });
  });

  describe('getSummaryStats', () => {
    test('should calculate summary statistics', () => {
      const records = [
        {
          district_name: 'Agra',
          month: 'October',
          fin_year: '2024-25',
        },
        {
          district_name: 'Aligarh',
          month: 'October',
          fin_year: '2024-25',
        },
        {
          district_name: 'Agra',
          month: 'September',
          fin_year: '2024-25',
        },
      ];

      const result = getSummaryStats(records);

      expect(result.totalRecords).toBe(3);
      expect(result.uniqueDistricts).toBe(2);
      expect(result.districts).toContain('Agra');
      expect(result.districts).toContain('Aligarh');
    });

    test('should handle empty records', () => {
      const result = getSummaryStats([]);

      expect(result.totalRecords).toBe(0);
      expect(result.uniqueDistricts).toBe(0);
      expect(result.dateRange).toBeNull();
    });

    test('should handle null input', () => {
      const result = getSummaryStats(null);

      expect(result.totalRecords).toBe(0);
      expect(result.uniqueDistricts).toBe(0);
    });
  });
});
