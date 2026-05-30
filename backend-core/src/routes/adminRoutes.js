import { Router } from 'express';
import * as contractController from '../controllers/contractController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/dashboard', contractController.getDashboardStats);
router.get('/users', contractController.listUsers);
router.patch('/users/:id/active', contractController.toggleUserActive);
router.get('/transactions', contractController.listTransactions);
router.patch('/transactions/:id/status', contractController.updateTransactionStatus);

export default router;
