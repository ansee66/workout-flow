import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '@/app';
import { usersService } from '../users.service';
import {
  createUpdateProfileDto,
  createUpdateSettingsDto,
  createMockUserWithSettings,
  createMockSettings,
} from './users.fixtures';
import {
  TEST_USER_ID,
  TEST_JWT_TOKEN,
} from '@/__tests__/helpers/test-constants';
import {
  expectSuccessResponse,
  expectErrorResponse,
} from '@/__tests__/helpers/test-utils';
import { NotFoundError, ConflictError } from '@/shared/utils/errors';

/**
 * Integration tests for Users API endpoints
 * Tests HTTP layer with mocked service
 */

// Mock the service
vi.mock('../users.service', () => ({
  usersService: {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    getSettings: vi.fn(),
    updateSettings: vi.fn(),
  },
}));

// Mock authenticate middleware to inject test user
vi.mock('@/modules/auth/auth.middleware', () => ({
  authenticate: vi.fn((req, res, next) => {
    req.user = {
      id: TEST_USER_ID,
      email: 'test@example.com',
      username: 'testuser',
    };
    next();
  }),
}));

describe('Users Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /api/users/me', () => {
    describe('success', () => {
      it('should return user profile with settings', async () => {
        // Arrange
        const mockUser = createMockUserWithSettings();
        vi.mocked(usersService.getProfile).mockResolvedValue(mockUser);

        // Act
        const response = await request(app)
          .get('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data).toMatchObject({
          id: mockUser.id,
          email: mockUser.email,
          username: mockUser.username,
        });
        expect(response.body.data).not.toHaveProperty('passwordHash');
        expect(response.body.data.settings).toBeDefined();
        expect(usersService.getProfile).toHaveBeenCalledWith(TEST_USER_ID);
      });
    });

    describe('user not found', () => {
      it('should return 404 if user not found', async () => {
        // Arrange
        vi.mocked(usersService.getProfile).mockRejectedValue(
          new NotFoundError('User not found')
        );

        // Act
        const response = await request(app)
          .get('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`);

        // Assert
        expectErrorResponse(response, 404, 'User not found');
      });
    });
  });

  describe('PATCH /api/users/me', () => {
    describe('success', () => {
      it('should update user profile', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto();
        const mockUser = createMockUserWithSettings({
          firstName: updateDto.firstName,
          lastName: updateDto.lastName,
        });
        vi.mocked(usersService.updateProfile).mockResolvedValue(mockUser);

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(updateDto);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data.firstName).toBe(updateDto.firstName);
        expect(response.body.message).toBe('Profile updated successfully');
        expect(usersService.updateProfile).toHaveBeenCalledWith(
          TEST_USER_ID,
          updateDto
        );
      });

      it('should update partial profile data', async () => {
        // Arrange
        const partialDto = { firstName: 'John' };
        const mockUser = createMockUserWithSettings({ firstName: 'John' });
        vi.mocked(usersService.updateProfile).mockResolvedValue(mockUser);

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(partialDto);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data.firstName).toBe('John');
      });
    });

    describe('validation errors', () => {
      it('should return 400 for invalid username format', async () => {
        // Arrange
        const invalidDto = { username: 'invalid user' }; // spaces not allowed

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
        expect(response.body.details).toBeDefined();
      });

      it('should return 400 for username too short', async () => {
        // Arrange
        const invalidDto = { username: 'ab' }; // less than 3 chars

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
      });

      it('should return 400 for avatar without HTTPS', async () => {
        // Arrange
        const invalidDto = { avatar: 'http://example.com/avatar.jpg' };

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
      });

      it('should return 400 for empty update object', async () => {
        // Arrange
        const emptyDto = {};

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(emptyDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
        expect(response.body.details[0].message).toContain(
          'At least one field must be provided'
        );
      });
    });

    describe('username conflict', () => {
      it('should return 409 if username already taken', async () => {
        // Arrange
        const updateDto = { username: 'existinguser' };
        vi.mocked(usersService.updateProfile).mockRejectedValue(
          new ConflictError('Username already taken')
        );

        // Act
        const response = await request(app)
          .patch('/api/users/me')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(updateDto);

        // Assert
        expectErrorResponse(response, 409, 'Username already taken');
      });
    });
  });

  describe('GET /api/users/me/settings', () => {
    describe('success', () => {
      it('should return user settings', async () => {
        // Arrange
        const mockSettings = createMockSettings();
        vi.mocked(usersService.getSettings).mockResolvedValue(mockSettings);

        // Act
        const response = await request(app)
          .get('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data).toMatchObject({
          theme: mockSettings.theme,
          language: mockSettings.language,
          defaultPrepTime: mockSettings.defaultPrepTime,
          defaultRestTime: mockSettings.defaultRestTime,
        });
        expect(response.body.data.theme).toBe('system');
        expect(response.body.data.defaultPrepTime).toBe(10);
        expect(usersService.getSettings).toHaveBeenCalledWith(TEST_USER_ID);
      });
    });

    describe('settings not found', () => {
      it('should return 404 if settings not found', async () => {
        // Arrange
        vi.mocked(usersService.getSettings).mockRejectedValue(
          new NotFoundError('Settings not found')
        );

        // Act
        const response = await request(app)
          .get('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`);

        // Assert
        expectErrorResponse(response, 404, 'Settings not found');
      });
    });
  });

  describe('PATCH /api/users/me/settings', () => {
    describe('success', () => {
      it('should update user settings', async () => {
        // Arrange
        const updateDto = createUpdateSettingsDto();
        const mockSettings = createMockSettings({
          theme: updateDto.theme,
          defaultPrepTime: updateDto.defaultPrepTime,
        });
        vi.mocked(usersService.updateSettings).mockResolvedValue(mockSettings);

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(updateDto);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data.theme).toBe(updateDto.theme);
        expect(response.body.message).toBe('Settings updated successfully');
        expect(usersService.updateSettings).toHaveBeenCalledWith(
          TEST_USER_ID,
          updateDto
        );
      });

      it('should update partial settings', async () => {
        // Arrange
        const partialDto = { theme: 'dark' as const, soundEnabled: false };
        const mockSettings = createMockSettings({
          theme: 'dark',
          soundEnabled: false,
        });
        vi.mocked(usersService.updateSettings).mockResolvedValue(mockSettings);

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(partialDto);

        // Assert
        expectSuccessResponse(response, 200);
        expect(response.body.data.theme).toBe('dark');
        expect(response.body.data.soundEnabled).toBe(false);
      });
    });

    describe('validation errors', () => {
      it('should return 400 for invalid theme', async () => {
        // Arrange
        const invalidDto = { theme: 'invalid' };

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
      });

      it('should return 400 for invalid language', async () => {
        // Arrange
        const invalidDto = { language: 'xyz' };

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
      });

      it('should return 400 for defaultPrepTime out of range', async () => {
        // Arrange
        const invalidDto = { defaultPrepTime: 100 }; // max is 60

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
      });

      it('should return 400 for defaultRestTime out of range', async () => {
        // Arrange
        const invalidDto = { defaultRestTime: 500 }; // max is 300

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(invalidDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
      });

      it('should return 400 for empty update object', async () => {
        // Arrange
        const emptyDto = {};

        // Act
        const response = await request(app)
          .patch('/api/users/me/settings')
          .set('Authorization', `Bearer ${TEST_JWT_TOKEN}`)
          .send(emptyDto);

        // Assert
        expectErrorResponse(response, 400, 'Validation failed');
        expect(response.body.details[0].message).toContain(
          'At least one field must be provided'
        );
      });
    });
  });
});
