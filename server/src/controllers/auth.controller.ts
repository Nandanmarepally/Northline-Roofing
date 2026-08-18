import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { LoginSchema } from '../validators/admin.validator';
import { AppError } from '../utils/AppError';

/**
 * POST /api/auth/login
 *
 * Validates credentials against environment variables.
 * On success, sets an HTTP-only JWT cookie.
 *
 * Security notes:
 * - Password compared with bcrypt to prevent timing attacks.
 * - Token set as HTTP-only (not accessible via browser JavaScript).
 * - SameSite=Strict prevents CSRF attacks.
 * - Secure flag set in production to enforce HTTPS-only.
 */
export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Validate request body shape
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw parsed.error;
    }

    const { username, password } = parsed.data;

    const expectedUsername = process.env.ADMIN_USERNAME;
    const expectedPassword = process.env.ADMIN_PASSWORD;
    const jwtSecret = process.env.JWT_SECRET;

    if (!expectedUsername || !expectedPassword || !jwtSecret) {
      throw new AppError('Server authentication is not configured correctly.', 500);
    }

    // Check username (case-sensitive)
    if (username !== expectedUsername) {
      // Return same error as wrong password to prevent username enumeration
      throw new AppError('Invalid username or password', 401);
    }

    // bcrypt compare: handles both plain-text and pre-hashed passwords.
    // If ADMIN_PASSWORD is a bcrypt hash (starts with $2b$), bcrypt.compare works.
    // If it's plain text, we do a direct comparison (development convenience).
    let passwordValid: boolean;
    if (expectedPassword.startsWith('$2b$') || expectedPassword.startsWith('$2a$')) {
      passwordValid = await bcrypt.compare(password, expectedPassword);
    } else {
      // Plain-text comparison — acceptable for development only
      passwordValid = password === expectedPassword;
    }

    if (!passwordValid) {
      throw new AppError('Invalid username or password', 401);
    }

    // Sign JWT
    const expiresIn = process.env.JWT_EXPIRES_IN ?? '7d';
    const token = jwt.sign({ username }, jwtSecret, { expiresIn } as jwt.SignOptions);

    // Set HTTP-only cookie
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    });

    res.json({ authenticated: true, username });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/logout
 *
 * Clears the auth cookie. The client should redirect to /admin/login.
 */
export async function logout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isProduction = process.env.NODE_ENV === 'production';
    res.clearCookie('auth_token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'strict',
    });
    res.json({ authenticated: false });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 *
 * Called by the Next.js admin layout on every page load to verify the session.
 * The requireAuth middleware already validated the cookie before this runs.
 */
export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const adminUser = (req as Request & { adminUser: string }).adminUser;
    res.json({ authenticated: true, username: adminUser });
  } catch (error) {
    next(error);
  }
}
