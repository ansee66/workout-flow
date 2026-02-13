import { defineConfig } from 'vitest/config';
import path from 'path';
import { TEST_TIMEOUT_E2E } from './src/__tests__/helpers/test-constants';

/**
 * Vitest configuration for server E2E tests
 * Uses Testcontainers with real PostgreSQL database
 * Tests run sequentially to avoid database conflicts
 */
export default defineConfig({
  test: {
    name: 'server:e2e',
    environment: 'node',
    include: ['src/**/*.e2e.test.ts'],
    globals: true,
    setupFiles: ['./vitest.setup.e2e.ts'],
    testTimeout: TEST_TIMEOUT_E2E, // Longer timeout for container startup
    hookTimeout: TEST_TIMEOUT_E2E,
    fileParallelism: false, // Disable parallel execution of test files
    maxConcurrency: 1, // Run tests sequentially within files
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: [
        'node_modules/**',
        'dist/**',
        '**/*.config.{js,ts}',
        '**/*.d.ts',
        '**/types/**',
        'src/**/*.test.ts',
        'src/**/*.e2e.test.ts',
        'src/server.ts',
        'src/config/env.ts',
        'src/**/__tests__/**',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, '../shared/src'),
    },
  },
});
