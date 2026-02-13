import { Response } from 'supertest';
import { expect } from 'vitest';
import jwt from 'jsonwebtoken';

/**
 * Test assertion helpers
 * Reusable utilities for common test assertions
 */

/**
 * Assert that response is a successful API response
 * Checks status code, content-type, and response structure
 * @param response - Supertest response
 * @param statusCode - Expected status code (default: 200)
 */
export const expectSuccessResponse = (response: Response, statusCode = 200) => {
  expect(response.status).toBe(statusCode);
  expect(response.headers['content-type']).toContain('application/json');
  expect(response.body).toHaveProperty('success', true);
  expect(response.body).toHaveProperty('data');
  expect(response.body.data).toBeDefined();
};

/**
 * Assert that response is an error response
 * Checks status code, content-type, and error structure
 * @param response - Supertest response
 * @param statusCode - Expected status code
 * @param errorMessage - Optional error message to match
 */
export const expectErrorResponse = (
  response: Response,
  statusCode: number,
  errorMessage?: string
) => {
  expect(response.status).toBe(statusCode);
  expect(response.headers['content-type']).toContain('application/json');
  expect(response.body).toHaveProperty('success', false);
  expect(response.body).toHaveProperty('error');
  expect(typeof response.body.error).toBe('string');

  if (errorMessage) {
    expect(response.body.error).toContain(errorMessage);
  }
};

/**
 * Assert that response is a validation error (400)
 * @param response - Supertest response
 */
export const expectValidationError = (response: Response) => {
  expectErrorResponse(response, 400);
};

/**
 * Assert that response is an authentication error (401)
 * @param response - Supertest response
 */
export const expectAuthenticationError = (response: Response) => {
  expectErrorResponse(response, 401);
};

/**
 * Assert that response is a not found error (404)
 * @param response - Supertest response
 */
export const expectNotFoundError = (response: Response) => {
  expectErrorResponse(response, 404);
};

/**
 * Assert that response is a conflict error (409)
 * @param response - Supertest response
 */
export const expectConflictError = (response: Response) => {
  expectErrorResponse(response, 409);
};

/**
 * Wait for a specified duration (useful for timing-dependent tests)
 * @param ms - Milliseconds to wait
 */
export const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

/**
 * Decode and verify JWT token payload
 * @param token - JWT token string
 * @returns Decoded payload
 */
export const decodeJwtToken = (token: string): any => {
  return jwt.decode(token);
};

/**
 * Assert JWT token contains expected payload
 * @param token - JWT token string
 * @param expectedPayload - Expected payload fields
 */
export const expectValidJwtToken = (token: string, expectedPayload: Record<string, any>) => {
  expect(token).toBeTruthy();
  expect(typeof token).toBe('string');

  const decoded = jwt.decode(token);
  expect(decoded).toBeTruthy();
  expect(decoded).toMatchObject(expectedPayload);

  // Check expiration exists
  expect(decoded).toHaveProperty('exp');
  expect(typeof (decoded as any).exp).toBe('number');
};
