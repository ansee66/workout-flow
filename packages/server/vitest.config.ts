import { defineConfig } from 'vitest/config';
import path from 'path';
import { TEST_TIMEOUT_DEFAULT } from './src/__tests__/helpers/test-constants';

/**
 * Vitest configuration for server unit and integration tests
 * Uses mocked Prisma client for fast, isolated testing
 */
export default defineConfig({
  test: {
    name: 'server',
    environment: 'node',
    include: ['src/**/*.test.ts'],
    exclude: ['src/**/*.e2e.test.ts', 'node_modules/**'],
    globals: true,
    testTimeout: TEST_TIMEOUT_DEFAULT,
    setupFiles: ['./vitest.setup.ts'],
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
