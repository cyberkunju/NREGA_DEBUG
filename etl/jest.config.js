module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'data-fetcher.js',
    'data-transformer.js',
    'data-loader.js',
  ],
  testMatch: ['**/*.test.js'],
  verbose: true,
  testTimeout: 10000,
};
