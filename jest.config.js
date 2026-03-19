module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/bin/**/*'],
  coverageDirectory: 'coverage',
  moduleFileExtensions: ['ts', 'js', 'json']
};
