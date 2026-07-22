import { Router } from 'express';
import {
  adjustStock,
  getStockMovements,
  getLowStockAlerts
} from '../controllers/inventoryController';
import { authenticateToken } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticateToken);

router.post('/adjust', requireRole(['ADMIN', 'WAREHOUSE']), adjustStock);
router.get('/movements', requireRole(['ADMIN', 'WAREHOUSE', 'ACCOUNTS']), getStockMovements);
router.get('/low-stock', requireRole(['ADMIN', 'WAREHOUSE', 'SALES', 'ACCOUNTS']), getLowStockAlerts);

export default router;
