/**
 * Shared test constants
 * Common values used across unit, integration, and E2E tests
 */

// Security Constants
import { BCRYPT_ROUNDS } from '../../shared/constants';
export { BCRYPT_ROUNDS }; // Re-export для тестов

// Timeout Constants (milliseconds)
export const TEST_TIMEOUT_DEFAULT = 10000;            // 10 seconds
export const TEST_TIMEOUT_E2E = 60000;                // 60 seconds for E2E tests
export const TEST_TIMEOUT_CONTAINER_STARTUP = 120000; // 2 minutes for container startup
export const TEST_TIMEOUT_CLEANUP = 30000;            // 30 seconds for cleanup

// User Test Data
export const TEST_USER_ID = 'user-123';
export const TEST_EMAIL = 'test@example.com';
export const TEST_USERNAME = 'testuser';
export const TEST_FIRST_NAME = 'Test';
export const TEST_LAST_NAME = 'User';
export const TEST_PASSWORD = 'password123';
export const TEST_HASHED_PASSWORD = 'hashed_password';

// User Settings Defaults
export const DEFAULT_THEME = 'system';
export const DEFAULT_LANGUAGE = 'en';
export const DEFAULT_NOTIFICATIONS = true;

// Auth Test Data
export const TEST_JWT_TOKEN = 'mock-jwt-token';

// Fixed Dates for Deterministic Tests
export const FIXED_DATE = new Date('2024-01-01T00:00:00.000Z');

// Exercise Test Data
export const TEST_EXERCISE_NAME = 'Test Exercise';
export const TEST_EXERCISE_DESCRIPTION = 'Test exercise description';
export const TEST_EXERCISE_DURATION = 30;
export const TEST_EXERCISE_REST_AFTER = 10;
export const TEST_EXERCISE_PREP_TIME = 5;

// Workout Test Data
export const TEST_WORKOUT_NAME = 'Test Workout';
export const TEST_WORKOUT_DESCRIPTION = 'Test workout description';
export const TEST_WORKOUT_ROUNDS = 3;
export const TEST_WORKOUT_REST_BETWEEN_ROUNDS = 60;
export const TEST_WORKOUT_PREP_TIME = 10;
