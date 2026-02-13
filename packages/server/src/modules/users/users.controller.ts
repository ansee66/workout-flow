import { Request, Response, NextFunction } from 'express';
import { usersService } from './users.service';
import {
  updateProfileSchemaValidated,
  updateSettingsSchemaValidated,
} from './users.types';
import { sendSuccess } from '../../shared/utils/response';

export class UsersController {
  /**
   * Get current user profile
   * GET /api/users/me
   */
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;

      const user = await usersService.getProfile(userId);

      return sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update current user profile
   * PATCH /api/users/me
   */
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate request body
      const data = updateProfileSchemaValidated.parse(req.body);
      const userId = req.user!.id;

      const user = await usersService.updateProfile(userId, data);

      return sendSuccess(res, user, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current user settings
   * GET /api/users/me/settings
   */
  async getSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;

      const settings = await usersService.getSettings(userId);

      return sendSuccess(res, settings);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update current user settings
   * PATCH /api/users/me/settings
   */
  async updateSettings(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate request body
      const data = updateSettingsSchemaValidated.parse(req.body);
      const userId = req.user!.id;

      const settings = await usersService.updateSettings(userId, data);

      return sendSuccess(res, settings, 'Settings updated successfully');
    } catch (error) {
      next(error);
    }
  }
}

// Export singleton instance
export const usersController = new UsersController();
