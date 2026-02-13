import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors';

interface ErrorResponse {
  success: false;
  error: string;
  details?: any;
  stack?: string;
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isTest = process.env.NODE_ENV === 'test';

  // Log error for debugging (skip in test environment to reduce noise)
  if (!isTest) {
    console.error('❌ Error:', {
      name: err.name,
      message: err.message,
      stack: isDevelopment ? err.stack : undefined,
    });
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: 'Validation failed',
      details: err.issues.map((e: any) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    };

    if (isDevelopment) {
      errorResponse.stack = err.stack;
    }

    return res.status(400).json(errorResponse);
  }

  // Prisma errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation
    if (err.code === 'P2002') {
      const target = (err.meta?.target as string[]) || [];
      const field = target[0] || 'field';
      return res.status(409).json({
        success: false,
        error: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`,
      });
    }

    // Record not found
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        error: 'Record not found',
      });
    }

    // Foreign key constraint failed
    if (err.code === 'P2003') {
      return res.status(400).json({
        success: false,
        error: 'Invalid reference',
      });
    }
  }

  // Custom application errors
  if (err instanceof AppError) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: err.message,
    };

    if (isDevelopment) {
      errorResponse.stack = err.stack;
    }

    return res.status(err.statusCode).json(errorResponse);
  }

  // Unknown errors - return 500
  const errorResponse: ErrorResponse = {
    success: false,
    error: isDevelopment ? err.message : 'Internal server error',
  };

  if (isDevelopment) {
    errorResponse.stack = err.stack;
  }

  return res.status(500).json(errorResponse);
};
