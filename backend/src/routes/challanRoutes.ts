import { Router } from 'express';
import {
  createSalesChallan,
  getSalesChallans,
  getChallanById,
  updateChallanStatus
} from '../controllers/challanController';
import { authenticateToken } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), getSalesChallans);
router.get('/:id', requireRole(['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']), getChallanById);
router.post('/', requireRole(['ADMIN', 'SALES']), createSalesChallan);
router.patch('/:id/status', requireRole(['ADMIN', 'WAREHOUSE', 'ACCOUNTS', 'SALES']), updateChallanStatus);

export default router;
