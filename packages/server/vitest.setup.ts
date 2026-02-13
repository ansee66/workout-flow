import { beforeAll } from 'vitest';
import { setupTestEnv, TEST_ENV } from './src/__tests__/helpers/test-env';

/**
 * Setup file for unit and integration tests
 * Sets up test environment variables
 */

beforeAll(() => {
  // Set test environment variables from centralized config
  setupTestEnv({
    DATABASE_URL: TEST_ENV.DATABASE_URL_MOCK,
  });
});
