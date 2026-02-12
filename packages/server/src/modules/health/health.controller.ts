import { Request, Response } from 'express';
import { prisma } from '../../config/database';

export const healthController = {
  check: async (req: Request, res: Response) => {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;

      return res.status(200).json({
        success: true,
        message: 'Server is healthy',
        data: {
          status: 'healthy',
          timestamp: new Date().toISOString(),
          database: 'connected',
        },
      });
    } catch (error) {
      return res.status(503).json({
        success: false,
        message: 'Server is unhealthy',
        data: {
          status: 'unhealthy',
          timestamp: new Date().toISOString(),
          database: 'disconnected',
        },
      });
    }
  },
};
