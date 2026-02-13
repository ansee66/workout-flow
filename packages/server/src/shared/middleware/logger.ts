import { Request, Response, NextFunction } from 'express';

export const logger = (req: Request, res: Response, next: NextFunction) => {
  const isTest = process.env.NODE_ENV === 'test';

  // Skip logging in test environment to reduce noise
  if (isTest) {
    return next();
  }

  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const { method, originalUrl } = req;
    const { statusCode } = res;

    const emoji = statusCode >= 500 ? '❌' : statusCode >= 400 ? '⚠️' : '✅';

    console.log(
      `${emoji} ${method} ${originalUrl} - ${statusCode} - ${duration}ms`
    );
  });

  next();
};
