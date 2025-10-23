/**
 * Unit tests for data-fetcher module
 * Tests retry logic with mocked API failures
 */

const axios = require('axios');
const { fetchMGNREGAData, fetchWithRetry } = require('./data-fetcher');

// Mock axios
jest.mock('axios');

describe('Data Fetcher', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => { });
    jest.spyOn(console, 'error').mockImplementation(() => { });
  });

  afterEach(() => {
    console.log.mockRestore();
    console.error.mockRestore();
  });

  describe('fetchMGNREGAData', () => {
    const validOptions = {
      apiEndpoint: 'https://api.data.gov.in/resource/test',
      apiKey: 'test-key',
      stateFilter: '',
    };

    test('should fetch data successfully', async () => {
      const mockResponse = {
        status: 200,
        data: {
          records: [
            { district_name: 'Agra', month: 'October' },
            { district_name: 'Aligarh', month: 'October' },
          ],
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await fetchMGNREGAData(validOptions);

      expect(result.success).toBe(true);
      expect(result.recordCount).toBe(2);
      expect(result.records).toHaveLength(2);
      expect(result.fetchedAt).toBeDefined();
      expect(axios.get).toHaveBeenCalledWith(
        validOptions.apiEndpoint,
        expect.objectContaining({
          params: expect.objectContaining({
            'api-key': validOptions.apiKey,
          }),
        })
      );
    });

    test('should throw error for missing API endpoint', async () => {
      await expect(
        fetchMGNREGAData({ apiKey: 'test', stateFilter: 'UP' })
      ).rejects.toThrow('API endpoint is required');
    });

    test('should throw error for missing API key', async () => {
      await expect(
        fetchMGNREGAData({ apiEndpoint: 'http://test', stateFilter: '' })
      ).rejects.toThrow('API key is required');
    });

    test('should handle API timeout', async () => {
      axios.get.mockRejectedValue({
        code: 'ECONNABORTED',
        message: 'timeout',
      });

      await expect(fetchMGNREGAData(validOptions)).rejects.toThrow('API request timeout');
    });

    test('should handle API error response', async () => {
      axios.get.mockRejectedValue({
        response: {
          status: 500,
          statusText: 'Internal Server Error',
          data: { message: 'Server error' },
        },
      });

      await expect(fetchMGNREGAData(validOptions)).rejects.toThrow('API error (500)');
    });

    test('should handle network error', async () => {
      axios.get.mockRejectedValue({
        request: {},
        message: 'Network error',
      });

      await expect(fetchMGNREGAData(validOptions)).rejects.toThrow('No response from API');
    });

    test('should handle empty response', async () => {
      axios.get.mockResolvedValue({
        status: 200,
        data: null,
      });

      await expect(fetchMGNREGAData(validOptions)).rejects.toThrow('API response is empty');
    });

    test('should handle non-200 status', async () => {
      axios.get.mockResolvedValue({
        status: 404,
        statusText: 'Not Found',
        data: {},
      });

      await expect(fetchMGNREGAData(validOptions)).rejects.toThrow('API returned status 404');
    });
  });

  describe('fetchWithRetry', () => {
    const validOptions = {
      apiEndpoint: 'https://api.data.gov.in/resource/test',
      apiKey: 'test-key',
      stateFilter: '',
    };

    test('should succeed on first attempt', async () => {
      const mockResponse = {
        status: 200,
        data: {
          records: [{ district_name: 'Agra' }],
        },
      };

      axios.get.mockResolvedValue(mockResponse);

      const result = await fetchWithRetry(validOptions, 3, 100);

      expect(result.success).toBe(true);
      expect(axios.get).toHaveBeenCalledTimes(1);
    });

    test('should retry on transient failures', async () => {
      const mockResponse = {
        status: 200,
        data: {
          records: [{ district_name: 'Agra' }],
        },
      };

      // Fail twice, then succeed
      axios.get
        .mockRejectedValueOnce({
          code: 'ECONNABORTED',
          message: 'timeout',
        })
        .mockRejectedValueOnce({
          request: {},
          message: 'Network error',
        })
        .mockResolvedValueOnce(mockResponse);

      const result = await fetchWithRetry(validOptions, 3, 100);

      expect(result.success).toBe(true);
      expect(axios.get).toHaveBeenCalledTimes(3);
    });

    test('should fail after max retries', async () => {
      axios.get.mockRejectedValue({
        code: 'ECONNABORTED',
        message: 'timeout',
      });

      await expect(fetchWithRetry(validOptions, 3, 100)).rejects.toThrow('API request timeout');
      expect(axios.get).toHaveBeenCalledTimes(3);
    });

    test('should not retry on authentication errors', async () => {
      axios.get.mockRejectedValue({
        response: {
          status: 401,
          statusText: 'Unauthorized',
          data: {},
        },
      });

      await expect(fetchWithRetry(validOptions, 3, 100)).rejects.toThrow('API error (401)');
      expect(axios.get).toHaveBeenCalledTimes(1);
    });

    test('should not retry on client errors', async () => {
      axios.get.mockRejectedValue({
        response: {
          status: 400,
          statusText: 'Bad Request',
          data: {},
        },
      });

      await expect(fetchWithRetry(validOptions, 3, 100)).rejects.toThrow('API error (400)');
      expect(axios.get).toHaveBeenCalledTimes(1);
    });

    test('should use exponential backoff', async () => {
      const mockResponse = {
        status: 200,
        data: {
          records: [{ district_name: 'Agra' }],
        },
      };

      const startTime = Date.now();

      // Fail twice, then succeed
      axios.get
        .mockRejectedValueOnce({
          request: {},
          message: 'Network error',
        })
        .mockRejectedValueOnce({
          request: {},
          message: 'Network error',
        })
        .mockResolvedValueOnce(mockResponse);

      await fetchWithRetry(validOptions, 3, 100);

      const duration = Date.now() - startTime;

      // Should have waited at least 100ms + 200ms = 300ms
      expect(duration).toBeGreaterThanOrEqual(300);
      expect(axios.get).toHaveBeenCalledTimes(3);
    });
  });
});
