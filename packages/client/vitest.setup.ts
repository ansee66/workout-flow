import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

/**
 * Setup file for client tests
 * Configures React Testing Library and jsdom environment
 */

// Cleanup after each test (unmount React components)
afterEach(() => {
  cleanup();
});
