import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from '../../vitest.config.base';
import path from 'path';

/**
 * Vitest configuration for server unit and integration tests
 * Uses mocked Prisma client for fast, isolated testing
 */
export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      name: 'server',
      environment: 'node',
      include: ['src/**/*.test.ts'],
      exclude: ['src/**/*.e2e.test.ts', 'node_modules/**'],
      globals: true,
      setupFiles: ['./vitest.setup.ts'],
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
