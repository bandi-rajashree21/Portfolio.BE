import { Context, Next } from 'hono';
import { ApiError } from '../utils/errors';

/**
 * Global Error Handler Middleware
 */
export const errorHandler = async (c: Context, next: Next) => {
  try {
    await next();
  } catch (error) {
    console.error('Error:', error);

    if (error instanceof ApiError) {
      return c.json(
        {
          success: false,
          error: error.code,
          message: error.message,
          ...(error.details && { details: error.details }),
        },
        error.statusCode as any
      );
    }

    const isDevelopment = typeof process !== 'undefined' && process.env?.NODE_ENV === 'development';

    // Unknown error
    return c.json(
      {
        success: false,
        error: 'INTERNAL_ERROR',
        message: isDevelopment
          ? error instanceof Error
            ? error.message
            : 'An unexpected error occurred'
          : 'An unexpected error occurred',
      },
      500
    );
  }
};
