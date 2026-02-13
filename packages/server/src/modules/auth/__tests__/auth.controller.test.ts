import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express, { Express } from 'express';
import authRoutes from '../auth.routes';
import { errorHandler } from '@/shared/middleware/errorHandler';
import { authService } from '../auth.service';
import {
  expectSuccessResponse,
  expectErrorResponse,
  expectValidationError,
} from '@/__tests__/helpers/test-utils';
import {
  createRegisterDto,
  createLoginDto,
  createMockAuthResponse,
} from './auth.fixtures';

/**
 * Integration tests for AuthController
 * Tests HTTP layer with Supertest and mocked auth service
 */

// Mock auth service
vi.mock('../auth.service', () => ({
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    getUserById: vi.fn(),
    verifyToken: vi.fn(),
  },
}));

describe('AuthController Integration Tests', () => {
  let app: Express;

  beforeEach(() => {
    // Setup test Express app
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use('/api/auth', authRoutes);
    app.use(errorHandler);

    vi.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    describe('success', () => {
      it('should register user with valid data', async () => {
        // Arrange
        const registerData = createRegisterDto();
        const mockResponse = createMockAuthResponse({
          user: {
            email: registerData.email,
            username: registerData.username,
            firstName: registerData.firstName,
            lastName: registerData.lastName,
          },
        });

        vi.mocked(authService.register).mockResolvedValue(mockResponse);

        // Act
        const response = await request(app).post('/api/auth/register').send(registerData);

        // Assert
        expectSuccessResponse(response, 201);
        expect(response.body.data).toMatchObject({
          user: expect.objectContaining({
            email: registerData.email,
            username: registerData.username,
          }),
          accessToken: expect.any(String),
        });
        expect(response.body.message).toBe('User registered successfully');

        // Verify service was called correctly
        expect(authService.register).toHaveBeenCalledTimes(1);
        expect(authService.register).toHaveBeenCalledWith(
          expect.objectContaining({
            email: registerData.email,
            username: registerData.username,
          })
        );
      });
    });

    describe('validation errors', () => {
      it('should return 400 for invalid email', async () => {
        // Arrange
        const invalidData = createRegisterDto({ email: 'invalid-email' });

        // Act
        const response = await request(app).post('/api/auth/register').send(invalidData);

        // Assert
        expectValidationError(response);
        expect(authService.register).not.toHaveBeenCalled();
      });

      it('should return 400 for short password', async () => {
        // Arrange
        const invalidData = createRegisterDto({ password: '123' });

        // Act
        const response = await request(app).post('/api/auth/register').send(invalidData);

        // Assert
        expectValidationError(response);
        expect(authService.register).not.toHaveBeenCalled();
      });

      it('should return 400 for missing required fields', async () => {
        // Arrange
        const invalidData = { email: 'test@example.com' };

        // Act
        const response = await request(app).post('/api/auth/register').send(invalidData);

        // Assert
        expectValidationError(response);
        expect(authService.register).not.toHaveBeenCalled();
      });
    });
  });

  describe('POST /api/auth/login', () => {
    describe('success', () => {
      it('should login user with valid credentials', async () => {
        // Arrange
        const loginData = createLoginDto();
        const mockResponse = createMockAuthResponse({
          user: { email: loginData.email },
        });

        vi.mocked(authService.login).mockResolvedValue(mockResponse);

        // Act
        const response = await request(app).post('/api/auth/login').send(loginData);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data).toMatchObject({
          user: expect.objectContaining({
            email: loginData.email,
          }),
          accessToken: expect.any(String),
        });
        expect(response.body.message).toBe('Login successful');

        // Verify service was called
        expect(authService.login).toHaveBeenCalledTimes(1);
      });
    });

    describe('validation errors', () => {
      it('should return 400 for invalid email format', async () => {
        // Arrange
        const invalidData = createLoginDto({ email: 'not-an-email' });

        // Act
        const response = await request(app).post('/api/auth/login').send(invalidData);

        // Assert
        expectValidationError(response);
        expect(authService.login).not.toHaveBeenCalled();
      });

      it('should return 400 for missing password', async () => {
        // Arrange
        const invalidData = { email: 'test@example.com' };

        // Act
        const response = await request(app).post('/api/auth/login').send(invalidData);

        // Assert
        expectValidationError(response);
        expect(authService.login).not.toHaveBeenCalled();
      });
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should return 401 without authentication', async () => {
      // Act
      const response = await request(app).post('/api/auth/logout');

      // Assert
      expectErrorResponse(response, 401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return 401 without authentication token', async () => {
      // Act
      const response = await request(app).get('/api/auth/me');

      // Assert
      expectErrorResponse(response, 401);
    });
  });
});
