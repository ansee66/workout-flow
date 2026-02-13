import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from '../../vitest.config.base';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Vitest configuration for client tests
 * Uses jsdom environment for React component testing
 */
export default mergeConfig(
  baseConfig,
  defineConfig({
    plugins: [react()],
    test: {
      name: 'client',
      environment: 'jsdom',
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
      globals: true,
      setupFiles: ['./vitest.setup.ts'],
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        exclude: [
          'src/**/*.{test,spec}.{ts,tsx}',
          'src/main.tsx',
          'src/vite-env.d.ts',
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
