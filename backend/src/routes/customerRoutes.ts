import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addFollowUpNote,
  updateFollowUpStatus
} from '../controllers/customerController';
import { authenticateToken } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticateToken);

router.get('/', requireRole(['ADMIN', 'SALES', 'ACCOUNTS']), getCustomers);
router.get('/:id', requireRole(['ADMIN', 'SALES', 'ACCOUNTS']), getCustomerById);
router.post('/', requireRole(['ADMIN', 'SALES']), createCustomer);
router.put('/:id', requireRole(['ADMIN', 'SALES']), updateCustomer);
router.delete('/:id', requireRole(['ADMIN']), deleteCustomer);

router.post('/:id/followups', requireRole(['ADMIN', 'SALES']), addFollowUpNote);
router.patch('/followups/:noteId/status', requireRole(['ADMIN', 'SALES']), updateFollowUpStatus);

export default router;
