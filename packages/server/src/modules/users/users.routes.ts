import { Router } from 'express';
import { authenticate } from '../auth/auth.middleware';
import { usersController } from './users.controller';

const router = Router();

// All routes require authentication
router.get('/me', authenticate, usersController.getProfile.bind(usersController));
router.patch('/me', authenticate, usersController.updateProfile.bind(usersController));
router.get('/me/settings', authenticate, usersController.getSettings.bind(usersController));
router.patch('/me/settings', authenticate, usersController.updateSettings.bind(usersController));

export { router as usersRoutes };
