import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listUsers } from '../controllers/adminController.js';
const router = Router();
router.get('/users', requireAuth, requireRole('admin'), listUsers);
export default router;
