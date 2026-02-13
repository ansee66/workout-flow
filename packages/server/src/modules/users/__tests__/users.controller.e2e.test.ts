import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { randomUUID } from 'crypto';
import app from '@/app';
import { createTestUser } from '@/__tests__/helpers/test-data';
import {
  expectSuccessResponse,
  expectErrorResponse,
} from '@/__tests__/helpers/test-utils';

/**
 * E2E tests for Users API
 * Uses real PostgreSQL container via Testcontainers
 */

describe('Users API E2E', () => {
  describe('GET /api/users/me', () => {
    it('should return authenticated user profile with settings', async () => {
      // Arrange - create test user with auth token
      const { user, accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
        username: `user${randomUUID().substring(0, 8)}`,
        firstName: 'Test',
        lastName: 'User',
      });

      // Act
      const response = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      // Assert
      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject({
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: 'Test',
        lastName: 'User',
      });
      expect(response.body.data).not.toHaveProperty('passwordHash');
      expect(response.body.data.settings).toBeDefined();
      expect(response.body.data.settings.theme).toBe('system');
    });

    it('should return 401 without authentication token', async () => {
      // Act
      const response = await request(app).get('/api/users/me');

      // Assert
      expectErrorResponse(response, 401);
    });
  });

  describe('PATCH /api/users/me', () => {
    it('should update user profile successfully', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
        username: `user${randomUUID().substring(0, 8)}`,
      });

      const updateData = {
        firstName: 'UpdatedFirst',
        lastName: 'UpdatedLast',
        username: `updated${randomUUID().substring(0, 8)}`,
        avatar: 'https://example.com/new-avatar.jpg',
      };

      // Act
      const response = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(updateData);

      // Assert
      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject({
        firstName: updateData.firstName,
        lastName: updateData.lastName,
        username: updateData.username,
        avatar: updateData.avatar,
      });
      expect(response.body.message).toBe('Profile updated successfully');
    });

    it('should update partial profile data', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
        firstName: 'Original',
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ firstName: 'PartialUpdate' });

      // Assert
      expectSuccessResponse(response, 200);
      expect(response.body.data.firstName).toBe('PartialUpdate');
    });

    it('should reject duplicate username', async () => {
      // Arrange - create two users
      const { user: user1 } = await createTestUser({
        email: `user1-${randomUUID()}@example.com`,
        username: 'uniqueusername',
      });

      const { accessToken: token2 } = await createTestUser({
        email: `user2-${randomUUID()}@example.com`,
        username: `user2-${randomUUID().substring(0, 8)}`,
      });

      // Act - try to update user2 with user1's username
      const response = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${token2}`)
        .send({ username: user1.username });

      // Assert
      expectErrorResponse(response, 409, 'Username already taken');
    });

    it('should reject invalid username format', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ username: 'invalid user!' }); // spaces and special chars

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });

    it('should reject avatar without HTTPS', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ avatar: 'http://example.com/avatar.jpg' });

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });

    it('should reject empty update object', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({});

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });
  });

  describe('GET /api/users/me/settings', () => {
    it('should return user settings', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .get('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`);

      // Assert
      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject({
        theme: 'system',
        language: 'en',
        defaultPrepTime: 10,
        defaultRestTime: 30,
        soundEnabled: true,
        vibrationEnabled: true,
        voiceEnabled: false,
        autoTransition: true,
      });
    });

    it('should return 401 without authentication', async () => {
      // Act
      const response = await request(app).get('/api/users/me/settings');

      // Assert
      expectErrorResponse(response, 401);
    });
  });

  describe('PATCH /api/users/me/settings', () => {
    it('should update settings successfully', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      const updateData = {
        theme: 'dark' as const,
        language: 'es' as const,
        defaultPrepTime: 20,
        defaultRestTime: 60,
        soundEnabled: false,
        vibrationEnabled: false,
        voiceEnabled: true,
        autoTransition: false,
      };

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(updateData);

      // Assert
      expectSuccessResponse(response, 200);
      expect(response.body.data).toMatchObject(updateData);
      expect(response.body.message).toBe('Settings updated successfully');
    });

    it('should update partial settings', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ theme: 'dark', soundEnabled: false });

      // Assert
      expectSuccessResponse(response, 200);
      expect(response.body.data.theme).toBe('dark');
      expect(response.body.data.soundEnabled).toBe(false);
      // Other settings should remain at defaults
      expect(response.body.data.language).toBe('en');
    });

    it('should reject invalid theme', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ theme: 'invalid' });

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });

    it('should reject invalid language', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ language: 'xyz' });

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });

    it('should reject defaultPrepTime out of range', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ defaultPrepTime: 100 }); // max is 60

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });

    it('should reject defaultRestTime out of range', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ defaultRestTime: 500 }); // max is 300

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });

    it('should reject empty update object', async () => {
      // Arrange
      const { accessToken } = await createTestUser({
        email: `test-${randomUUID()}@example.com`,
      });

      // Act
      const response = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({});

      // Assert
      expectErrorResponse(response, 400, 'Validation failed');
    });
  });

  describe('Full user workflow', () => {
    it('should handle complete profile and settings update flow', async () => {
      // Arrange - create user
      const { user, accessToken } = await createTestUser({
        email: `workflow-${randomUUID()}@example.com`,
        username: `workflow${randomUUID().substring(0, 8)}`,
      });

      // Act 1 - Get initial profile
      const getProfileResponse = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expectSuccessResponse(getProfileResponse, 200);
      expect(getProfileResponse.body.data.id).toBe(user.id);

      // Act 2 - Update profile
      const updateProfileResponse = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          firstName: 'Workflow',
          lastName: 'Test',
          avatar: 'https://example.com/avatar.jpg',
        });

      expectSuccessResponse(updateProfileResponse, 200);
      expect(updateProfileResponse.body.data.firstName).toBe('Workflow');

      // Act 3 - Get settings
      const getSettingsResponse = await request(app)
        .get('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`);

      expectSuccessResponse(getSettingsResponse, 200);
      expect(getSettingsResponse.body.data.theme).toBe('system');

      // Act 4 - Update settings
      const updateSettingsResponse = await request(app)
        .patch('/api/users/me/settings')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          theme: 'dark',
          language: 'es',
          defaultPrepTime: 15,
        });

      expectSuccessResponse(updateSettingsResponse, 200);
      expect(updateSettingsResponse.body.data.theme).toBe('dark');
      expect(updateSettingsResponse.body.data.language).toBe('es');

      // Act 5 - Verify updated profile includes updated settings
      const finalProfileResponse = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expectSuccessResponse(finalProfileResponse, 200);
      expect(finalProfileResponse.body.data.firstName).toBe('Workflow');
      expect(finalProfileResponse.body.data.settings.theme).toBe('dark');
      expect(finalProfileResponse.body.data.settings.language).toBe('es');
    });
  });
});
