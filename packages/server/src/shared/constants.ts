/**
 * Application-wide constants
 * Single source of truth for configuration values
 */

// Security
export const BCRYPT_ROUNDS = 10;

// JWT
export const JWT_TOKEN_TYPE = 'Bearer';

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// File Upload
export const MAX_FILE_SIZE_MB = 5;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

// Rate Limiting (requests per window)
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_MAX_REQUESTS = 100;
