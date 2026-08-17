import { Router } from 'express';
import {
  getAdminConfig,
  updateAdminConfig,
  getLeads,
  getLeadById,
} from '../controllers/admin.controller';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

// All admin routes require authentication
router.use(requireAuth);

// Configuration management
router.get('/config', getAdminConfig);
router.put('/config', updateAdminConfig);

// Leads management
router.get('/leads', getLeads);
router.get('/leads/:id', getLeadById);

export default router;
