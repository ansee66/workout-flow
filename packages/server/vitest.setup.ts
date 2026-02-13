import { beforeAll } from 'vitest';

/**
 * Setup file for unit and integration tests
 * Sets up test environment variables
 */

beforeAll(() => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
  process.env.JWT_EXPIRES_IN = '7d';
  process.env.DATABASE_URL = 'postgresql://mock:mock@localhost:5432/mock';
  process.env.PORT = '4001';
});
