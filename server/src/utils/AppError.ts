/**
 * Custom application error class.
 *
 * Extends the built-in Error with an HTTP status code so the centralized
 * error handler can send the right HTTP response without extra logic.
 *
 * Usage:
 *   throw new AppError('Resource not found', 404);
 *   throw new AppError('Invalid credentials', 401);
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    // Operational errors are expected (validation failures, not found, etc.)
    // as opposed to programmer errors (null references, etc.)
    this.isOperational = true;

    // Capture the stack trace correctly in V8
    Error.captureStackTrace(this, this.constructor);
  }
}
