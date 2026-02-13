import jwt from 'jsonwebtoken';
import { JwtPayload } from '@/modules/auth/auth.types';

/**
 * Authentication helpers for tests
 * Generate JWT tokens and auth headers
 */

/**
 * Generate a test JWT token
 * @param payload - Custom payload fields (userId, email)
 * @returns JWT token string
 */
export const generateTestToken = (payload: Partial<JwtPayload> = {}): string => {
  const defaultPayload: JwtPayload = {
    userId: 'test-user-id',
    email: 'test@example.com',
    ...payload,
  };

  return jwt.sign(defaultPayload, process.env.JWT_SECRET || 'test-secret', {
    expiresIn: '1h',
  });
};

/**
 * Create Authorization header for authenticated requests
 * @param token - JWT token (generates one if not provided)
 * @returns Object with Authorization header
 */
export const createAuthHeader = (token?: string): Record<string, string> => {
  const authToken = token || generateTestToken();
  return {
    Authorization: `Bearer ${authToken}`,
  };
};

/**
 * Create a test user payload for JWT token
 * @param userId - User ID
 * @param email - User email
 * @returns JWT payload
 */
export const createTestPayload = (userId: string, email: string): JwtPayload => {
  return { userId, email };
};
