import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from '../../vitest.config.base';
import path from 'path';

/**
 * Vitest configuration for server E2E tests
 * Uses Testcontainers with real PostgreSQL database
 * Tests run sequentially to avoid database conflicts
 */
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      name: 'server:e2e',
      environment: 'node',
      include: ['src/**/*.e2e.test.ts'],
      globals: true,
      setupFiles: ['./vitest.setup.e2e.ts'],
      testTimeout: 60000, // Longer timeout for container startup
      hookTimeout: 60000,
      pool: 'threads',
      singleThread: true, // Run E2E tests sequentially
      coverage: {
        include: ['src/**/*.ts'],
        exclude: [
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
  })
);
