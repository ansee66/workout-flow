/**
 * Test environment configuration
 * Single source of truth for test environment variables
 */

export const TEST_ENV = {
  NODE_ENV: 'test',
  JWT_SECRET: 'test-jwt-secret-key-for-testing-only',
  JWT_EXPIRES_IN: '7d',
  PORT: '4001',
  // DATABASE_URL is set dynamically in E2E tests from Testcontainers
  DATABASE_URL_MOCK: 'postgresql://mock:mock@localhost:5432/mock',
} as const;

/**
 * Apply test environment variables to process.env
 * @param overrides - Optional overrides for specific variables (can include any env var)
 */
export function setupTestEnv(overrides: Record<string, string> = {}): void {
  // Set default test environment
  Object.entries(TEST_ENV).forEach(([key, value]) => {
    process.env[key] = value;
  });

  // Apply overrides
  Object.entries(overrides).forEach(([key, value]) => {
    process.env[key] = value;
  });
}
