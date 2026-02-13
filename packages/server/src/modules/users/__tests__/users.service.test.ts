import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UsersService } from '../users.service';
import { NotFoundError, ConflictError } from '@/shared/utils/errors';
import type { PrismaClient } from '@prisma/client';
import {
  createUpdateProfileDto,
  createUpdateSettingsDto,
  createMockUserWithSettings,
  createMockSettings,
} from './users.fixtures';
import { TEST_USER_ID } from '@/__tests__/helpers/test-constants';
import { Prisma } from '@prisma/client';

/**
 * Unit tests for UsersService
 * Uses mocked Prisma client for isolated testing
 */

// Mock dependencies
vi.mock('@/config/database', async () => {
  const { mockDeep } = await import('vitest-mock-extended');
  return {
    prisma: mockDeep<PrismaClient>(),
  };
});

// Import mocked prisma after mocking
import { prisma } from '@/config/database';

describe('UsersService', () => {
  let usersService: UsersService;

  beforeEach(() => {
    usersService = new UsersService();
    vi.clearAllMocks();
  });

  describe('getProfile()', () => {
    describe('success', () => {
      it('should return user with settings', async () => {
        // Arrange
        const mockUser = createMockUserWithSettings();
        (prisma.user.findUnique as any).mockResolvedValue(mockUser);

        // Act
        const result = await usersService.getProfile(TEST_USER_ID);

        // Assert
        expect(result).toEqual(mockUser);
        expect(result).not.toHaveProperty('passwordHash');
        expect(result.settings).toBeDefined();
        expect(prisma.user.findUnique).toHaveBeenCalledTimes(1);
        expect(prisma.user.findUnique).toHaveBeenCalledWith({
          where: { id: TEST_USER_ID },
          select: expect.objectContaining({
            id: true,
            email: true,
            settings: true,
          }),
        });
      });
    });

    describe('user not found', () => {
      it('should throw NotFoundError if user does not exist', async () => {
        // Arrange
        (prisma.user.findUnique as any).mockResolvedValue(null);

        // Act & Assert
        await expect(usersService.getProfile(TEST_USER_ID)).rejects.toThrow(
          NotFoundError
        );
        await expect(usersService.getProfile(TEST_USER_ID)).rejects.toThrow(
          'User not found'
        );
      });
    });
  });

  describe('updateProfile()', () => {
    describe('success', () => {
      it('should update user profile with valid data', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto();
        const mockUser = createMockUserWithSettings({
          firstName: updateDto.firstName,
          lastName: updateDto.lastName,
        });

        (prisma.user.findUnique as any).mockResolvedValue(null); // username not taken
        (prisma.user.update as any).mockResolvedValue(mockUser);

        // Act
        const result = await usersService.updateProfile(TEST_USER_ID, updateDto);

        // Assert
        expect(result).toEqual(mockUser);
        expect(result.firstName).toBe(updateDto.firstName);
        expect(prisma.user.update).toHaveBeenCalledTimes(1);
        expect(prisma.user.update).toHaveBeenCalledWith({
          where: { id: TEST_USER_ID },
          data: updateDto,
          select: expect.any(Object),
        });
      });

      it('should update profile without username check if username not provided', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto({ username: undefined });
        const mockUser = createMockUserWithSettings();

        (prisma.user.update as any).mockResolvedValue(mockUser);

        // Act
        await usersService.updateProfile(TEST_USER_ID, updateDto);

        // Assert
        expect(prisma.user.findUnique).not.toHaveBeenCalled();
        expect(prisma.user.update).toHaveBeenCalledTimes(1);
      });
    });

    describe('username uniqueness', () => {
      it('should check username uniqueness if provided', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto({ username: 'newusername' });
        const mockUser = createMockUserWithSettings();

        (prisma.user.findUnique as any).mockResolvedValue(null);
        (prisma.user.update as any).mockResolvedValue(mockUser);

        // Act
        await usersService.updateProfile(TEST_USER_ID, updateDto);

        // Assert
        expect(prisma.user.findUnique).toHaveBeenCalledWith({
          where: { username: updateDto.username },
        });
      });

      it('should allow updating to same username (current user)', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto({ username: 'myusername' });
        const currentUser = createMockUserWithSettings({
          id: TEST_USER_ID,
          username: 'myusername',
        });
        const mockUser = createMockUserWithSettings();

        (prisma.user.findUnique as any).mockResolvedValue(currentUser);
        (prisma.user.update as any).mockResolvedValue(mockUser);

        // Act
        await usersService.updateProfile(TEST_USER_ID, updateDto);

        // Assert - should not throw error
        expect(prisma.user.update).toHaveBeenCalledTimes(1);
      });

      it('should throw ConflictError if username taken by another user', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto({ username: 'existinguser' });
        const existingUser = createMockUserWithSettings({
          id: 'other-user-id',
          username: 'existinguser',
        });

        (prisma.user.findUnique as any).mockResolvedValue(existingUser);

        // Act & Assert
        await expect(
          usersService.updateProfile(TEST_USER_ID, updateDto)
        ).rejects.toThrow(ConflictError);
        await expect(
          usersService.updateProfile(TEST_USER_ID, updateDto)
        ).rejects.toThrow('Username already taken');

        // Verify update was not called
        expect(prisma.user.update).not.toHaveBeenCalled();
      });
    });

    describe('race condition protection', () => {
      it('should catch P2002 error and throw ConflictError', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto({ username: 'racecondition' });
        const prismaError = new Prisma.PrismaClientKnownRequestError(
          'Unique constraint failed',
          {
            code: 'P2002',
            clientVersion: '5.0.0',
          }
        );

        (prisma.user.findUnique as any).mockResolvedValue(null);
        (prisma.user.update as any).mockRejectedValue(prismaError);

        // Act & Assert
        await expect(
          usersService.updateProfile(TEST_USER_ID, updateDto)
        ).rejects.toThrow(ConflictError);
        await expect(
          usersService.updateProfile(TEST_USER_ID, updateDto)
        ).rejects.toThrow('Username already taken');
      });

      it('should rethrow non-P2002 Prisma errors', async () => {
        // Arrange
        const updateDto = createUpdateProfileDto();
        const prismaError = new Prisma.PrismaClientKnownRequestError(
          'Some other error',
          {
            code: 'P2025',
            clientVersion: '5.0.0',
          }
        );

        (prisma.user.findUnique as any).mockResolvedValue(null);
        (prisma.user.update as any).mockRejectedValue(prismaError);

        // Act & Assert
        await expect(
          usersService.updateProfile(TEST_USER_ID, updateDto)
        ).rejects.toThrow(prismaError);
      });
    });
  });

  describe('getSettings()', () => {
    describe('success', () => {
      it('should return user settings', async () => {
        // Arrange
        const mockSettings = createMockSettings();
        (prisma.userSettings.findUnique as any).mockResolvedValue(mockSettings);

        // Act
        const result = await usersService.getSettings(TEST_USER_ID);

        // Assert
        expect(result).toEqual(mockSettings);
        expect(prisma.userSettings.findUnique).toHaveBeenCalledTimes(1);
        expect(prisma.userSettings.findUnique).toHaveBeenCalledWith({
          where: { userId: TEST_USER_ID },
        });
      });
    });

    describe('settings not found', () => {
      it('should throw NotFoundError if settings do not exist', async () => {
        // Arrange
        (prisma.userSettings.findUnique as any).mockResolvedValue(null);

        // Act & Assert
        await expect(usersService.getSettings(TEST_USER_ID)).rejects.toThrow(
          NotFoundError
        );
        await expect(usersService.getSettings(TEST_USER_ID)).rejects.toThrow(
          'Settings not found'
        );
      });
    });
  });

  describe('updateSettings()', () => {
    describe('success', () => {
      it('should update user settings', async () => {
        // Arrange
        const updateDto = createUpdateSettingsDto();
        const mockSettings = createMockSettings({
          theme: updateDto.theme,
          defaultPrepTime: updateDto.defaultPrepTime,
        });

        (prisma.userSettings.update as any).mockResolvedValue(mockSettings);

        // Act
        const result = await usersService.updateSettings(TEST_USER_ID, updateDto);

        // Assert
        expect(result).toEqual(mockSettings);
        expect(result.theme).toBe(updateDto.theme);
        expect(result.defaultPrepTime).toBe(updateDto.defaultPrepTime);
        expect(prisma.userSettings.update).toHaveBeenCalledTimes(1);
        expect(prisma.userSettings.update).toHaveBeenCalledWith({
          where: { userId: TEST_USER_ID },
          data: updateDto,
        });
      });

      it('should update partial settings', async () => {
        // Arrange
        const partialDto = { theme: 'dark' as const };
        const mockSettings = createMockSettings({ theme: 'dark' });

        (prisma.userSettings.update as any).mockResolvedValue(mockSettings);

        // Act
        const result = await usersService.updateSettings(
          TEST_USER_ID,
          partialDto
        );

        // Assert
        expect(result.theme).toBe('dark');
        expect(prisma.userSettings.update).toHaveBeenCalledWith({
          where: { userId: TEST_USER_ID },
          data: partialDto,
        });
      });
    });
  });
});
