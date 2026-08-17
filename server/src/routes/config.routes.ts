import { Router } from 'express';
import { getPublicConfig } from '../controllers/config.controller';

const router = Router();

// GET /api/config — public, no auth required
router.get('/', getPublicConfig);

export default router;
