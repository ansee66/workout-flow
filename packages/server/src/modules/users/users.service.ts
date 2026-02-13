import { User, UserSettings, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { NotFoundError, ConflictError } from '../../shared/utils/errors';
import { UpdateProfileDto, UpdateSettingsDto } from './users.types';

// Define proper return type for user with settings
type UserWithSettings = Omit<User, 'passwordHash'> & {
  settings: UserSettings | null;
};

export class UsersService {
  /**
   * Get user profile with settings
   */
  async getProfile(userId: string): Promise<UserWithSettings> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        settings: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user as UserWithSettings;
  }

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    dto: UpdateProfileDto
  ): Promise<UserWithSettings> {
    // Check if username is already taken by another user
    if (dto.username) {
      const existingUser = await prisma.user.findUnique({
        where: { username: dto.username },
      });

      if (existingUser && existingUser.id !== userId) {
        throw new ConflictError('Username already taken');
      }
    }

    // Update user with race condition protection
    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: dto,
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
          settings: true,
        },
      });

      return user as UserWithSettings;
    } catch (error) {
      // Handle unique constraint violation (race condition fallback)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictError('Username already taken');
      }
      throw error;
    }
  }

  /**
   * Get user settings
   */
  async getSettings(userId: string): Promise<UserSettings> {
    const settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    if (!settings) {
      throw new NotFoundError('Settings not found');
    }

    return settings;
  }

  /**
   * Update user settings
   * Note: Settings should always exist (created during registration)
   * Using update instead of upsert to fail fast if settings don't exist
   */
  async updateSettings(
    userId: string,
    dto: UpdateSettingsDto
  ): Promise<UserSettings> {
    const settings = await prisma.userSettings.update({
      where: { userId },
      data: dto,
    });

    return settings;
  }
}

// Export singleton instance
export const usersService = new UsersService();
