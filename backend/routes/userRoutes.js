import express from 'express';
import {
  getUserCredits,
  getUserHistory,
  redeemReward,
  getUserRedeemedRewards,
  getLeaderboard,
  updateProfile,
  getAllRewards,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { updateProfileRules, validate } from '../middleware/validatorMiddleware.js';

const router = express.Router();

router.get('/credits', protect, getUserCredits);
router.get('/history', protect, getUserHistory);
router.get('/rewards', protect, getAllRewards);
router.post('/redeem', protect, redeemReward);
router.get('/redeemed-rewards', protect, getUserRedeemedRewards);
router.get('/leaderboard', getLeaderboard);
router.put('/profile', protect, updateProfileRules(), validate, updateProfile);


export default router;
