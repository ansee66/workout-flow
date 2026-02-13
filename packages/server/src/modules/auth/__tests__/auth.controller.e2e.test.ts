import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '@/app';
import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';
import {
  expectSuccessResponse,
  expectErrorResponse,
  expectConflictError,
  expectValidJwtToken,
} from '@/__tests__/helpers/test-utils';
import { createRegisterDto, createLoginDto } from './auth.fixtures';

/**
 * E2E tests for Auth API
 * Uses real PostgreSQL database via Testcontainers
 * Tests complete authentication flows with actual database
 */

// Lazy getter for prisma client (initialized in beforeAll hook)
const getPrisma = (): PrismaClient => (global as any).prisma as PrismaClient;

// Helper to create unique email for each test using crypto UUID
const uniqueEmail = (prefix = 'test') => `${prefix}-${randomUUID()}@example.com`;
const uniqueUsername = (prefix = 'user') => `${prefix}-${randomUUID().substring(0, 8)}`;

describe('Auth API E2E Tests', () => {
  describe('POST /api/auth/register', () => {
    describe('success', () => {
      it('should register a new user and create settings in database', async () => {
        // Arrange
        const registerData = createRegisterDto({
          email: uniqueEmail('register'),
          username: uniqueUsername('register'),
        });

        // Act
        const response = await request(app).post('/api/auth/register').send(registerData);

        // Assert
        expectSuccessResponse(response, 201);
        expect(response.body.data).toMatchObject({
          user: expect.objectContaining({
            email: registerData.email,
            username: registerData.username,
            firstName: registerData.firstName,
            lastName: registerData.lastName,
          }),
          accessToken: expect.any(String),
        });
        expect(response.body.data.user).not.toHaveProperty('passwordHash');

        // Verify JWT token contains correct payload
        const { accessToken, user } = response.body.data;
        expectValidJwtToken(accessToken, {
          userId: user.id,
          email: user.email,
        });

        // Verify user was created in database with settings
        const dbUser = await getPrisma().user.findUnique({
          where: { email: registerData.email },
          include: { settings: true },
        });

        expect(dbUser).toBeTruthy();
        expect(dbUser?.email).toBe(registerData.email);
        expect(dbUser?.username).toBe(registerData.username);
        expect(dbUser?.settings).toMatchObject({
          theme: 'system',
          language: 'en',
          notifications: true,
        });
      });
    });

    describe('duplicate checks', () => {
      it('should return 409 if email already exists', async () => {
        // Arrange - Create user first
        const email = uniqueEmail('duplicate-email');
        const firstUser = createRegisterDto({
          email,
          username: uniqueUsername('first'),
        });

        await request(app).post('/api/auth/register').send(firstUser).expect(201);

        // Act - Try to register again with same email
        const secondUser = createRegisterDto({
          email,
          username: uniqueUsername('second'),
        });

        const response = await request(app).post('/api/auth/register').send(secondUser);

        // Assert
        expectConflictError(response);
        expect(response.body.error).toContain('Email already exists');
      });

      it('should return 409 if username already exists', async () => {
        // Arrange - Create user first
        const username = uniqueUsername('sameuser');
        const firstUser = createRegisterDto({
          email: uniqueEmail('first'),
          username,
        });

        await request(app).post('/api/auth/register').send(firstUser).expect(201);

        // Act - Try to register with same username but different email
        const secondUser = createRegisterDto({
          email: uniqueEmail('second'),
          username,
        });

        const response = await request(app).post('/api/auth/register').send(secondUser);

        // Assert
        expectConflictError(response);
        expect(response.body.error).toContain('Username already exists');
      });
    });

    describe('validation', () => {
      it('should return 400 for invalid input', async () => {
        // Arrange
        const invalidData = {
          email: 'not-an-email',
          password: '123', // Too short
        };

        // Act
        const response = await request(app).post('/api/auth/register').send(invalidData);

        // Assert
        expectErrorResponse(response, 400);
      });
    });
  });

  describe('POST /api/auth/login', () => {
    let testUserEmail: string;
    let testUserPassword: string;

    beforeEach(async () => {
      // Create a test user for login tests
      testUserEmail = uniqueEmail('login');
      testUserPassword = 'password123';

      await request(app)
        .post('/api/auth/register')
        .send(
          createRegisterDto({
            email: testUserEmail,
            password: testUserPassword,
            firstName: 'Login',
            lastName: 'Test',
          })
        )
        .expect(201);
    });

    describe('success', () => {
      it('should login with valid credentials and return valid JWT', async () => {
        // Act
        const response = await request(app)
          .post('/api/auth/login')
          .send(createLoginDto({ email: testUserEmail, password: testUserPassword }));

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data).toMatchObject({
          user: expect.objectContaining({
            email: testUserEmail,
          }),
          accessToken: expect.any(String),
        });
        expect(response.body.data.user).not.toHaveProperty('passwordHash');
        expect(response.body.message).toBe('Login successful');

        // Verify JWT token contains correct payload
        const { accessToken, user } = response.body.data;
        expectValidJwtToken(accessToken, {
          userId: user.id,
          email: testUserEmail,
        });
      });
    });

    describe('authentication errors', () => {
      it('should return 401 with invalid password', async () => {
        // Act
        const response = await request(app)
          .post('/api/auth/login')
          .send(createLoginDto({ email: testUserEmail, password: 'wrong-password' }));

        // Assert
        expectErrorResponse(response, 401);
        expect(response.body.error).toContain('Invalid credentials');
      });

      it('should return 401 for non-existent user', async () => {
        // Act
        const response = await request(app)
          .post('/api/auth/login')
          .send(createLoginDto({ email: uniqueEmail('nonexistent') }));

        // Assert
        expectErrorResponse(response, 401);
        expect(response.body.error).toContain('Invalid credentials');
      });
    });

    describe('validation', () => {
      it('should return 400 for invalid input', async () => {
        // Act
        const response = await request(app)
          .post('/api/auth/login')
          .send({ email: 'not-an-email', password: 'password123' });

        // Assert
        expectErrorResponse(response, 400);
      });
    });
  });

  describe('GET /api/auth/me', () => {
    let authToken: string;
    let userId: string;

    beforeEach(async () => {
      // Register and get token
      const email = uniqueEmail('me');
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(createRegisterDto({ email, firstName: 'Me', lastName: 'Test' }))
        .expect(201);

      authToken = registerResponse.body.data.accessToken;
      userId = registerResponse.body.data.user.id;
    });

    describe('success', () => {
      it('should return current user with valid token', async () => {
        // Act
        const response = await request(app)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${authToken}`);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data.user).toMatchObject({
          id: userId,
          firstName: 'Me',
          lastName: 'Test',
        });
        expect(response.body.data.user).not.toHaveProperty('passwordHash');
        expect(response.body.message).toBe('User retrieved successfully');
      });
    });

    describe('authentication errors', () => {
      it('should return 401 without token', async () => {
        // Act
        const response = await request(app).get('/api/auth/me');

        // Assert
        expectErrorResponse(response, 401);
      });

      it('should return 401 with invalid token', async () => {
        // Act
        const response = await request(app)
          .get('/api/auth/me')
          .set('Authorization', 'Bearer invalid-token');

        // Assert
        expectErrorResponse(response, 401);
      });

      it('should return 401 with malformed authorization header', async () => {
        // Act
        const response = await request(app)
          .get('/api/auth/me')
          .set('Authorization', 'InvalidFormat token');

        // Assert
        expectErrorResponse(response, 401);
      });
    });
  });

  describe('POST /api/auth/logout', () => {
    let authToken: string;

    beforeEach(async () => {
      // Register and get token
      const email = uniqueEmail('logout');
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(createRegisterDto({ email }))
        .expect(201);

      authToken = registerResponse.body.data.accessToken;
    });

    describe('success', () => {
      it('should logout successfully with valid token', async () => {
        // Act
        const response = await request(app)
          .post('/api/auth/logout')
          .set('Authorization', `Bearer ${authToken}`);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.message).toBe('Logged out successfully');
      });

      it('should not invalidate JWT token (stateless JWT behavior)', async () => {
        // NOTE: JWT tokens are stateless and cannot be invalidated server-side
        // This test documents the expected behavior

        // Logout
        await request(app)
          .post('/api/auth/logout')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        // Token should still work (JWT is stateless)
        const meResponse = await request(app)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${authToken}`);

        // Assert token still works
        expectSuccessResponse(meResponse, 200);
        expect(meResponse.body.data.user).toBeDefined();
      });
    });

    describe('authentication errors', () => {
      it('should return 401 without token', async () => {
        // Act
        const response = await request(app).post('/api/auth/logout');

        // Assert
        expectErrorResponse(response, 401);
      });
    });
  });

  describe('Complete authentication flow', () => {
    it('should complete full register -> login -> getMe -> logout flow', async () => {
      // Step 1: Register
      const email = uniqueEmail('flow');
      const username = uniqueUsername('flow');
      const password = 'password123';

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(createRegisterDto({ email, username, password, firstName: 'Flow', lastName: 'Test' }));

      expectSuccessResponse(registerResponse, 201);
      const registeredUserId = registerResponse.body.data.user.id;
      const registerToken = registerResponse.body.data.accessToken;

      // Verify JWT token from registration
      expectValidJwtToken(registerToken, {
        userId: registeredUserId,
        email,
      });

      // Step 2: Login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send(createLoginDto({ email, password }));

      expectSuccessResponse(loginResponse, 200);
      const loginToken = loginResponse.body.data.accessToken;
      expect(loginResponse.body.data.user.id).toBe(registeredUserId);

      // Verify JWT token from login
      expectValidJwtToken(loginToken, {
        userId: registeredUserId,
        email,
      });

      // Step 3: Get current user
      const meResponse = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginToken}`);

      expectSuccessResponse(meResponse, 200);
      expect(meResponse.body.data.user.id).toBe(registeredUserId);
      expect(meResponse.body.data.user.email).toBe(email);

      // Step 4: Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${loginToken}`);

      expectSuccessResponse(logoutResponse, 200);

      // Step 5: Verify token still works after logout (JWT is stateless)
      // NOTE: In production, you might want to implement token blacklisting
      // or use refresh tokens for proper logout functionality
      const meAfterLogout = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${loginToken}`);

      expectSuccessResponse(meAfterLogout, 200);
      expect(meAfterLogout.body.data.user.id).toBe(registeredUserId);

      // Verify user still exists in database
      const user = await getPrisma().user.findUnique({
        where: { id: registeredUserId },
      });
      expect(user).toBeTruthy();
      expect(user?.email).toBe(email);
    });
  });
});
