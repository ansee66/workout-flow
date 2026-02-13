import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { registerSchema, loginSchema } from './auth.types';
import { sendSuccess } from '../../shared/utils/response';
import { UnauthorizedError } from '../../shared/utils/errors';

export class AuthController {
  /**
   * Register a new user
   * POST /api/auth/register
   */
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate request body
      const data = registerSchema.parse(req.body);

      // Register user
      const result = await authService.register(data);

      return sendSuccess(res, result, 'User registered successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Login user
   * POST /api/auth/login
   */
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      // Validate request body
      const data = loginSchema.parse(req.body);

      // Login user
      const result = await authService.login(data);

      return sendSuccess(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Logout user
   * POST /api/auth/logout
   */
  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      // In the future, we can invalidate refresh token here
      return sendSuccess(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get current authenticated user
   * GET /api/auth/me
   */
  async getMe(req: Request, res: Response, next: NextFunction) {
    try {
      // req.user is set by authenticate middleware
      if (!req.user) {
        throw new UnauthorizedError('User not authenticated');
      }

      // Fetch fresh user data from database
      const user = await authService.getUserById(req.user.id);

      if (!user) {
        throw new UnauthorizedError('User not found');
      }

      return sendSuccess(res, { user }, 'User retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}

// Export singleton instance
export const authController = new AuthController();
