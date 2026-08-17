import { Router } from 'express';
import { submitEstimate } from '../controllers/estimate.controller';
import rateLimit from 'express-rate-limit';

// Rate limit: 10 estimate submissions per IP per 15 minutes
// Prevents abuse of the calculation endpoint
const estimateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many estimate requests from this IP. Please try again in 15 minutes.',
  },
});

const router = Router();

// POST /api/estimate — public, rate limited
router.post('/', estimateLimiter, submitEstimate);

export default router;
