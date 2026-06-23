import express from 'express';
import {
  getAdminStats,
  exportStats,
  getAdminUsers,
  updateUserRole,
  createReward,
  updateReward,
  deleteReward,
  resetBinFill,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth and admin protections globally on this router
router.use(protect);
router.use(admin);

router.get('/stats', getAdminStats);
router.get('/export', exportStats);
router.get('/users', getAdminUsers);
router.put('/users/:id/role', updateUserRole);
router.post('/rewards', createReward);
router.put('/rewards/:id', updateReward);
router.delete('/rewards/:id', deleteReward);
router.post('/bins/:id/reset', resetBinFill);

export default router;
