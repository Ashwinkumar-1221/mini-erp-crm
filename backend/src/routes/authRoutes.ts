import { Router } from 'express';
import { login, getMe, register } from '../controllers/authController';
import { authenticateToken } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.post('/login', login);
router.get('/me', authenticateToken, getMe);
router.post('/register', authenticateToken, requireRole(['ADMIN']), register);

export default router;
