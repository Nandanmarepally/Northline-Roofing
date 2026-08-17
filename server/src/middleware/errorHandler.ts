import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

/**
 * Centralized error handling middleware.
 *
 * All errors flow here via next(error). This keeps individual controllers
 * clean — they just throw or call next(error) without formatting responses.
 *
 * Error types handled:
 * - AppError (operational): returns the provided status code and message
 * - ZodError (validation): returns 400 with structured field errors
 * - Mongoose CastError: returns 400 for invalid IDs
 * - Mongoose duplicate key: returns 409
 * - Everything else: returns 500 without exposing internal details
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const isDev = process.env.NODE_ENV === 'development';

  // ── Operational errors we threw ourselves ──
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
    return;
  }

  // ── Zod validation errors ──
  if (err instanceof ZodError) {
    const fields = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      fields,
    });
    return;
  }

  // ── Mongoose / MongoDB errors ──
  if (err instanceof Error) {
    // Invalid ObjectId cast
    if ((err as NodeJS.ErrnoException).name === 'CastError') {
      res.status(400).json({ status: 'error', message: 'Invalid ID format' });
      return;
    }

    // Duplicate key (e.g. unique constraint violation)
    if ((err as NodeJS.ErrnoException & { code?: number }).code === 11000) {
      res.status(409).json({ status: 'error', message: 'Duplicate entry' });
      return;
    }
  }

  // ── Unexpected / programmer errors ──
  // Never expose stack traces or internal details in production
  if (isDev) {
    console.error('Unhandled error:', err);
  } else {
    console.error('Unhandled error (production):', err instanceof Error ? err.message : err);
  }

  res.status(500).json({
    status: 'error',
    message: isDev && err instanceof Error
      ? err.message
      : 'An unexpected error occurred. Please try again later.',
  });
}
