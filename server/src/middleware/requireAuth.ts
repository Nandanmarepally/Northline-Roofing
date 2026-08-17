import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';

interface JwtPayload {
  username: string;
  iat: number;
  exp: number;
}

/**
 * requireAuth middleware — protects all /api/admin/* routes.
 *
 * Reads the JWT from the HTTP-only "auth_token" cookie.
 * If valid, attaches the decoded username to req for downstream use.
 * If missing or invalid, returns 401 immediately.
 *
 * Using HTTP-only cookies (vs Authorization header) prevents XSS attacks
 * from stealing the token via JavaScript.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = req.cookies?.auth_token as string | undefined;

  if (!token) {
    return next(new AppError('Authentication required. Please log in.', 401));
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;
    // Attach username to request for use in admin controllers if needed
    (req as Request & { adminUser: string }).adminUser = decoded.username;
    next();
  } catch {
    // Token is expired or tampered — clear the cookie and reject
    res.clearCookie('auth_token');
    next(new AppError('Session expired. Please log in again.', 401));
  }
}
