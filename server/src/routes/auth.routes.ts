import { Router } from 'express';
import { login, logout, getMe } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// POST /api/auth/login — public
router.post('/login', login);

// POST /api/auth/logout — protected (must be logged in to log out)
router.post('/logout', requireAuth, logout);

// GET /api/auth/me — protected (used by frontend to verify session on page load)
router.get('/me', requireAuth, getMe);

export default router;
